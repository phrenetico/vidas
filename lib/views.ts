/* Vistas de VIDAS: el mismo HTML que la superweb de la demo, generado en el servidor con datos de la base de datos.
   Los botones con data-agent abren el agente («Pregúntale a VIDAS»); los filtros son enlaces con parámetros. */
import { IC } from "./icons";
import { all, one } from "./db";
import { MIN_N, storyFields, type MQ, type Moment } from "./data";

export const ic = (n: string, s = 20) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ""}</svg>`;
export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const attr = (o: unknown) => esc(JSON.stringify(o));
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
export const SRC_RED = "https://www.comunidad.madrid/node/75479";
const GRUPO: Record<number, string> = { 3: "Gran complejidad (grupo 3)", 2: "Complejidad intermedia (grupo 2)", 1: "Baja complejidad (grupo 1)" };
const MET = ["Tiempo hasta la primera consulta", "Si tuvieron enfermera gestora de casos", "Cómo valoran el trato", "Servicios que usaron: psicooncología, fisioterapia, trabajo social"];
export const ROLES = ["Oncología", "Enfermería", "Psicooncología", "Trabajo social", "Fisioterapia", "Cirugía de mama"];
const PH: Record<string, string> = { diag: "Diagnóstico", trat: "Tratamiento", desp: "Después" };

/* ámbito profesional detectado por palabras */
const AMB: [string, RegExp][] = [["Enfermería", /drenaj|fiebre|herida|piel|port|reservorio|cuidad|curar|vacun|nause|vomit/], ["Fisioterapia", /brazo|linfedema|ejercic|hinchaz|hombro/], ["Psicooncología", /miedo|ansiedad|triste|llor|animo|dormir|angust|psicolog|hijos|contarlo/], ["Trabajo social", /baja|trabaj|inss|tribunal|discapacidad|mutua|empresa|ayuda|prestaci|puesto/], ["Oncología", /farmac|tratamiento|quimio|tamoxif|letrozol|hormonal|dejar|subtipo|her2|ensayo|suplement|soja|radio/]];
export const amb = (q: string) => { const n = norm(q); const a = AMB.find(([, re]) => re.test(n)); return a ? a[0] : ""; };

/* ---- piezas ---- */
const who = (w: string, prof?: string | null) => w === "pro" ? `<span class="badge bp">${ic("shield", 13)}${esc(prof || "Profesional")}</span>` : `<span class="badge bg">${ic("users", 13)}Paciente</span>`;
const bub = (a: string, w: string, prof?: string | null) => `<div class="bubble ${w === "pro" ? "p" : "r"}">${esc(a)}<div class="bwho">${who(w, prof)}</div></div>`;
const crumbs = (arr: [string, string][]) => `<nav class="crumb" aria-label="Ruta">${arr.map((c, i) => i < arr.length - 1 ? `<a href="${c[1]}">${esc(c[0])}</a>${ic("arrow", 13)}` : `<span>${esc(c[0])}</span>`).join("")}</nav>`;
export const help = () => `<div class="helpbox">${ic("phone", 20)}<div><strong>¿Necesitas hablar ahora?</strong><div><b>900 100 036</b> Asociación Española Contra el Cáncer · <b>024</b> Atención a la conducta suicida · <b>112</b> Emergencias</div></div></div>`;
const empty = (title: string, txt: string, cta = "") => `<div class="empty"><div class="eic">${ic("users", 22)}</div><div><h3>${title}</h3><p>${txt}</p>${cta}</div></div>`;
const prog = (n: number) => `<div class="prog"><div class="pbar"><i style="width:${Math.min(100, (n / MIN_N) * 100)}%"></i></div><span>${n} de ${MIN_N} historias necesarias</span></div>`;
const momIcon = (m: { color?: string; icon: string }, z = 26) => `<span class="mic" style="--c:${esc(m.color || "#6A2A69")}">${ic(m.icon, z)}</span>`;
const agentBtn = (o: Record<string, unknown>, cls: string, inner: string, style = "") => `<button class="${cls}" data-agent="${attr(o)}"${style ? ` style="${style}"` : ""}>${inner}</button>`;

/* ---- datos ---- */
export const moments = () => all<Moment & { n: number | null; notice: string | null }>("SELECT * FROM moments ORDER BY ord");
type Story = Record<string, string> & { _free?: string };
async function stories(mid: string): Promise<Story[]> {
  return (await all<{ answers: string; free: string }>("SELECT answers,free FROM stories WHERE moment_id=? AND status='approved'", [mid]))
    .map(r => ({ ...JSON.parse(r.answers || "{}"), _free: JSON.parse(r.free || "{}").help }));
}
type QA = { id: number; moment_id: string | null; text: string; seed: number; ans: { who: string; profession: string | null; text: string }[] };
async function questionsWithAnswers(mid?: string): Promise<QA[]> {
  const Q = await all<Omit<QA, "ans">>(`SELECT id,moment_id,text,seed FROM questions WHERE status='published' ${mid ? "AND moment_id=?" : ""} ORDER BY id`, mid ? [mid] : []);
  if (!Q.length) return [];
  const A = await all<{ question_id: number; who: string; profession: string | null; text: string }>(`SELECT question_id,who,profession,text FROM answers WHERE status='approved' AND question_id IN (${Q.map(() => "?").join(",")}) ORDER BY id`, Q.map(q => q.id));
  return Q.map(q => ({ ...q, ans: A.filter(a => a.question_id === q.id) }));
}

function pathHTML(M: Moment[]) {
  const mom = M.filter(m => m.kind === "momento");
  const st = (m: Moment) => `<a class="step" href="/momento/${m.id}"><span class="n" style="--c:${esc(m.color)}">${ic(m.icon, 28)}</span><span><h3>${esc(m.title)}</h3><p>${esc(m.subtitle)}</p></span></a>`;
  return `<div class="path"><span class="ph-l a">Diagnóstico</span>${mom.slice(0, 3).map(st).join("")}<span class="ph-l b">Tratamiento</span>${mom.slice(3, 7).map(st).join("")}<span class="ph-l c">Después</span>${mom.slice(7).map(st).join("")}</div>`;
}
const mineBlock = (title: string, sub = "") => `<div class="mine" data-mine hidden><div class="sh"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div></div><div data-mine-list></div></div>`;

