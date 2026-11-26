import { makeDb, type Db } from "@/db/client.mjs";
// Toda consulta pasa por aquí. Escribe SQL estándar con "?"; db/client.mjs lo adapta a SQLite o Postgres.
const g = globalThis as unknown as { __vidasdb?: Db };
export const db: Db = (g.__vidasdb ??= makeDb());
export async function all<T = Record<string, unknown>>(sql: string, args: unknown[] = []): Promise<T[]> { return (await db.all(sql, args)) as T[]; }
export async function one<T = Record<string, unknown>>(sql: string, args: unknown[] = []): Promise<T | null> { return (await all<T>(sql, args))[0] ?? null; }
export const run = (sql: string, args: unknown[] = []) => db.run(sql, args);
export const now = () => new Date().toISOString();
