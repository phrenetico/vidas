// Crea las tablas y carga SOLO contenido real: momentos y sus preguntas, hospitales, inventario de foros/estudios/fuentes oficiales.
// Las definiciones del glosario entran como 'pending': las revisa un profesional en /admin antes de publicarse.
// Funciona igual con SQLite y con Postgres: depende de DATABASE_URL.
import fs from "node:fs";
import { makeDb } from "./client.mjs";
try { for (const l of fs.readFileSync(".env", "utf8").split("\n")) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*"?([^"]*)"?\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2]; } } catch { /* sin .env */ }
const db = makeDb();
const d = JSON.parse(fs.readFileSync(new URL("./seed-data.json", import.meta.url)));
await db.exec(fs.readFileSync(new URL(`./schema.${db.dialect}.sql`, import.meta.url), "utf8"));
for (const t of ["moments", "moment_questions", "sources", "hospitals"]) await db.run(`DELETE FROM ${t}`);
const ins = (t, o) => db.run(`INSERT INTO ${t}(${Object.keys(o).join(",")}) VALUES(${Object.keys(o).map(() => "?").join(",")})`, Object.values(o).map(v => (v === undefined ? null : v)));
for (const m of d.moments) await ins("moments", m);
for (const q of d.questions) await ins("moment_questions", { ...q, options: JSON.stringify(q.options) });
for (const h of d.hospitals) await ins("hospitals", h);
for (const s of d.sources) await ins("sources", s);
const n = Number((await db.all("SELECT COUNT(*) AS n FROM terms WHERE origin='equipo'"))[0].n);
if (!n) for (const t of d.terms) await ins("terms", { moment_id: t.moment_id, term: t.term, definition: t.definition, origin: "equipo", status: "pending" });
console.log(`OK (${db.dialect}): ${d.moments.length} momentos, ${d.questions.length} preguntas, ${d.hospitals.length} hospitales, ${d.sources.length} fuentes, ${d.terms.length} términos (pendientes de revisión)`);
process.exit(0);
