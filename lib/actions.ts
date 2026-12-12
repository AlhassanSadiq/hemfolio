"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db } from "./db";
import { createSession, digest, requireUser } from "./auth";
import { hashPassword, verifyPassword } from "./password";
import { groups, keyFor } from "./measurements";
export type FormState = { error?: string; success?: string };
const text = (f: FormData, k: string) => String(f.get(k) || "").trim();
export async function login(_: FormState, f: FormData): Promise<FormState> {
  const email = text(f, "email").toLowerCase(),
    password = String(f.get("password") || "");
  if (!z.email().safeParse(email).success || password.length > 256)
    return { error: "Enter your email and password." };
  const now = Date.now();
  const attempt = (await db
    .prepare("SELECT count,reset_at FROM attempts WHERE email=?")
    .get(email)) as { count: number; reset_at: number } | undefined;
  if (attempt && attempt.reset_at > now && attempt.count >= 5)
    return { error: "Too many attempts. Try again in 15 minutes." };
  const user = (await db
    .prepare("SELECT * FROM users WHERE email=? AND active=1")
    .get(email)) as { id: string; password: string } | undefined;
  const valid = verifyPassword(
    password,
    user?.password ||
      "00000000000000000000000000000000:00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
  );
  if (!user || !valid) {
    await db
      .prepare(
        "INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(email) DO UPDATE SET count=CASE WHEN attempts.reset_at<=? THEN 1 ELSE attempts.count+1 END, reset_at=CASE WHEN attempts.reset_at<=? THEN excluded.reset_at ELSE attempts.reset_at END",
      )
      .run(email, now + 900000, now, now);
    return { error: "Email or password is incorrect." };
  }
  await db.prepare("DELETE FROM attempts WHERE email=?").run(email);
  await createSession(user.id);
  redirect("/");
}
export async function logout() {
  const jar = await cookies();
  const token = jar.get("hemfolio_session")?.value;
  if (token)
    await db.prepare("DELETE FROM sessions WHERE token=?").run(digest(token));
  jar.delete("hemfolio_session");
  redirect("/login");
}
export async function saveClient(
  _: FormState,
  f: FormData,
): Promise<FormState> {
  await requireUser(true);
  const id = text(f, "id"),
    name = text(f, "name"),
    phone = text(f, "phone"),
    notes = text(f, "notes"),
    unit = text(f, "unit"),
    tailor = text(f, "tailor_id");
  if (
    !name ||
    name.length > 120 ||
    phone.length > 40 ||
    notes.length > 3000 ||
    !["in", "cm"].includes(unit)
  )
    return { error: "Check the client details. Name is required." };
  if (
    tailor &&
    !(await db
      .prepare("SELECT id FROM users WHERE id=? AND role='tailor' AND active=1")
      .get(tailor))
  )
    return { error: "Choose an active tailor." };
  const measurements: Record<string, number> = {};
  for (const group of groups)
    for (const field of group.fields) {
      const key = keyFor(field),
        raw = text(f, key);
      if (raw) {
        const value = Number(raw);
        if (!Number.isFinite(value) || value <= 0 || value > 500)
          return {
            error: `Enter a valid ${field.toLowerCase()} measurement (above 0, up to 500).`,
          };
        measurements[key] = value;
      }
    }
  if (id) {
    const result = await db
      .prepare(
        "UPDATE clients SET name=?,phone=?,unit=?,measurements=?,notes=?,tailor_id=?,updated_at=? WHERE id=?",
      )
      .run(
        name,
        phone,
        unit,
        JSON.stringify(measurements),
        notes,
        tailor || null,
        new Date().toISOString().slice(0, 19).replace("T", " "),
        id,
      );
    if (!result.changes) return { error: "Client could not be found." };
  } else {
    const newId = randomUUID();
    await db
      .prepare(
        "INSERT INTO clients(id,name,phone,unit,measurements,notes,tailor_id) VALUES(?,?,?,?,?,?,?)",
      )
      .run(
        newId,
        name,
        phone,
        unit,
        JSON.stringify(measurements),
        notes,
        tailor || null,
      );
    revalidatePath("/");
    redirect(`/clients/${newId}`);
  }
  revalidatePath("/");
  revalidatePath(`/clients/${id}`);
  redirect(`/clients/${id}`);
}
export async function createTailor(
  _: FormState,
  f: FormData,
): Promise<FormState> {
  await requireUser(true);
  const name = text(f, "name"),
    email = text(f, "email").toLowerCase(),
    password = String(f.get("password") || "");
  if (
    !name ||
    name.length > 120 ||
    !z.email().safeParse(email).success ||
    password.length < 12 ||
    password.length > 256
  )
    return {
      error: "Enter a name, valid email, and a password of 12–256 characters.",
    };
  if (await db.prepare("SELECT id FROM users WHERE email=?").get(email))
    return { error: "An account already uses that email." };
  await db
    .prepare("INSERT INTO users(id,name,email,password,role) VALUES(?,?,?,?,?)")
    .run(randomUUID(), name, email, hashPassword(password), "tailor");
  revalidatePath("/team");
  return { success: "Tailor account created." };
}
export async function toggleTailor(f: FormData) {
  await requireUser(true);
  const id = text(f, "id");
  await db
    .prepare("UPDATE users SET active=1-active WHERE id=? AND role='tailor'")
    .run(id);
  await db.prepare("DELETE FROM sessions WHERE user_id=?").run(id);
  revalidatePath("/team");
}
export async function changePassword(
  _: FormState,
  f: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const old = String(f.get("current") || ""),
    password = String(f.get("password") || "");
  if (old.length > 256 || password.length < 12 || password.length > 256)
    return { error: "New password must have 12–256 characters." };
  const row = (await db
    .prepare("SELECT password FROM users WHERE id=?")
    .get(user.id)) as { password: string };
  if (!verifyPassword(old, row.password))
    return { error: "Current password is incorrect." };
  await db
    .prepare("UPDATE users SET password=? WHERE id=?")
    .run(hashPassword(password), user.id);
  await db.prepare("DELETE FROM sessions WHERE user_id=?").run(user.id);
  await createSession(user.id);
  return { success: "Password updated." };
}
