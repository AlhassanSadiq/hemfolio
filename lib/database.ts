import postgres from "postgres";

export type SqlValue = string | number | null;
export type Row = Record<string, unknown>;
export interface Database {
  prepare(sql: string): {
    get(...values: SqlValue[]): Promise<Row | undefined>;
    all(...values: SqlValue[]): Promise<Row[]>;
    run(...values: SqlValue[]): Promise<{ changes: number }>;
  };
  exec(sql: string): Promise<void>;
  transaction<T>(work: (database: Database) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}
export type Query = (
  sql: string,
  values: SqlValue[],
) => Promise<{ rows: Row[]; changes: number }>;
export function postgresDatabase(
  query: Query,
  transaction: Database["transaction"],
  close: Database["close"],
): Database {
  return {
    prepare(sql) {
      let parameter = 0;
      const statement = sql.replace(/\?/g, () => `$${++parameter}`);
      return {
        async get(...values) {
          return (await query(statement, values)).rows[0];
        },
        async all(...values) {
          return (await query(statement, values)).rows;
        },
        async run(...values) {
          return { changes: (await query(statement, values)).changes };
        },
      };
    },
    async exec(sql) {
      await query(sql, []);
    },
    transaction,
    close,
  };
}
export function connectPostgres(url: string): Database {
  const sql = postgres(url, {
    max: 3,
    idle_timeout: 20,
    connect_timeout: 15,
    prepare: false,
  });
  function wrap(connection: typeof sql): Database {
    return postgresDatabase(
      async (statement, values) => {
        const result = await connection.unsafe(statement, values);
        return { rows: Array.from(result) as Row[], changes: result.count };
      },
      async (work) =>
        sql.begin(async (transaction) =>
          work(wrap(transaction as unknown as typeof sql)),
        ) as Promise<never>,
      () => sql.end(),
    );
  }
  return wrap(sql);
}
