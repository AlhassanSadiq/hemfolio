import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { hashPassword, verifyPassword } from "../lib/password";
const dir = mkdtempSync(join(tmpdir(), "hemfolio-test-"));
delete process.env.DATABASE_URL;
delete process.env.NETLIFY_DB_URL;
process.env.DATABASE_PATH = join(dir, "test.sqlite");
const { db, listClients, findClient } = await import("../lib/db");
const admin = {
  id: "admin",
  name: "Admin",
  email: "admin@example.test",
  role: "admin" as const,
  active: 1,
};
const a = {
  id: "a",
  name: "Tailor A",
  email: "a@example.test",
  role: "tailor" as const,
  active: 1,
};
const b = {
  id: "b",
  name: "Tailor B",
  email: "b@example.test",
  role: "tailor" as const,
  active: 1,
};
for (const u of [admin, a, b])
  await db
    .prepare("INSERT INTO users(id,name,email,password,role) VALUES(?,?,?,?,?)")
    .run(u.id, u.name, u.email, "test-only", u.role);
for (const [id, tailor] of [
  ["one", "a"],
  ["two", "b"],
  ["three", null],
])
  await db
    .prepare("INSERT INTO clients(id,name,tailor_id) VALUES(?,?,?)")
    .run(id, "Client " + id, tailor);
test("tailors see only assigned clients in lists and direct record access", async () => {
  assert.equal((await listClients(admin)).length, 3);
  assert.deepEqual(
    (await listClients(a)).map((c) => c.id),
    ["one"],
  );
  assert.equal(await findClient(a, "two"), undefined);
  assert.equal(await findClient(a, "three"), undefined);
  assert.equal(await findClient(b, "one"), undefined);
  assert.equal((await findClient(a, "one"))?.id, "one");
});
test("search cannot bypass assignment using SQL or matching another name", async () => {
  assert.equal((await listClients(a, "' OR 1=1 --")).length, 0);
  assert.equal((await listClients(a, "two")).length, 0);
  assert.equal((await listClients(a, "one")).length, 1);
});
test("reassignment removes old tailor access immediately", async () => {
  await db.prepare("UPDATE clients SET tailor_id=? WHERE id=?").run("b", "one");
  assert.equal(await findClient(a, "one"), undefined);
  assert.equal((await listClients(a)).length, 0);
  assert.equal((await findClient(b, "one"))?.id, "one");
});
test("scrypt salts differ and incorrect passwords fail", () => {
  const first = hashPassword("a-strong-test-password");
  assert.notEqual(first, hashPassword("a-strong-test-password"));
  assert.equal(verifyPassword("a-strong-test-password", first), true);
  assert.equal(verifyPassword("wrong", first), false);
});
after(async () => {
  await db.close();
  rmSync(dir, { recursive: true, force: true });
});