/* ================= INICIO ================= */
export async function vHome() {
  const M = await moments(); const MOM = Object.fromEntries(M.map(m => [m.id, m]));
  const tem = M.filter(m => m.kind === "tema");
  const nh = Number((await one<{ n: number }>("SELECT CAST(COUNT(*) AS INTEGER) AS n FROM hospitals"))?.n || 0);
  const ex: QA[] = [];
  for (const mid of ["trabajo", "quimio", "hormonal"]) { const q = (await questionsWithAnswers(mid)).filter(x => x.ans.length); const pick = mid === "quimio" ? q[1] || q[0] : q[0]; if (pick) ex.push(pick); }
  const chk = (c: string) => `<span class="chk" style="background:${c}"><svg aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></span>`;
  return `
<div class="hero"><svg class="wave" aria-hidden="true" viewBox="0 0 1440 120" preserveAspectRatio="none"><path d="M0 70 C240 10 420 120 720 70 S1200 20 1440 80" fill="none" stroke="#E9A9C2" stroke-width="2.5" stroke-dasharray="2 12" stroke-linecap="round"/></svg><div class="wrap">
 <div>
  <h1><span class="cm">Cáncer de mama</span>Lo que solo saben quienes <span class="hl">ya lo han pasado</span></h1>
  <p class="sub">Pregunta lo que te preocupa. Te responden otras pacientes y profesionales verificados, y cada respuesta queda para la siguiente.</p>
  <form class="ask" data-ask>
   <label for="hq">${ic("chat", 18)}Pregúntale a VIDAS</label>
   <textarea id="hq" class="box" name="q" rows="2" placeholder="Escríbelo como te salga. Ej.: ¿Se puede nadar con el port?"></textarea>
   <div class="row"><span class="hint">${ic("search", 16)}Busca en todo lo que han contado pacientes y profesionales. Si no está, se lo pregunta a ellas.</span><button class="btn b1" type="submit">Preguntar${ic("arrow", 18)}</button></div>
  </form>
  <div class="who"><span><i class="dot" style="background:var(--rose)"></i>Preguntas de pacientes</span><span><i class="dot" style="background:var(--plum-d)"></i>Experiencia de pacientes</span><span><i class="dot" style="background:var(--pro)"></i>Respuesta de un profesional</span><span><i class="dot" style="background:var(--ok)"></i>Dato oficial verificado</span></div>
 </div>
 <div class="ex">
  <div class="back"></div>
  <span class="float f1">${ic("shield", 17)}Profesional verificado</span>
  <div class="qcard">
   <div class="qhead"><span class="t">${ic("drop", 18)}</span>Duda resuelta · Quimioterapia <span class="tagx">Ejemplo</span></div>
   <div class="q">¿Duele el port-a-cath?</div>
   <div class="ans pat">A la mayoría nos molestó una o dos semanas y mejoró al quitar los puntos.
    <div class="by">${chk("var(--plum-d)")}Pacientes</div></div>
   <div class="ans pro">Si el dolor te impide hacer vida normal, avisa a tu equipo: no hay que esperar a la siguiente cita.
    <div class="by">${chk("var(--pro)")}Enfermería de oncología</div></div>
  </div>
  <span class="float f2"><span class="av"><b style="background:#B8336A">M</b><b style="background:#6A2A69">C</b><b style="background:#1D4F91">A</b></span>De paciente a paciente</span>
 </div>
</div></div>
<section style="padding-top:0"><div class="wrap">${mineBlock("Tus dudas", "Te avisaremos por correo cuando tengan respuesta.")}</div></section>
<section class="white"><div class="wrap">
 <div class="sh"><div><h2>¿En qué momento estás?</h2><p>Cada momento reúne qué esperar, qué ayudó a otras y qué preguntar.</p></div><a href="/momentos">Ver todos los momentos${ic("arrow", 16)}</a></div>
 ${pathHTML(M)}
 <div class="also"><span class="lab">También:</span>${tem.map(t => `<a class="pill" href="/momento/${t.id}">${ic(t.icon, 17)}${esc(t.title)}</a>`).join("")}</div>
</div></section>
<section><div class="wrap">
 <div class="sh"><div><h2>Sencillo, a propósito</h2></div></div>
 <div class="how">
  <div><div class="vig v1"><div class="mini">¿Se puede nadar con el port?</div><span class="chip ok">${ic("check", 14)}No está repetida · enviada</span></div><h3><em>1</em>Pregunta en una frase</h3><p>Antes de enviarla comprobamos que no esté ya respondida y la mandamos a quien debe contestarla.</p></div>
  <div><div class="vig v2"><div class="chips"><span class="chip on">HER2+</span><span class="chip on">40-49 años</span><span class="chip">Quimio</span></div><div class="mini" style="display:flex;align-items:center;gap:10px"><span class="av"><b style="background:#B8336A">L</b><b style="background:#6A2A69">P</b><b style="background:#D4407F">R</b></span>Historias como la tuya</div></div><h3><em>2</em>Lee a gente como tú</h3><p>Historias de tu mismo subtipo, tu edad y tu tratamiento, no de cualquiera.</p></div>
  <div><div class="vig v3"><div class="mini">¿Qué fue lo que más te ayudó?</div><div class="chips"><span class="chip onp">Ir acompañada</span><span class="chip">Apuntarlo todo</span></div><div class="dots"><i class="d"></i><i class="d"></i><i class="d"></i><i></i><i></i></div></div><h3><em>3</em>Aporta en dos minutos</h3><p>Cuéntalo con tus palabras. Lo que tú ya sabes le ahorra semanas a otra.</p></div>
 </div>
</div></section>
<section style="padding-top:0"><div class="wrap">
 <div class="proband">
  <div>
   <span class="kick">${ic("shield", 16)}Profesionales verificados</span><h2>Hay dudas que una paciente no puede resolverle a otra</h2>
   <p>Las de fármacos, cuidados, apoyo emocional y bajas las responde un profesional verificado. Siempre en azul.</p>
   <div class="roles"><span>${ic("cross", 15)}Oncología</span><span>${ic("heart", 15)}Enfermería</span><span>${ic("smile", 15)}Psicooncología</span><span>${ic("brief", 15)}Trabajo social</span><span>${ic("pulse", 15)}Fisioterapia</span></div>
  </div>
  <div class="side"><h3>${ic("shield", 20)}¿Eres profesional?</h3><p>Tu respuesta llega donde la consulta no llega, y queda para todas.</p><a class="btn b3" href="/profesionales">Quiero responder dudas</a></div>
 </div>
</div></section>
<section class="white"><div class="wrap">
 <div class="sh"><div><h2>Dudas que se repiten, ya con respuesta</h2></div><a href="/dudas">Ver todas las dudas${ic("arrow", 16)}</a></div>
 <div class="cards">${ex.map(x => { const m = MOM[x.moment_id!]; const a = x.ans[0]; const p = a.who === "pro"; return `<a class="rc" href="/momento/${m.id}"><span class="bar ${p ? "p" : "r"}"></span><span class="in"><span class="m">${ic(m.icon, 15)}${esc(m.title)}</span><h3>${esc(x.text)}</h3><span class="bub ${p ? "p" : "r"}">${esc(a.text.length > 110 ? a.text.slice(0, 105).replace(/\s\S*$/, "") + "…" : a.text)}${who(a.who, a.profession)}</span></span></a>`; }).join("")}</div>
</div></section>
<section><div class="wrap">
 <div class="split2">
  <a class="tile" href="/hospitales"><span class="tic ok">${ic("building", 24)}</span><span><h3>Hospitales de la Comunidad de Madrid</h3><p>${nh} hospitales con sus datos oficiales. Las experiencias de pacientes aparecerán a partir de ${MIN_N} historias por hospital.</p></span>${ic("arrow", 20)}</a>
  <a class="tile" href="/tramites"><span class="tic">${ic("file", 24)}</span><span><h3>Trámites y ensayos</h3><p>Bajas, discapacidad, prótesis y dónde buscar ensayos clínicos oficiales.</p></span>${ic("arrow", 20)}</a>
 </div>
 <div class="contrib" style="margin-top:28px">
  <div><h2>${ic("heart", 30)}¿Ya lo has pasado?</h2><p>Cuenta qué te ayudó. Le sirve a quien empieza hoy.</p></div>
  ${agentBtn({ intent: "story" }, "btn bw", `${ic("pen", 18)}Contar mi historia`)}
 </div>
 <div class="collab"><span>Con la colaboración de</span><span class="ph">[LOGO ASOCIACIÓN]</span><span class="ph">[LOGO ASOCIACIÓN]</span><span class="ph">[LOGO HOSPITAL]</span></div>
</div></section>`;
}

