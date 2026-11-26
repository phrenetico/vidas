// Crea las tablas y carga SOLO contenido real: momentos y sus preguntas, hospitales, inventario de foros/estudios/fuentes oficiales.
// Las definiciones del glosario entran como 'pending': las revisa un profesional en /admin antes de publicarse.
import { createClient } from "@libsql/client";
import fs from "node:fs";
const url = process.env.DATABASE_URL || "file:./db/vidas.db";
const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
const d = JSON.parse(fs.readFileSync(new URL("./seed-data.json", import.meta.url)));
for (const s of fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8").split(";").map(x => x.trim()).filter(x => x && !x.startsWith("--") || x.includes("CREATE"))) await db.execute(s);
const reset = ["moments", "moment_questions", "sources", "hospitals"];
for (const t of reset) await db.execute(`DELETE FROM ${t}`);
const ins = (t, o) => db.execute({ sql: `INSERT INTO ${t}(${Object.keys(o).join(",")}) VALUES(${Object.keys(o).map(() => "?").join(",")})`, args: Object.values(o).map(v => v === undefined ? null : v) });
for (const m of d.moments) await ins("moments", m);
for (const q of d.questions) await ins("moment_questions", { ...q, options: JSON.stringify(q.options) });
for (const h of d.hospitals) await ins("hospitals", h);
for (const s of d.sources) await ins("sources", s);
const nTerms = (await db.execute("SELECT COUNT(*) n FROM terms WHERE origin='equipo'")).rows[0].n;
if (!nTerms) for (const t of d.terms) await ins("terms", { moment_id: t.moment_id, term: t.term, definition: t.definition, origin: "equipo", status: "pending" });
console.log(`OK: ${d.moments.length} momentos, ${d.questions.length} preguntas, ${d.hospitals.length} hospitales, ${d.sources.length} fuentes, ${d.terms.length} términos (pendientes de revisión)`);
