import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { hashPassword } from "../lib/password";

// Select a fresh SQLite file before importing the database adapter.
const directory = mkdtempSync(join(tmpdir(), "hemfolio-demo-"));
process.env.DATABASE_URL = "";
process.env.NETLIFY_DB_URL = "";
process.env.DATABASE_PATH = join(directory, "demo.sqlite");
const { db } = await import("../lib/db");
const password = randomUUID().slice(0, 18);
try {
  for (const role of ["admin", "tailor"]) {
    await db
      .prepare(
        "INSERT INTO users(id,name,email,password,role) VALUES(?,?,?,?,?)",
      )
      .run(
        role,
        role === "admin" ? "Studio Admin" : "Jamie Lee",
        role + "@example.test",
        hashPassword(password),
        role,
      );
  }
  for (const [index, name] of ["Ari Lane", "Tomi Cole", "Mira Day"].entries()) {
    await db
      .prepare(
        "INSERT INTO clients(id,name,measurements,tailor_id) VALUES(?,?,?,?)",
      )
      .run(
        randomUUID(),
        name,
        JSON.stringify({
          chest: 38 + index,
          waist: 32 + index,
          shoulders: 17,
          inseam: 31,
        }),
        index === 0 ? "tailor" : null,
      );
  }
} finally {
  await db.close();
}
console.log("Demo accounts: admin@example.test or tailor@example.test");
console.log("Temporary password:", password);
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1"],
  { stdio: "inherit" },
);
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.on(signal, () => child.kill(signal));
child.once("exit", (code) => {
  rmSync(directory, { recursive: true, force: true });
  process.exitCode = code ?? 0;
});