/* ================= MOMENTOS ================= */
export async function vMomentos() {
  const M = await moments(); const tem = M.filter(m => m.kind === "tema");
  return `<div class="page"><div class="wrap">${crumbs([["Inicio", "/"], ["Momentos", ""]])}
 <div class="ph1"><h1>¿En qué momento estás?</h1><p>Elige el tuyo. Puedes volver aquí cuando cambie.</p></div>
 <div class="card pad">${pathHTML(M)}</div>
 <h2 class="h2">Temas que te acompañan en cualquier momento</h2>
 <div class="temas">${tem.map(t => `<a class="tema" href="/momento/${t.id}">${momIcon(t, 24)}<span><h3>${esc(t.title)}</h3><p>${esc(t.subtitle)}</p></span>${ic("arrow", 18)}</a>`).join("")}</div>
</div></div>`;
}

/* ================= UN MOMENTO ================= */
function barsHTML(q: MQ, L: Story[]) {
  const c = q.options.map(o => L.filter(x => x[q.key] === o).length), t = c.reduce((a, b) => a + b, 0) || 1, mx = Math.max(...c);
  return `<div class="qx"><h3>${esc(q.text)}</h3>${q.options.map((o, i) => { const p = Math.round((c[i] / t) * 100); return `<div class="xbar${c[i] === mx && mx > 0 ? " xmax" : ""}"><span class="xl">${esc(o)}</span><span class="xt"><i style="width:${p}%"></i></span><span class="xpc">${p}%</span></div>`; }).join("")}</div>`;
}
function pendHTML(q: QA) {
  const ar = amb(q.text);
  return `<div class="faq pendq2"><div class="pqh"><b>${esc(q.text)}</b><span class="badge bw2">${q.ans.length ? `${q.ans.length} respuesta${q.ans.length > 1 ? "s" : ""}` : "Pendiente"}</span></div>
 <p class="small">${ic("users", 14)}La ven pacientes que han pasado este momento${ar ? ` · avisada ${esc(ar)}` : ""}.</p>
 ${q.ans.map(a => bub(a.text, a.who, a.profession)).join("")}
 ${agentBtn({ intent: "answer", qid: q.id, qtext: q.text }, "btn b2 b2pl sm", `${ic("pen", 15)}Lo he vivido, responder`)}</div>`;
}
export async function vMomento(id: string, f: { edad: string; sub: string }) {
  const M = await moments(); const m = M.find(x => x.id === id); if (!m) return null;
  const mom = M.filter(x => x.kind === "momento"); const isM = m.kind === "momento", i = mom.findIndex(x => x.id === id);
  const prev = isM && i > 0 ? mom[i - 1] : null, next = isM && i < mom.length - 1 ? mom[i + 1] : null;
  const F = await storyFields(id); const hasQ = F.some(q => q.key === "q1");
  const S = hasQ ? await stories(id) : [];
  const L = S.filter(x => (!f.edad || x.edad === f.edad) && (!f.sub || x.sub === f.sub));
  const fam = id === "familiar";
  const url = (k: string, v: string) => { const p = new URLSearchParams(); const n = { ...f, [k]: v }; if (n.edad) p.set("edad", n.edad); if (n.sub) p.set("sub", n.sub); const s = p.toString(); return `/momento/${id}${s ? "?" + s : ""}#esperar`; };
  const chips = (k: "edad" | "sub", lab: string, opts: string[]) => `<div class="fgrp"><span class="flab">${lab}</span>${[["", "Todas"], ...opts.map(o => [o, o.replace(/ \(.*\)/, "")])].map(([v, l]) => `<a class="fch${f[k] === v ? " on" : ""}" href="${esc(url(k, v))}">${esc(l)}</a>`).join("")}</div>`;
  const Qs = F.filter(q => q.key === "q1" || q.key === "q2"), edadQ = F.find(q => q.key === "edad"), subQ = F.find(q => q.key === "sub"), helpQ = F.find(q => q.key === "help");
  const expect = !hasQ ? "" : `<div class="xp">
  <div class="xf">${edadQ ? chips("edad", fam ? "Edad de ella" : "Edad", edadQ.options) : ""}${subQ ? chips("sub", "Subtipo", subQ.options) : ""}</div>
  ${L.length >= MIN_N ? `<p class="xn">${ic("users", 15)}<b>${L.length} historias</b>${f.edad || f.sub ? " como la tuya" : ""}</p><div class="qxs">${Qs.map(q => barsHTML(q, L)).join("")}</div>`
      : `<div class="empty sm"><div class="eic">${ic("users", 20)}</div><div><h3>Con este filtro hay ${L.length} ${L.length === 1 ? "historia" : "historias"}</h3><p>Mostramos los resultados a partir de ${MIN_N}, para que no dependan de un solo caso. Quita algún filtro.</p></div></div>`}
  <div class="xfoot"><span>Sale de las respuestas de quienes cuentan su historia.</span>${agentBtn({ intent: "story", mid: id }, "btn bpl sm", `${ic("pen", 16)}Contar mi historia`)}</div>
 </div>`;
  const mineFree = S.map(x => x._free).filter(Boolean) as string[];
  const helped = !hasQ || !helpQ ? "" : `<div class="xp">${L.length >= MIN_N ? `<p class="xn">${ic("users", 15)}<b>${L.length} historias</b>${f.edad || f.sub ? " · con el filtro de «Qué esperar»" : ""}</p>${barsHTML(helpQ, L)}` : `<p class="xn">Con el filtro de «Qué esperar» hay ${L.length} historias. Mostramos el resultado a partir de ${MIN_N}.</p>`}
  ${mineFree.length ? `<div class="mine2"><b>Con sus palabras</b>${mineFree.map(x => `<p>«${esc(x)}»</p>`).join("")}</div>` : ""}
  <div class="xfoot"><span>Sale de la pregunta «¿Qué fue lo que más te ayudó?» de cada historia.</span></div></div>`;
  const QA = await questionsWithAnswers(id);
  const faq = QA.filter(q => q.ans.length && q.seed), pend = QA.filter(q => !(q.ans.length && q.seed));
  const ask = await all<{ text: string }>("SELECT text FROM consult_suggestions WHERE moment_id=? AND status='approved' ORDER BY id", [id]);
  const glos = await all<{ term: string; definition: string }>("SELECT term,definition FROM terms WHERE moment_id=? AND status='approved' ORDER BY id", [id]);
  return `<div class="mhero" style="--c:${esc(m.color || "#6A2A69")}"><div class="wrap">
  ${crumbs([["Inicio", "/"], ["Momentos", "/momentos"], [m.title, ""]])}
  <div class="mh">${momIcon(m, 30)}<div><span class="phase">${isM ? `${PH[m.phase]} · Momento ${m.n} de ${mom.length}` : "Tema"}</span><h1>${esc(m.title)}</h1><p>${esc(m.intro)}</p></div></div>
 </div></div>
 <div class="page"><div class="wrap mgrid">
  <div class="mmain">
   <form class="mask" data-ask data-m="${id}"><label for="mq">${ic("chat", 18)}<span>Pregúntale a VIDAS</span></label><div class="maskr"><input id="mq" name="q" placeholder="Sobre «${esc(m.title)}», lo que quieras" autocomplete="off"><button class="btn b1 sm" type="submit">Preguntar</button></div></form>
   ${m.notice ? `<div class="notice">${ic("info", 20)}<span>${esc(m.notice)}</span></div>` : ""}
   ${hasQ ? `<section class="blk" id="esperar"><h2>${ic("route", 22)}Qué esperar</h2>${expect}</section>
   <section class="blk"><h2>${ic("heart", 22)}Lo que a otras les ayudó</h2>${helped}</section>` : ""}
   <section class="blk"><h2>${ic("chat", 22)}Dudas que se repiten</h2>
    <div class="faqs">${faq.map((q, k) => `<details class="faq"${k === 0 ? " open" : ""}><summary><span>${esc(q.text)}</span>${ic("down", 18)}</summary>${q.ans.map(a => bub(a.text, a.who, a.profession)).join("")}</details>`).join("")}
    ${pend.map(pendHTML).join("")}</div>
    ${agentBtn({ mid: id }, "btn b2 sm", `${ic("plus", 16)}Tengo otra duda`)}
   </section>
   <section class="blk"><h2>${ic("doc", 22)}Qué preguntar en tu consulta</h2><p class="note">${ic("info", 14)}Lista orientativa, pendiente de revisión por profesionales.</p>
    <ol class="askl" id="askl-${id}">${ask.map(q => `<li>${esc(q.text)}</li>`).join("")}</ol>
    <div class="row2" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn b2 sm" data-copy="askl-${id}">${ic("copy", 16)}<span>Copiar la lista</span></button>${agentBtn({ intent: "consult", mid: id }, "btn b2 sm", `${ic("plus", 16)}Me habría gustado preguntar…`)}</div>
   </section>
   <section class="blk"><h2>${ic("book", 22)}Palabras que vas a oír</h2>${glos.length ? `<div class="glos">${glos.map(g => `<details class="gl"><summary>${esc(g.term)}${ic("down", 16)}</summary><p>${esc(g.definition)}</p></details>`).join("")}</div>` : ""}
    ${agentBtn({ intent: "term", mid: id }, "btn b2 sm", `${ic("plus", 16)}No entendí una palabra`)}</section>
   ${isM ? `<div class="pn">${prev ? `<a href="/momento/${prev.id}" class="pnl">${ic("back", 18)}<span><small>Anterior</small>${esc(prev.title)}</span></a>` : "<span></span>"}${next ? `<a href="/momento/${next.id}" class="pnr"><span><small>Siguiente</small>${esc(next.title)}</span>${ic("arrow", 18)}</a>` : ""}</div>` : ""}
  </div>
  <aside class="mside">
   <div class="card pad sideask"><h3>${ic("chat", 18)}Pregúntale a VIDAS</h3><p>Busca en todo lo que han contado pacientes y profesionales. Si no está, se lo pregunta a ellas.</p>${agentBtn({ mid: id }, "btn b1 full", "Preguntar")}${agentBtn({ intent: "story", mid: id }, "btn bpl full", `${ic("pen", 16)}Contar mi historia`, "margin-top:8px")}</div>
   <a class="card pad sidelink okl" href="/hospitales">${ic("building", 20)}<span><b>Hospitales cerca de ti</b><small>Comunidad de Madrid</small></span>${ic("arrow", 16)}</a>
   ${id === "trabajo" ? `<a class="card pad sidelink" href="/tramites">${ic("file", 20)}<span><b>Trámites</b><small>Baja, discapacidad, prótesis</small></span>${ic("arrow", 16)}</a>` : ""}
   ${id === "meta" ? `<a class="card pad sidelink" href="/ensayos">${ic("flask", 20)}<span><b>Ensayos clínicos</b><small>Registros oficiales</small></span>${ic("arrow", 16)}</a>` : ""}
   ${help()}
  </aside>
 </div></div>`;
}

