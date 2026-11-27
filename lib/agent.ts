import Anthropic from "@anthropic-ai/sdk";
import { all } from "./db";
import { MIN_N, storyFields, approvedStories, dist, getMoments } from "./data";
import { TRAMITES, ENSAYOS } from "./views";

/* El agente NO responde con conocimiento propio: busca en la base de VIDAS y el modelo solo redacta con lo encontrado. */
export type Doc = { id: string; mid: string; kind: string; label: string; text: string; href: string };
export const MODEL = process.env.VIDAS_MODEL || "claude-haiku-5-5";
export const hasAI = () => !!process.env.ANTHROPIC_API_KEY;
let _ai: Anthropic | null = null;
const ai = () => (_ai ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY }));

const STOP = new Set("el la los las un una unos unas de del al a en y o que me mi mis se es por para con lo le les su sus si no ya tengo tiene hay como cuando cual cuanto puedo pasa normal muy mas este esta eso esto mucho otra otras otros pero sobre algo".split(" "));
export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const toks = (s: string) => norm(s).replace(/[^a-z0-9ñ ]/g, " ").split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
export const CRISIS = /(suicid|quitarme la vida|no quiero vivir|hacerme dano|acabar con todo|matarme|morirme ya|no quiero seguir)/;
const GUESS: [string, RegExp][] = [
  ["esperando", /biops|bi-?rads|resultado|esper|mamograf|ecograf|arpon/], ["dx", /diagnos|subtipo|estadio|her2|receptor|fertilid|segunda opin/],
  ["decidir", /mastectom|conservador|reconstru|protesis|expansor|banador|tatuaj|pezon/], ["cirugia", /operar|operaci|cirug|drenaj|herida/],
  ["quimio", /quimio|pelo|gorro|nausea|vomit|port|reservorio|taxol|picor|sabor/], ["radio", /radio|sesion/],
  ["hormonal", /hormonal|tamoxif|letrozol|anastrozol|aromatasa|sofoco|articula/], ["despues", /revision|recaida|recidiv|seguimiento|termin|linfedema/],
  ["trabajo", /baja|trabaj|inss|tribunal|despid|turno|incapacidad/], ["meta", /metasta|ribocic|abemac|neratin|ensayo/],
  ["familiar", /mi madre|mi mujer|mi hermana|cuidador|acompan/], ["pareja", /pareja|sexual|sequedad|libido/],
  ["animo", /miedo|ansiedad|triste|llor|animo|psicolog|angust/], ["casa", /hijo|hija|ninos|contarlo|contarselo/]];
export const guess = (q: string) => { const n = norm(q); const g = GUESS.find(([, r]) => r.test(n)); return g ? g[0] : ""; };
const KINDL: Record<string, string> = { paciente: "Paciente", indice: "Foros", fragmento: "Foros", estudio: "Estudio", oficial: "Oficial", historias: "Historias", profesional: "Profesional", consulta: "Para tu consulta", palabra: "Palabras", hospital: "Hospital", vidas: "VIDAS" };

