import { type Database, connectPostgres } from "./database";
let connection: Promise<Database> | undefined;
async function database(): Promise<Database> {
  return (connection ??= openDatabase());
}
async function openDatabase(): Promise<Database> {
  const url = process.env.NETLIFY_DB_URL || process.env.DATABASE_URL;
  if (url) return connectPostgres(url);
  if (process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    throw new Error(
      "Hosted database is not configured. Set NETLIFY_DB_URL or DATABASE_URL. Local SQLite is forbidden in serverless hosting.",
    );
  }
  const { DatabaseSync } = await import("node:sqlite");
  const { mkdirSync } = await import("node:fs");
  const { dirname, resolve } = await import("node:path");
  const path = resolve(
    /* turbopackIgnore: true */ process.env.DATABASE_PATH ||
      "data/hemfolio.sqlite",
  );
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const sqlite = new DatabaseSync(path);
  sqlite.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('admin','tailor')), active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS attempts (email TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS clients (id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '', unit TEXT NOT NULL DEFAULT 'in', measurements TEXT NOT NULL DEFAULT '{}', notes TEXT NOT NULL DEFAULT '', tailor_id TEXT REFERENCES users(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS clients_tailor ON clients(tailor_id);`);
  const local: Database = {
    prepare(sql) {
      return {
        async get(...values) {
          const row = sqlite.prepare(sql).get(...values);
          return row ? { ...row } : undefined;
        },
        async all(...values) {
          return sqlite
            .prepare(sql)
            .all(...values)
            .map((row) => ({ ...row }));
        },
        async run(...values) {
          return {
            changes: Number(sqlite.prepare(sql).run(...values).changes),
          };
        },
      };
    },
    async exec(sql) {
      sqlite.exec(sql);
    },
    async transaction(work) {
      sqlite.exec("BEGIN IMMEDIATE");
      try {
        const result = await work(local);
        sqlite.exec("COMMIT");
        return result;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
    async close() {
      sqlite.close();
    },
  };
  return local;
}
export const db: Database = {
  prepare(sql) {
    return {
      async get(...values) {
        return (await database()).prepare(sql).get(...values);
      },
      async all(...values) {
        return (await database()).prepare(sql).all(...values);
      },
      async run(...values) {
        return (await database()).prepare(sql).run(...values);
      },
    };
  },
  async exec(sql) {
    await (await database()).exec(sql);
  },
  async transaction(work) {
    return (await database()).transaction(work);
  },
  async close() {
    if (connection) {
      await (await connection).close();
      connection = undefined;
    }
  },
};
export type User = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "tailor";
  active: number;
};
export type Client = {
  id: string;
  name: string;
  phone: string;
  unit: string;
  measurements: string;
  notes: string;
  tailor_id: string | null;
  tailor_name?: string;
  created_at: string;
  updated_at: string;
};
export async function listClients(user: User, search = "") {
  const filter = `%${search.slice(0, 100)}%`;
  return (await db
    .prepare(
      `SELECT c.*, u.name AS tailor_name FROM clients c LEFT JOIN users u ON u.id=c.tailor_id WHERE (LOWER(c.name) LIKE LOWER(?) OR LOWER(c.phone) LIKE LOWER(?)) ${user.role === "admin" ? "" : "AND c.tailor_id = ?"} ORDER BY c.updated_at DESC`,
    )
    .all(
      ...(user.role === "admin" ? [filter, filter] : [filter, filter, user.id]),
    )) as Client[];
}
export async function findClient(user: User, id: string) {
  const row = (await db
    .prepare(
      `SELECT c.*, u.name AS tailor_name FROM clients c LEFT JOIN users u ON u.id=c.tailor_id WHERE c.id=? ${user.role === "admin" ? "" : "AND c.tailor_id=?"}`,
    )
    .get(...(user.role === "admin" ? [id] : [id, user.id]))) as
    Client | undefined;
  return row ? { ...row } : undefined;
}
export async function tailors() {
  return (await db
    .prepare(
      "SELECT id,name,email,role,active FROM users WHERE role='tailor' ORDER BY name",
    )
    .all()) as User[];
}