/* ================= DUDAS ================= */
export async function vDudas(q: string, o: string) {
  const M = Object.fromEntries((await moments()).map(m => [m.id, m]));
  const nq = norm(q);
  const rows: { mid: string | null; q: string; a: string; who: string; prof: string | null }[] = [];
  for (const x of await questionsWithAnswers()) for (const a of x.ans) rows.push({ mid: x.moment_id, q: x.text, a: a.text, who: a.who, prof: a.profession });
  const L = rows.filter(x => (o === "all" || (o === "p" ? x.who !== "pro" : x.who === "pro")) && (!nq || norm(x.q + " " + x.a).includes(nq)));
  const seg = [["all", "Todas"], ["p", "Pacientes"], ["pro", "Profesionales"]].map(([k, l]) => `<a href="/dudas?o=${k}${q ? "&q=" + encodeURIComponent(q) : ""}" class="${o === k ? "on" : ""}">${l}</a>`).join("");
  return `<div class="page"><div class="wrap">${crumbs([["Inicio", "/"], ["Dudas", ""]])}
 <div class="ph1"><h1>Dudas que se repiten</h1><p>Busca antes de preguntar: puede que ya esté respondida.</p></div>
 <form class="tools" method="get" action="/dudas"><label class="srch">${ic("search", 18)}<input type="search" name="q" value="${esc(q)}" placeholder="Buscar: pelo, drenaje, baja…" aria-label="Buscar dudas"></label><input type="hidden" name="o" value="${esc(o)}">
 <div class="seg" role="group" aria-label="Origen">${seg}</div></form>
 ${mineBlock("Tus dudas")}
 <p class="count">${L.length} ${L.length === 1 ? "duda" : "dudas"}</p>
 <div class="dlist">${L.map(x => `<div class="card dcard">${x.mid && M[x.mid] ? `<a class="dm" href="/momento/${x.mid}">${ic(M[x.mid].icon, 15)}${esc(M[x.mid].title)}</a>` : ""}<h3>${esc(x.q)}</h3>${bub(x.a, x.who, x.prof)}</div>`).join("") || `<div class="card pad">No hay ninguna duda con esas palabras. ${agentBtn({ q: q || undefined }, "lnk", "Pregúntala tú")}.</div>`}</div>
 </div></div>`;
}

