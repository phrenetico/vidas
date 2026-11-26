import { createClient, type Client, type InValue } from "@libsql/client";
// Local: archivo SQLite. En la nube basta con cambiar DATABASE_URL a un libSQL/Turso (libsql://...) y DATABASE_AUTH_TOKEN.
const g = globalThis as unknown as { __vidasdb?: Client };
export const db: Client = g.__vidasdb ?? createClient({ url: process.env.DATABASE_URL || "file:./db/vidas.db", authToken: process.env.DATABASE_AUTH_TOKEN });
g.__vidasdb = db;
export async function all<T = Record<string, unknown>>(sql: string, args: InValue[] = []): Promise<T[]> {
  const r = await db.execute({ sql, args });
  return r.rows.map(row => ({ ...row })) as T[];
}
export async function one<T = Record<string, unknown>>(sql: string, args: InValue[] = []): Promise<T | null> {
  return (await all<T>(sql, args))[0] ?? null;
}
export async function run(sql: string, args: InValue[] = []) {
  const r = await db.execute({ sql, args });
  return { id: Number(r.lastInsertRowid ?? 0), changes: r.rowsAffected };
}