export async function buildDocs(): Promise<Doc[]> {
  const D: Doc[] = []; let n = 0;
  const add = (mid: string, kind: string, label: string, text: string, href: string) => D.push({ id: "d" + ++n, mid, kind, label, text, href });
  const moments = await getMoments(); const T = Object.fromEntries(moments.map(m => [m.id, m.title]));
  for (const s of await all<{ moment_id: string | null; topic: string; kind: string; text: string; label: string; url: string | null }>("SELECT * FROM sources"))
    add(s.moment_id || "", s.kind, s.label, s.text, s.url || (s.moment_id ? "/momento/" + s.moment_id : "/"));
  for (const m of moments) {
    const L = await approvedStories(m.id);
    if (L.length >= MIN_N) for (const q of (await storyFields(m.id)).filter(q => q.key !== "edad" && q.key !== "sub")) {
      const d = dist(q, L); add(m.id, "historias", `Qué esperar · ${m.title}`, `De ${d.total} historias, a «${q.text}» respondieron: ${q.options.map((o, i) => `${o} ${d.pct[i]}%`).join(", ")}.`, "/momento/" + m.id);
    }
  }
  const qs = await all<{ id: number; moment_id: string | null; text: string }>("SELECT id,moment_id,text FROM questions WHERE status='published'");
  const ans = await all<{ question_id: number; who: string; profession: string | null; text: string }>("SELECT question_id,who,profession,text FROM answers WHERE status='approved'");
  for (const q of qs) for (const a of ans.filter(a => a.question_id === q.id))
    add(q.moment_id || "", a.who === "pro" ? "profesional" : "paciente", `Dudas · ${q.moment_id ? T[q.moment_id] : "General"}`, `Pregunta: ${q.text} Respuesta de ${a.who === "pro" ? a.profession || "un profesional" : "una paciente"}: ${a.text}`, q.moment_id ? "/momento/" + q.moment_id : "/dudas");
  for (const c of await all<{ moment_id: string; text: string }>("SELECT moment_id,text FROM consult_suggestions WHERE status='approved'"))
    add(c.moment_id, "consulta", `Para tu consulta · ${T[c.moment_id] || ""}`, c.text, "/momento/" + c.moment_id);
  for (const t of await all<{ moment_id: string | null; term: string; definition: string }>("SELECT moment_id,term,definition FROM terms WHERE status='approved'"))
    add(t.moment_id || "", "palabra", `Palabras · ${t.term}`, `${t.term}: ${t.definition}`, t.moment_id ? "/momento/" + t.moment_id : "/glosario");
  for (const m of moments) add(m.id, "vidas", m.title, m.intro + ((m as unknown as { notice?: string }).notice ? " " + (m as unknown as { notice: string }).notice : ""), "/momento/" + m.id);
  for (const t of await all<{ moment_id: string; text: string }>("SELECT moment_id,text FROM tips WHERE status='approved'"))
    add(t.moment_id, "paciente", `Lo que a otras les ayudó · ${T[t.moment_id] || ""}`, t.text + ".", "/momento/" + t.moment_id);
  for (const t of TRAMITES) add("trabajo", "oficial", `Trámites · ${t[1]}`, `${t[1]}: ${t[2]} ${t[3]}`, "/tramites");
  for (const e of ENSAYOS) add("meta", "oficial", `Ensayos · ${e[0]}`, `${e[0]}: ${e[1]}`, "/ensayos");
  for (const h of await all<{ id: string; name: string; municipality: string; kind: string; breast_unit: string | null; note: string | null }>("SELECT * FROM hospitals"))
    add("", "hospital", h.name, `${h.name} (${h.municipality}), ${h.kind === "pub" ? "red pública, Servicio Madrileño de Salud" : "sanidad privada"}.${h.breast_unit ? " Mama: " + h.breast_unit + "." : ""}${h.note ? " " + h.note : ""}`, "/hospital/" + h.id);
  return D;
}
export function retrieve(D: Doc[], q: string, ctx: string) {
  const t = toks(q), g = guess(q);
  const sc = D.map(d => { const dt = norm(d.label + " " + d.text); let s = 0; t.forEach(w => { if (dt.includes(w.slice(0, Math.max(4, w.length - 2)))) s += 2; }); if (g && d.mid === g) s += 3; if (ctx && d.mid === ctx) s += 1.2; return { d, s }; })
    .filter(x => x.s >= 2).sort((a, b) => b.s - a.s);
  const best = sc[0]?.s || 0;
  return { all: sc.slice(0, 14).map(x => x.d), strong: sc.filter(x => x.s >= best * 0.6).slice(0, 3).map(x => x.d), mid: g || ctx || "" };
}
export const cite = (d: Doc) => ({ kind: d.kind, tag: KINDL[d.kind] || "VIDAS", label: d.label, href: d.href, text: d.text });

export async function askJSON<T>(prompt: string, maxTokens = 600): Promise<T> {
  const r = await ai().messages.create({ model: MODEL, max_tokens: maxTokens, messages: [{ role: "user", content: prompt }] });
  const txt = r.content.map(c => (c.type === "text" ? c.text : "")).join("");
  const m = txt.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("respuesta sin JSON");
  return JSON.parse(m[0]) as T;
}

export const ASK_RULES = `Eres VIDAS, un servicio en español de España sobre cáncer de mama. Respondes SOLO con la información de los documentos de abajo, que salen de la base de datos de VIDAS (pacientes, profesionales, historias, foros, estudios, fuentes oficiales y hospitales).
Reglas:
- Usa solo los documentos. No añadas datos, cifras ni consejos propios. Si no responden a la pregunta, pon "sin_info": true y di en una frase qué es lo más cercano que hay.
- Cuando cites un documento, di lo que pone exactamente; no lo amplíes ni lo generalices.
- No des consejo médico ni digas qué debe hacer con su tratamiento; eso lo decide su equipo.
- Di de quién es cada cosa: "una paciente cuenta...", "enfermería explica...", "de 60 historias, el 40%...", "en los foros...". Una experiencia no es una regla.
- Ten en cuenta la conversación para entender a qué se refiere.
- Tono cercano y claro. Máximo 110 palabras. Texto plano, sin listas ni markdown.
- En "citas" pon los id de los documentos que hayas usado.
Responde SOLO con JSON: {"respuesta":"...","citas":["d1"],"sin_info":false}`;