/* ================= APORTAR ================= */
export function vAportar() {
  return `<div class="page"><div class="wrap">${crumbs([["Inicio", "/"], ["Aportar", ""]])}
 <div class="ph1"><h1>¿Qué quieres aportar?</h1><p>Elige una. Ninguna lleva más de dos minutos.</p></div>
 <div class="hub">
  <a class="card hubc" href="#" data-agent="${attr({ intent: "story" })}">${momIcon({ icon: "pen", color: "#6A2A69" }, 26)}<h3>Mi historia</h3><p>Cuéntaselo a VIDAS: qué viviste y qué te ayudó.</p></a>
  <a class="card hubc" href="/hospitales">${momIcon({ icon: "building", color: "#0E8C76" }, 26)}<h3>Sobre mi hospital</h3><p>Tiempos, trato y servicios. Elige tu hospital en la lista.</p></a>
  <a class="card hubc" href="#" data-agent="${attr({})}">${momIcon({ icon: "chat", color: "#B8336A" }, 26)}<h3>Una duda</h3><p>Si no está respondida, la enviamos a quien debe contestarla.</p></a>
  <a class="card hubc" href="/profesionales">${momIcon({ icon: "shield", color: "#17386B" }, 26)}<h3>Soy profesional</h3><p>Responde dudas con tu número de colegiación.</p></a>
 </div></div></div>`;
}

