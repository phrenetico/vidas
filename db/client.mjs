// Única pieza que sabe qué base de datos hay debajo. El resto del código escribe SQL estándar con "?".
//  - DATABASE_URL=file:...         → SQLite local (libSQL)
//  - DATABASE_URL=libsql://...      → SQLite en la nube (Turso), con DATABASE_AUTH_TOKEN
//  - DATABASE_URL=postgres(ql)://... → Postgres (Supabase, Neon…)
export function makeDb(url = process.env.DATABASE_URL || "file:./db/vidas.db") {
  if (/^postgres(ql)?:\/\//.test(url)) {
    let sql;
    const conn = async () => (sql ??= (await import("postgres")).default(url, { max: 5, idle_timeout: 20, onnotice: () => {} }));
    const toPg = s => { let i = 0; return s.replace(/\?/g, () => "$" + ++i); };
    return {
      dialect: "postgres",
      async all(q, args = []) { const c = await conn(); return [...(await c.unsafe(toPg(q), args))]; },
      async run(q, args = []) {
        const c = await conn(); const ins = /^\s*insert/i.test(q) && !/returning/i.test(q);
        const r = await c.unsafe(toPg(q) + (ins ? " RETURNING id" : ""), args);
        return { id: ins && r[0] ? Number(r[0].id) : 0, changes: r.count ?? 0 };
      },
      async exec(script) { const c = await conn(); await c.unsafe(script); },
    };
  }
  let client;
  const conn = async () => (client ??= (await import("@libsql/client")).createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN }));
  return {
    dialect: "sqlite",
    async all(q, args = []) { const c = await conn(); return (await c.execute({ sql: q, args })).rows.map(r => ({ ...r })); },
    async run(q, args = []) { const c = await conn(); const r = await c.execute({ sql: q, args }); return { id: Number(r.lastInsertRowid ?? 0), changes: r.rowsAffected }; },
    async exec(script) { const c = await conn(); await c.executeMultiple(script); },
  };
}
