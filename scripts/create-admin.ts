import { randomUUID } from "node:crypto";
import { db } from "../lib/db";
import { hashPassword } from "../lib/password";
const {
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD: password,
  ADMIN_NAME: name = "HEMFOLIO Admin",
} = process.env;
if (!email || !password || password.length < 12)
  throw new Error(
    "Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters).",
  );
if (await db.prepare("SELECT id FROM users WHERE role='admin'").get())
  throw new Error(
    "An admin already exists. Use the app to change credentials.",
  );
await db
  .prepare("INSERT INTO users(id,name,email,password,role) VALUES(?,?,?,?,?)")
  .run(
    randomUUID(),
    name,
    email.trim().toLowerCase(),
    hashPassword(password),
    "admin",
  );
console.log("Admin created. Sign in with the supplied email and password.");

await db.close();