/* ================= HOSPITALES ================= */
type H = { id: string; name: string; municipality: string; kind: string; grupo: number | null; breast_unit: string | null; breast_url: string | null; breast_unit_only: number; note: string | null; n?: number };
export async function vHospitales(q: string, t: string) {
  const all_ = await all<H>("SELECT h.*,CAST((SELECT COUNT(*) FROM hospital_experiences e WHERE e.hospital_id=h.id AND e.status='approved') AS INTEGER) AS n FROM hospitals h ORDER BY h.kind DESC, h.grupo DESC, h.name");
  const acc = (h: H) => !!h.breast_unit && !h.breast_unit_only;
  const nq = norm(q);
  const L = all_.filter(h => (t === "all" || (t === "mama" ? acc(h) : h.kind === t)) && (!nq || norm(h.name + " " + h.municipality).includes(nq)));
  const n = all_.filter(acc).length;
  return `<div class="page"><div class="wrap">${crumbs([["Inicio", "/"], ["Hospitales", ""]])}
 <div class="ph1"><h1>Hospitales de la Comunidad de Madrid</h1><p>Hospitales generales de la red pública (SERMAS) y algunos privados con unidad de mama.</p></div>
 <div class="realnote">${ic("check", 18)}<span><b>Datos oficiales y verificados.</b> Nombres y grupos: <a class="lnk" href="${SRC_RED}" target="_blank" rel="noopener">red de hospitales del Servicio Madrileño de Salud</a>. Unidades de mama: solo cuando hay una fuente publicada, enlazada en cada ficha. No mostramos valoraciones hasta tener ${MIN_N} historias por hospital.</span></div>
 <form class="tools" method="get" action="/hospitales"><label class="srch">${ic("search", 18)}<input type="search" name="q" value="${esc(q)}" placeholder="Buscar hospital o municipio" aria-label="Buscar hospital"></label><input type="hidden" name="t" value="${esc(t)}">
 <div class="seg" role="group" aria-label="Tipo">${[["all", "Todos"], ["pub", "Públicos"], ["priv", "Privados"], ["mama", `Unidad acreditada (${n})`]].map(([k, l]) => `<a href="/hospitales?t=${k}${q ? "&q=" + encodeURIComponent(q) : ""}" class="${t === k ? "on" : ""}">${l}</a>`).join("")}</div></form>
 <p class="count">${L.length} hospitales</p>
 <div class="hlist">${L.map(h => `<a class="card hc" href="/hospital/${h.id}"><span class="hic ${h.kind}">${ic("building", 22)}</span><span class="hb"><h3>${esc(h.name)}</h3><span class="hm">${ic("pin", 14)}${esc(h.municipality)} · ${h.kind === "pub" ? "Pública" : "Privada"}${h.grupo ? ` · Grupo ${h.grupo}` : ""}</span>${h.breast_unit ? `<span class="mb ${h.breast_unit_only ? "u" : "v"}">${ic(h.breast_unit_only ? "info" : "shield", 13)}${h.breast_unit_only ? "Unidad de mama" : "Unidad de mama acreditada"}</span>` : ""}</span><span class="hn">${h.n ? `<b>${h.n}</b> aportación${h.n > 1 ? "es" : ""}` : "Sin historias aún"}</span></a>`).join("") || `<div class="card pad">Ningún hospital coincide.</div>`}</div>
 </div></div>`;
}
export async function vHospital(id: string) {
  const h = await one<H>("SELECT * FROM hospitals WHERE id=?", [id]); if (!h) return null;
  const E = (await all<{ answers: string }>("SELECT answers FROM hospital_experiences WHERE hospital_id=? AND status='approved'", [id])).map(e => JSON.parse(e.answers || "{}"));
  const QS: [string, string, string[]][] = [["t", "Tiempo hasta la primera consulta", ["Menos de 2 semanas", "2 a 4 semanas", "Más de 4 semanas"]], ["tr", "Trato", ["Muy bueno", "Correcto", "Mejorable"]], ["eg", "Enfermera gestora de casos", ["Sí", "No", "No lo sé"]]];
  const res = E.length >= MIN_N ? `<div class="xp"><p class="xn">${ic("users", 15)}<b>${E.length} experiencias</b></p>${QS.map(([k, l, o]) => barsHTML({ key: k, text: l, options: o, allow_free: 0 }, E)).join("")}</div>`
    : empty("Aún no hay suficientes historias", `Cuando ${MIN_N} pacientes hayan aportado sobre este hospital verás aquí:`, `<ul class="met">${MET.map(x => `<li>${ic("clock", 14)}${x}</li>`).join("")}</ul>` + prog(E.length));
  return `<div class="page"><div class="wrap">${crumbs([["Inicio", "/"], ["Hospitales", "/hospitales"], [h.name, ""]])}
 <div class="hhead card pad"><span class="hic big ${h.kind}">${ic("building", 30)}</span><div><h1>${esc(h.name)}</h1><p class="hm">${ic("pin", 16)}${esc(h.municipality)} · ${h.kind === "pub" ? "Red pública · Servicio Madrileño de Salud" : "Sanidad privada"}</p></div></div>
 <div class="mgrid"><div class="mmain">
  <section class="blk okb"><h2>${ic("shield", 22)}Datos oficiales</h2><p class="note">${ic("check", 14)}Verificados con la fuente que se enlaza en cada dato.</p>
   <div class="facts">
    ${h.kind === "pub" ? `<div class="fact"><small>Red</small><b>Servicio Madrileño de Salud</b><a class="src" href="${SRC_RED}" target="_blank" rel="noopener">Fuente${ic("ext", 12)}</a></div><div class="fact"><small>Tipo de hospital</small><b>${GRUPO[h.grupo || 0] || "—"}</b><a class="src" href="${SRC_RED}" target="_blank" rel="noopener">Fuente${ic("ext", 12)}</a></div>` : `<div class="fact"><small>Titularidad</small><b>Privada</b></div>`}
    <div class="fact"><small>Unidad de mama</small>${h.breast_unit ? `<b>${esc(h.breast_unit)}</b>${h.breast_url ? `<a class="src" href="${esc(h.breast_url)}" target="_blank" rel="noopener">Fuente${ic("ext", 12)}</a>` : ""}` : `<b class="muted">Sin dato verificado todavía</b><span class="src2">No significa que no exista.</span>`}</div>
   </div>
   ${h.note ? `<p class="note">${ic("info", 14)}${esc(h.note)}</p>` : ""}
  </section>
  <section class="blk"><h2>${ic("users", 22)}Lo que cuentan las pacientes</h2>${res}</section>
 </div>
 <aside class="mside">
  <div class="card pad hform"><h3>${ic("pen", 18)}¿Te atendieron aquí?</h3><p>Cuéntaselo a VIDAS con tus palabras: cuánto tardaron en verte, el trato, si tuviste enfermera gestora de casos…</p>${agentBtn({ intent: "hosp", h: id }, "btn bok full", `${ic("chat", 16)}Contar mi experiencia`)}</div>
  ${help()}
 </aside></div>
 </div></div>`;
}

