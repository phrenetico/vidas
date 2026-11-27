// Crea las tablas y carga el contenido de db/seed-data.json: momentos, preguntas, hospitales, fuentes, glosario,
// dudas con respuesta, consejos, preguntas para la consulta e historias. Lo cargado lleva seed=1 en la base de datos.
// Funciona igual con SQLite y con Postgres: depende de DATABASE_URL. Se puede ejecutar varias veces.
import fs from "node:fs";
import { makeDb } from "./client.mjs";
try { for (const l of fs.readFileSync(".env", "utf8").split("\n")) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*"?([^"]*)"?\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2]; } } catch { /* sin .env */ }
const db = makeDb();
const d = JSON.parse(fs.readFileSync(new URL("./seed-data.json", import.meta.url)));
await db.exec(fs.readFileSync(new URL(`./schema.${db.dialect}.sql`, import.meta.url), "utf8"));
// Columnas añadidas después de la primera versión: si la base de datos ya existía, se añaden sin borrar nada.
const ADD = [["moments", "n", "INTEGER"], ["moments", "notice", "TEXT"], ["hospitals", "breast_unit_only", "INTEGER DEFAULT 0"],
  ...["stories", "questions", "answers", "terms", "consult_suggestions"].map(t => [t, "seed", "INTEGER DEFAULT 0"])];
for (const [t, c, type] of ADD) { try { await db.run(`ALTER TABLE ${t} ADD COLUMN ${c} ${type}`); } catch { /* ya existe */ } }
for (const t of ["moments", "moment_questions", "sources", "hospitals"]) await db.run(`DELETE FROM ${t}`);
for (const t of ["stories", "answers", "questions", "terms", "consult_suggestions", "tips"]) await db.run(`DELETE FROM ${t} WHERE seed=1`);
const ins = (t, o) => db.run(`INSERT INTO ${t}(${Object.keys(o).join(",")}) VALUES(${Object.keys(o).map(() => "?").join(",")})`, Object.values(o).map(v => (v === undefined ? null : v)));
for (const m of d.moments) await ins("moments", m);
for (const q of d.questions) await ins("moment_questions", { ...q, options: JSON.stringify(q.options) });
for (const h of d.hospitals) await ins("hospitals", h);
for (const s of d.sources) await ins("sources", s);
for (const t of d.terms) await ins("terms", { seed: 1, moment_id: t.moment_id, term: t.term, definition: t.definition, origin: "equipo", status: "approved" });
for (const f of d.faq) {
  const q = await ins("questions", { seed: 1, moment_id: f.moment_id, text: f.q, status: "published" });
  await ins("answers", { seed: 1, question_id: q.id, who: f.who, profession: f.profession, text: f.a, status: "approved" });
}
for (const p of d.proq) await ins("questions", { seed: 1, moment_id: p.moment_id, text: p.q, status: "published" });
for (const a of d.ask) await ins("consult_suggestions", { seed: 1, moment_id: a.moment_id, text: a.text, who: "equipo", status: "approved" });
for (const t of d.tips) await ins("tips", { seed: 1, moment_id: t.moment_id, text: t.text, status: "approved" });
for (const s of d.stories) await ins("stories", { seed: 1, moment_id: s.moment_id, answers: JSON.stringify(s.answers), free: "{}", status: "approved" });
console.log(`OK (${db.dialect}): ${d.moments.length} momentos, ${d.hospitals.length} hospitales, ${d.sources.length} fuentes, ${d.terms.length} términos, ${d.faq.length + d.proq.length} dudas, ${d.ask.length} preguntas para la consulta, ${d.tips.length} consejos, ${d.stories.length} historias`);
process.exit(0);
