import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import { db, type User } from "./db";
export const digest = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export async function currentUser() {
  const token = (await cookies()).get("hemfolio_session")?.value;
  if (!token) return null;
  return (
    ((await db
      .prepare(
        "SELECT u.id,u.name,u.email,u.role,u.active FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token=? AND s.expires>? AND u.active=1",
      )
      .get(digest(token), Date.now())) as User | undefined) || null
  );
}
export async function requireUser(admin = false) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (admin && user.role !== "admin") redirect("/");
  return user;
}
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  await db.prepare("DELETE FROM sessions WHERE expires<?").run(Date.now());
  await db
    .prepare("INSERT INTO sessions VALUES (?,?,?)")
    .run(digest(token), userId, Date.now() + 1000 * 60 * 60 * 12);
  (await cookies()).set("hemfolio_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}