/* ================= TRÁMITES Y ENSAYOS ================= */
export const TRAMITES: [string, string, string, string][] = [["brief", "Baja médica (incapacidad temporal)", "Dura hasta 365 días y puede prorrogarse hasta 180 más, 545 en total. Al acercarse el año, el INSS valora tu caso.", "Dato orientativo. Confírmalo con tu mutua o con el INSS."],
  ["users", "Valoración del INSS («tribunal médico»)", "El equipo de valoración del INSS estudia si puedes volver a trabajar o si corresponde una incapacidad permanente. Lleva informes recientes.", "Trabajo social de tu hospital o de una asociación te puede preparar para la cita."],
  ["shield", "Grado de discapacidad", "Reconocimiento oficial que puede dar acceso a ayudas, beneficios fiscales y adaptaciones. Se solicita en la Comunidad de Madrid.", "Pregunta a trabajo social cuándo conviene pedirlo."],
  ["heart", "Prótesis externa y sujetador", "Las prótesis externas de mama forman parte de la prestación ortoprotésica pública. Cómo se piden y qué cubre depende del hospital y del tipo.", "Pregunta en tu unidad de mama antes de comprar nada."]];
export const ENSAYOS: [string, string, string][] = [["Registro Español de Estudios Clínicos (REec)", "Registro público de la Agencia Española de Medicamentos (AEMPS) con los ensayos autorizados en España.", "https://reec.aemps.es/"],
  ["ClinicalTrials.gov", "Registro internacional de la Biblioteca Nacional de Medicina de EE. UU. Permite filtrar por país y ciudad.", "https://clinicaltrials.gov/"],
  ["Registro europeo (CTIS)", "Portal de la Agencia Europea del Medicamento con los ensayos de la Unión Europea.", "https://euclinicaltrials.eu/"]];
export const ENSAYO_ASK = ["¿Hay algún ensayo para mi tipo de tumor y mi momento?", "¿Qué se está probando y qué alternativa tengo si no entro?", "¿Qué pruebas y visitas extra supone?", "¿Puedo salir del ensayo cuando quiera?"];
export function vTramites() {
  return `<div class="page"><div class="wrap">${crumbs([["Inicio", "/"], ["Trámites", ""]])}
 <div class="ph1"><h1>Trámites</h1><p>Lo básico para orientarte. Las dudas concretas las responde trabajo social.</p></div>
 <div class="notice">${ic("info", 20)}<span>Información orientativa y general, pendiente de revisión por trabajo social. No sustituye el asesoramiento de tu mutua, del INSS ni de la Comunidad de Madrid.</span></div>
 <div class="tgrid">${TRAMITES.map(t => `<div class="card pad tr"><span class="tic">${ic(t[0], 22)}</span><h3>${t[1]}</h3><p>${t[2]}</p><p class="small">${t[3]}</p></div>`).join("")}</div>
 <a class="card pad sidelink wide" href="/ensayos">${ic("flask", 22)}<span><b>Ensayos clínicos</b><small>Dónde buscarlos en los registros oficiales</small></span>${ic("arrow", 18)}</a>
 ${agentBtn({ mid: "trabajo" }, "btn b1", `${ic("chat", 18)}Preguntar a trabajo social`, "margin-top:20px")}
 </div></div>`;
}
export function vEnsayos() {
  return `<div class="page"><div class="wrap">${crumbs([["Inicio", "/"], ["Ensayos clínicos", ""]])}
 <div class="ph1"><h1>Ensayos clínicos</h1><p>Si te interesa participar en uno, pregunta siempre a tu oncóloga: ella sabe si encajas.</p></div>
 <div class="notice">${ic("info", 20)}<span>Más adelante esta página mostrará los ensayos de cáncer de mama abiertos en la Comunidad de Madrid, leídos directamente de estos registros. De momento enlazamos a ellos.</span></div>
 <div class="tgrid">${ENSAYOS.map(r => `<a class="card pad tr" href="${r[2]}" target="_blank" rel="noopener"><span class="tic ok">${ic("flask", 22)}</span><h3>${r[0]}${ic("ext", 14)}</h3><p>${r[1]}</p></a>`).join("")}</div>
 <section class="blk"><h2>${ic("doc", 22)}Qué preguntar sobre un ensayo</h2><ol class="askl">${ENSAYO_ASK.map(x => `<li>${x}</li>`).join("")}</ol></section>
 </div></div>`;
}

/* ================= PROFESIONALES ================= */
export async function vPro(ok: boolean, err: boolean) {
  const M = Object.fromEntries((await moments()).map(m => [m.id, m]));
  const Q = (await questionsWithAnswers()).filter(q => !(q.ans.length && q.seed));
  const card = (q: QA) => { const ar = amb(q.text); return `<div class="card pad pq"><span class="dm">${q.moment_id && M[q.moment_id] ? ic(M[q.moment_id].icon, 15) + esc(M[q.moment_id].title) : "Sin momento"}</span><p>${esc(q.text)}</p><p class="small">${ar ? `${ic("shield", 13)} Ámbito detectado: <b>${esc(ar)}</b>` : "Sin ámbito claro: la revisa el equipo"}</p>${q.ans.map(a => bub(a.text, a.who, a.profession)).join("")}${agentBtn({ intent: "proanswer", qid: q.id, qtext: q.text }, "btn b3 sm", "Responder como profesional")}</div>`; };
  const form = ok ? `<div class="card pad done"><div class="dic">${ic("check", 28)}</div><h3>Solicitud recibida</h3><p>Revisaremos tu colegiación antes de activar tu cuenta. Responde con el mismo correo.</p></div>`
    : `<form class="card pad hform" method="post" action="/api/pro"><h3>${ic("shield", 18)}Quiero responder dudas</h3>
   <label class="lab2" for="pp">Profesión</label><select id="pp" name="profession" required><option value="">Elige</option>${ROLES.map(r => `<option>${r}</option>`).join("")}</select>
   <label class="lab2" for="pc">Número de colegiación</label><input id="pc" name="license" required inputmode="numeric" placeholder="Ej.: 282812345">
   <label class="lab2" for="pe">Correo profesional</label><input id="pe" name="email" type="email" required placeholder="nombre@hospital.es">
   <label class="consent"><input type="checkbox" name="consent" required><span>Acepto que se guarden estos datos para verificar mi colegiación. <a href="/privacidad">Privacidad</a></span></label>
   ${err ? `<div class="err">Revisa los datos: faltan campos o el correo no es válido.</div>` : ""}<button class="btn b3 full" type="submit">Enviar solicitud</button></form>`;
  return `<div class="page"><div class="wrap">${crumbs([["Inicio", "/"], ["Profesionales", ""]])}
 <div class="proband" style="margin-bottom:28px"><div><span class="kick">${ic("shield", 16)}Para profesionales</span><h2>Responde donde la consulta no llega</h2><p>Oncología, enfermería, psicooncología, trabajo social y fisioterapia. Tus respuestas aparecen en azul, con tu profesión, y quedan para todas.</p></div>
 <div class="side"><h3>Cómo funciona</h3><p>1. Te registras con tu número de colegiación.<br>2. Verificamos tu colegiación.<br>3. Te llegan solo las dudas de tu ámbito.</p></div></div>
 <div class="mgrid"><div class="mmain">
  <section class="blk"><h2>${ic("chat", 22)}Dudas esperando a un profesional</h2>
   ${Q.map(card).join("") || `<p class="note">No hay dudas pendientes ahora mismo.</p>`}
  </section></div>
  <aside class="mside">${form}</aside></div>
 </div></div>`;
}

/* ================= GLOSARIO ================= */
export async function vGlosario() {
  const T = await all<{ term: string; definition: string }>("SELECT term,definition FROM terms WHERE status='approved'");
  T.sort((a, b) => a.term.localeCompare(b.term, "es"));
  return `<div class="page"><div class="wrap">${crumbs([["Inicio", "/"], ["Glosario", ""]])}<div class="ph1"><h1>Glosario</h1><p>Las palabras que vas a oír, explicadas sin tecnicismos.</p></div><p class="note">${ic("info", 14)}Definiciones generales, pendientes de revisión por profesionales.</p><div class="gfull">${T.map(g => `<div class="card pad"><h3>${esc(g.term)}</h3><p>${esc(g.definition)}</p></div>`).join("")}</div></div></div>`;
}

/* ================= SOBRE VIDAS ================= */
export async function vInfo() {
  const nh = Number((await one<{ n: number }>("SELECT CAST(COUNT(*) AS INTEGER) AS n FROM hospitals"))?.n || 0);
  return `<div class="page narrow"><div class="wrap">${crumbs([["Inicio", "/"], ["Sobre VIDAS", ""]])}<div class="ph1"><h1>Sobre VIDAS</h1></div>
 <div class="card pad prose"><h3 class="okh">${ic("shield", 18)}De dónde sale la información</h3><ul><li>Los ${nh} hospitales, su red y su grupo de complejidad, según la Comunidad de Madrid.</li><li>Las unidades de mama acreditadas, cada una con su fuente enlazada.</li><li>Los teléfonos de ayuda: 900 100 036 (Asociación Española Contra el Cáncer), 024 y 112.</li><li>Los registros oficiales de ensayos clínicos.</li><li>Lo que se habla en foros públicos y estudios, siempre con su fuente.</li><li>Lo que cuentan pacientes y profesionales en VIDAS, revisado antes de publicarse.</li></ul>
 <h3>Cómo funciona</h3><ul><li>Pregúntale a VIDAS busca en todo lo anterior y te dice de dónde sale cada cosa. No da consejo médico.</li><li>Si no hay respuesta, la duda va a pacientes que lo han vivido y, si toca, a un profesional verificado.</li><li>Todo lo que se aporta se revisa antes de publicarse.</li></ul>
 <h3>Quién está detrás</h3><p>VIDAS es un servicio de ACCYSI, S.L. (NIF B87300489), Paseo de la Ermita del Santo, 40, 28011 Madrid. <a class="lnk" href="/privacidad">Privacidad</a></p></div></div></div>`;
}
