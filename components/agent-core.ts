/* Pregúntale a VIDAS (cliente). Navegación: la web. Preguntar y aportar: este agente.
   El servidor busca en la base de VIDAS y, si hay clave de IA, el modelo redacta con lo encontrado. */
import { IC } from "@/lib/icons";
type Msg = { who: "u" | "a"; text?: string; html?: string; plain?: string; typing?: boolean };
type Field = { k: string; q: string; o?: string[] };
type Flow = { type: string; id?: string; title?: string; fields?: Field[]; vals: Record<string, string>; free: Record<string, string>; raw?: string; turns: number; ai?: boolean; onText?: (t: string) => void; txt?: string; pub?: () => void; narrative?: string };
const ic = (n: string, s = 18) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ""}</svg>`;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CRISIS = /(suicid|quitarme la vida|no quiero vivir|hacerme dano|acabar con todo|matarme|morirme ya|no quiero seguir)/;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const post = async (u: string, b: unknown) => { const r = await fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }); return r.json(); };

const A = { msgs: [] as Msg[], busy: false, flow: null as Flow | null, ctx: "", await: null as null | ((v: string) => void), pend: null as null | { q: string; mid: string }, user: { email: "", ok: false }, consentThen: null as null | (() => void), tmpMail: "", nudged: false };
try { const u = JSON.parse(localStorage.getItem("vidas-user") || "null"); if (u && u.ok) A.user = u; } catch { /* sin almacenamiento */ }
const saveUser = () => { try { localStorage.setItem("vidas-user", JSON.stringify(A.user)); } catch { /* */ } };

function el<T extends HTMLElement>(id: string) { return document.getElementById(id) as T | null; }
export function initAgent() {
  if (el("agent")) return;
  const p = document.createElement("aside"); p.id = "agent"; p.setAttribute("aria-label", "Pregúntale a VIDAS"); p.hidden = true;
  const logo = document.querySelector(".logo svg")?.outerHTML.replace(/class="flor"/, 'class="agball"').replace(/(vball|vblur|vhl|vsh)/g, "$1p") || "";
  p.innerHTML = `<div class="aghead">${logo}<div class="agt"><b>Pregúntale a VIDAS</b><small id="agsub"></small></div><button class="agib" data-ag="new" aria-label="Nueva conversación">${ic("plus")}</button><button class="agib" data-ag="close" aria-label="Cerrar">${ic("x", 20)}</button></div>
  <div class="agscroll" id="agscroll"><div id="aglog" aria-live="polite"></div></div>
  <form class="agcomp" id="agform"><textarea id="agq" rows="1" placeholder="Escribe aquí…" aria-label="Escribe a VIDAS"></textarea><button class="agsend" type="submit" aria-label="Enviar">${ic("send")}</button></form>
  <p class="agfoot">No es consejo médico. Cada respuesta dice de dónde sale.</p>`;
  document.body.appendChild(p);
  const q = el<HTMLTextAreaElement>("agq")!;
  q.addEventListener("input", () => { q.style.height = "auto"; q.style.height = Math.min(120, q.scrollHeight) + "px"; });
  q.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); el<HTMLFormElement>("agform")!.requestSubmit(); } });
  el<HTMLFormElement>("agform")!.addEventListener("submit", e => { e.preventDefault(); const v = q.value.trim(); if (!v) return; q.value = ""; q.style.height = "auto"; userSays(v); });
  const fab = document.createElement("button"); fab.className = "agfab"; fab.dataset.ag = "open"; fab.innerHTML = `${ic("spark")}<span>Pregúntale a VIDAS</span>`; document.body.appendChild(fab);
  document.addEventListener("click", onClick);
  window.addEventListener("vidas:agent", (e: Event) => openAgent((e as CustomEvent).detail || {}));
}
const ctxFromPath = () => (location.pathname.match(/^\/momento\/([a-z]+)/) || [])[1] || "";
export function openAgent(o: { intent?: string; mid?: string; q?: string; qid?: number; qtext?: string; h?: string } = {}) {
  const p = el("agent")!; p.hidden = false; document.body.classList.add("agopen");
  A.ctx = o.mid || ctxFromPath();
  if (o.intent === "story") startStory(o.mid || A.ctx);
  else if (o.intent === "answer" || o.intent === "proanswer") startAnswer(o.qid!, o.qtext || "", o.intent === "proanswer");
  else if (o.intent === "hosp") startHosp(o.h!);
  else if (o.intent === "consult" || o.intent === "term") startSmall(o.intent, o.mid || A.ctx);
  else if (o.q) userSays(o.q);
  else if (!A.msgs.length) say(welcome());
  render();
  setTimeout(() => { if (matchMedia("(min-width:700px)").matches) el<HTMLTextAreaElement>("agq")?.focus(); }, 50);
}
const closeAgent = () => { const p = el("agent"); if (p) p.hidden = true; document.body.classList.remove("agopen"); };
const welcome = () => `<p>Hola. Pregúntame lo que te preocupe. Busco en lo que han contado otras pacientes, en las respuestas de profesionales y en fuentes oficiales, y te digo de dónde sale cada cosa.</p><p>Si no lo encuentro, se lo pregunto a quienes lo han vivido.</p><div class="agchips"><button class="agchip pl" data-ag="story" data-v="${esc(A.ctx)}">${ic("pen", 14)}Contar mi historia</button></div>`;
const say = (html: string, plain?: string) => { A.msgs.push({ who: "a", html, plain }); render(); };
const me = (t: string) => { A.msgs.push({ who: "u", text: t }); render(); };
const typing = (on: boolean) => { A.msgs = A.msgs.filter(m => !m.typing); if (on) A.msgs.push({ who: "a", typing: true }); render(); };
function render() {
  const L = el("aglog"); if (!L) return;
  L.innerHTML = A.msgs.map(m => m.who === "u" ? `<div class="agm u"><div class="agb">${esc(m.text)}</div></div>` : m.typing ? `<div class="agm a"><div class="agb typing"><i></i><i></i><i></i></div></div>` : `<div class="agm a"><div class="agb">${m.html}</div></div>`).join("");
  const sc = el("agscroll"), last = L.lastElementChild as HTMLElement | null;
  if (sc && last) sc.scrollTop = last.offsetHeight > sc.clientHeight * 0.75 && !last.classList.contains("u") ? last.offsetTop - 8 : sc.scrollHeight;
  const s = el("agsub"); if (s) s.textContent = A.flow ? ({ story: "Contando tu historia", answer: "Respondiendo una duda", hosp: "Tu experiencia en un hospital", send: "Enviando tu duda", consult: "Proponer una pregunta", term: "Una palabra que no entendiste" } as Record<string, string>)[A.flow.type] || "" : "Busca en todo lo que han contado pacientes y profesionales";
}
async function userSays(v: string) {
  if (A.busy) return; me(v);
  if (CRISIS.test(norm(v))) { say(crisisHTML()); return; }
  if (A.await) { const w = A.await; A.await = null; return w(v); }
  if (A.flow?.onText) return A.flow.onText(v);
  return answer();
}
const crisisHTML = () => `<p><b>Gracias por contármelo.</b> Lo que sientes importa.</p><p>Si piensas en hacerte daño, llama ahora al <b>024</b>: gratuito, confidencial, 24 horas. Si hay peligro inmediato, al <b>112</b>.</p><p>También puedes hablar con la Asociación Española Contra el Cáncer: <b>900 100 036</b>, 24 horas.</p><p class="agsm">Este mensaje no se guarda ni se publica.</p>`;

/* ---------- preguntar ---------- */
type Cite = { kind: string; tag: string; label: string; href: string; text: string };
const safeHref = (h: string) => (/^https:\/\//.test(h) || /^\/[a-z0-9/_-]*$/i.test(h) ? h : "/");
const link = (c: Cite) => { const ext = /^https:/.test(c.href); return `<a class="agref k-${esc(c.kind)}" href="${esc(safeHref(c.href))}"${ext ? ' target="_blank" rel="noopener"' : ""}><b>${esc(c.tag)}</b>${esc(c.label)}${ext ? ic("ext", 12) : ""}</a>`; };
const card = (c: Cite) => `<div class="agcard k-${esc(c.kind)}"><p>${esc(c.text)}</p>${link(c)}</div>`;
async function answer() {
  const q = [...A.msgs].reverse().find(m => m.who === "u")!.text!;
  A.busy = true; typing(true);
  let r: { crisis?: boolean; noInfo?: boolean; text?: string; mode?: string; docs?: Cite[]; answer?: string; cites?: Cite[]; weak?: boolean; mid?: string; note?: string };
  try { r = await post("/api/agent/ask", { messages: A.msgs.filter(m => !m.typing).map(m => ({ who: m.who, text: m.who === "u" ? m.text : m.plain || "" })), ctx: A.ctx }); }
  catch { A.busy = false; typing(false); say(`<p>No he podido conectar. Inténtalo de nuevo en un momento.</p>`); return; }
  A.busy = false; typing(false);
  A.pend = { q, mid: r.mid || "" };
  if (r.crisis) return say(crisisHTML());
  if (r.noInfo) return say(`<p>${esc(r.text || "Todavía no hay nada en VIDAS sobre esto.")}</p><p>¿Quieres que se la pregunte a pacientes que lo han vivido? Te aviso por correo cuando haya respuesta.</p><div class="agacts"><button class="agchip rose" data-ag="send">${ic("mail", 14)}Sí, preguntarlo</button><button class="agchip" data-ag="nosend">No, gracias</button></div>`);
  if (r.mode === "local") return say(`<p>${esc(r.note || "")} Esto es lo que hay en VIDAS sobre tu pregunta:</p>${(r.docs || []).map(card).join("")}${after(r.mid || "", false)}`, (r.docs || []).map(d => d.text).join(" "));
  say(`<p>${esc(r.answer)}</p>${r.weak ? `<p class="agwarn">${ic("info", 14)}No hay una respuesta directa.</p>` : ""}<div class="agsrc"><span>De dónde sale</span>${(r.cites || []).map(link).join("")}</div>${after(r.mid || "", !r.weak)}`, r.answer);
}
function after(mid: string, useful: boolean) {
  const nudge = useful && mid && !A.nudged; if (nudge) A.nudged = true;
  return `<div class="agacts"><button class="aglink" data-ag="send">${useful ? "No me sirve: preguntar a la comunidad" : "Preguntárselo a la comunidad"}</button>${nudge ? `<button class="aglink pl" data-ag="story" data-v="${esc(mid)}">Si ya has pasado por esto, ¿nos cuentas cómo fue?</button>` : ""}</div>`;
}

/* ---------- correo y consentimiento, en la conversación ---------- */
function needEmail(why: string, then: () => void) {
  if (A.user.ok) return then();
  say(`<p>${esc(why)} ¿A qué correo te escribo?</p>`);
  const ask = (v: string) => {
    const em = v.trim(); if (!MAIL.test(em)) { say(`<p>Ese correo parece incompleto. ¿Me lo repites?</p>`); A.await = ask; return; }
    A.tmpMail = em; A.consentThen = then;
    say(`<p>Guardaré <b>${esc(em)}</b> solo para avisarte y para que puedas pedir que se borre lo tuyo. Lo que se publique sale sin tu nombre, después de revisarlo.</p><div class="agacts"><button class="agchip pl" data-ag="consent">Acepto</button><button class="agchip" data-ag="noconsent">Mejor no</button></div><p class="agsm"><a href="/privacidad" target="_blank">Política de privacidad</a></p>`);
  };
  A.await = ask;
}
async function submit(type: string, data: unknown) {
  try { const r = await post("/api/submit", { type, email: A.user.email, consent: true, data }); if (r.error) { say(`<p>${esc(r.error)}</p>`); return null; } return r; }
  catch { say(`<p>No he podido guardarlo. Inténtalo de nuevo.</p>`); return null; }
}
function sendPending() {
  const P = A.pend; if (!P) return; A.flow = { type: "send", vals: {}, free: {}, turns: 0 }; render();
  needEmail("Para avisarte cuando te respondan,", async () => {
    const r = await submit("question", { text: P.q, mid: P.mid }); A.flow = null; render(); if (!r) return;
    try { const ids = JSON.parse(localStorage.getItem("vidas-mine") || "[]"); ids.push(r.id); localStorage.setItem("vidas-mine", JSON.stringify(ids.slice(-50))); } catch { /* sin almacenamiento */ }
    say(r.urgent ? crisisHTML() : `<p><b>Enviada.</b> Primero la revisamos y luego la verán pacientes que han pasado por lo mismo y, si toca, un profesional. Te escribiré cuando tenga respuesta.</p>`);
  });
}

/* ---------- captura conversacional ---------- */
async function startCapture(type: "story" | "hosp", id: string, intro: string, hint: string) {
  const r = await fetch(`/api/agent/fields?type=${type}&id=${encodeURIComponent(id)}`).then(x => x.json()).catch(() => null);
  if (!r || r.error) { say(`<p>No he podido empezar. Inténtalo de nuevo.</p>`); return; }
  A.flow = { type, id, title: r.title, fields: r.fields, vals: {}, free: {}, turns: 0, ai: r.ai, raw: "", onText: t => captureText(t) };
  say(`<p>${intro.replace("{t}", esc(r.title))}</p><p class="agsm">${esc(hint)}</p>${r.ai ? "" : chips(nextField())}`);
}
const nextField = () => A.flow!.fields!.find(f => A.flow!.vals[f.k] === undefined);
const chips = (f?: Field) => !f ? "" : `<p><b>${esc(f.q)}</b></p><div class="agchips">${(f.o || []).map(o => `<button class="agchip" data-ag="opt" data-k="${esc(f.k)}" data-v="${esc(o)}">${esc(o)}</button>`).join("")}<button class="agchip ghost" data-ag="opt" data-k="${esc(f.k)}" data-v="">${f.o ? "Prefiero no decirlo" : "Saltar"}</button></div>`;
async function captureText(t: string) {
  const F = A.flow!; F.turns++; F.raw = (F.raw ? F.raw + "\n" : "") + t; F.narrative = F.raw;
  if (!F.ai) { const f = nextField(); if (f) { if (f.o && !f.o.includes(t)) { F.vals[f.k] = ""; F.free[f.k] = t.slice(0, 200); } else F.vals[f.k] = t; } return next(); }
  const missing = F.fields!.filter(f => F.vals[f.k] === undefined).map(f => f.k);
  A.busy = true; typing(true);
  const r = await post("/api/agent/extract", { type: F.type, id: F.id, raw: F.raw, last: t, missing }).catch(() => ({ mode: "local" }));
  A.busy = false; typing(false);
  if (r.mode === "local") { F.ai = false; return next(); }
  Object.assign(F.vals, r.vals || {}); Object.assign(F.free, r.free || {});
  next(r.next);
}
function next(q?: string | null) {
  const F = A.flow!, f = nextField();
  if (!f || F.turns >= 5) return summary();
  if (F.ai && q && F.turns < 4) say(`<p>${esc(q)}</p>${f.o ? `<div class="agchips">${f.o.map(o => `<button class="agchip" data-ag="opt" data-k="${esc(f.k)}" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>` : ""}<div class="agacts"><button class="aglink" data-ag="opt" data-k="${esc(f.k)}" data-v="">Prefiero no decirlo</button><button class="aglink" data-ag="finish">Ya está, revisar</button></div>`, q);
  else say(chips(f));
}
function pick(k: string, v: string) { const F = A.flow; if (!F || !F.fields) return; me(v || "Prefiero no decirlo"); F.vals[k] = v; next(); }
function summary() {
  const F = A.flow!; F.fields!.forEach(f => { if (F.vals[f.k] === undefined) F.vals[f.k] = ""; });
  F.onText = t => fix(t);
  const val = (f: Field) => F.vals[f.k] || F.free[f.k] || "";
  say(`<p>Esto es lo que he entendido. ¿Está bien?</p><div class="agsum">${F.fields!.map(f => `<div><span>${esc(f.q)}</span><b>${val(f) ? esc(val(f)) : "<i>Sin respuesta</i>"}</b></div>`).join("")}</div><div class="agacts"><button class="agchip pl" data-ag="save">${ic("check", 14)}Sí, guardar</button><button class="agchip" data-ag="discard">Descartar</button></div><p class="agsm">${F.ai ? "Si algo no está bien, escríbemelo y lo corrijo." : "Si algo no está bien, descártalo y empieza otra vez."}</p>`);
}
async function fix(t: string) {
  const F = A.flow!; if (!F.ai) return summary();
  A.busy = true; typing(true);
  const r = await post("/api/agent/fix", { type: F.type, id: F.id, vals: F.vals, text: t }).catch(() => ({}));
  A.busy = false; typing(false);
  Object.assign(F.vals, r.vals || {}); Object.assign(F.free, r.free || {}); summary();
}
function save() {
  const F = A.flow!;
  needEmail(F.type === "story" ? "Para que puedas pedir que se edite o se borre tu historia," : "Para poder editar lo que cuentas,", async () => {
    const r = F.type === "story" ? await submit("story", { mid: F.id, vals: F.vals, free: F.free, narrative: F.narrative }) : await submit("hospital", { hospitalId: F.id, vals: F.vals, free: F.free });
    A.flow = null; render(); if (!r) return;
    say(`<p><b>Gracias.</b> ${F.type === "story" ? `Tu historia se revisa y, cuando se publique, contará en «Qué esperar» y «Lo que a otras les ayudó» de ${esc(F.title)}.` : `Tu experiencia se revisa y luego se suma a ${esc(F.title)}.`}</p>`);
  });
}
function startStory(mid: string) {
  if (!mid) { A.flow = null; say(`<p><b>Gracias por querer contarlo.</b> ¿De qué momento quieres hablar?</p><div class="agchips" id="agmoms">Cargando…</div>`); loadMoments(); return; }
  startCapture("story", mid, "<b>Cuéntame cómo fue «{t}»</b>, con tus palabras: los tiempos, lo que más te costó, qué te ayudó…", "Es anónimo y se revisa antes de publicarse. Puedes escribir lo que quieras.");
}
async function loadMoments() {
  const r = await fetch("/api/moments").then(x => x.json()).catch(() => []);
  const html = (r as { id: string; title: string }[]).map(m => `<button class="agchip" data-ag="smom" data-v="${esc(m.id)}" data-t="${esc(m.title)}">${esc(m.title)}</button>`).join("");
  const last = A.msgs[A.msgs.length - 1]; if (last?.html) last.html = last.html.replace(/<div class="agchips" id="agmoms">Cargando…<\/div>/, `<div class="agchips">${html}</div>`); render();
}
const startHosp = (id: string) => startCapture("hosp", id, "<b>¿Cómo fue tu experiencia en {t}?</b> Cuéntamelo como quieras: cuánto tardaron en verte, el trato, si tuviste enfermera gestora de casos…", "Es anónimo y se revisa antes de publicarse.");
function startAnswer(qid: number, qtext: string, pro: boolean) {
  A.flow = { type: "answer", vals: {}, free: {}, turns: 0 };
  const preview = () => say(`<p>Así se publicará${pro ? " como profesional" : ", sin tu nombre"}, después de revisarla:</p><div class="agquote ${pro ? "pro" : ""}">${esc(A.flow!.txt)}</div><div class="agacts"><button class="agchip ${pro ? "pro" : "pl"}" data-ag="pubans">Enviar</button><button class="agchip" data-ag="discard">Descartar</button></div><p class="agsm">Si quieres cambiarla, escríbela de nuevo.</p>`);
  A.flow.onText = t => { A.flow!.txt = t; preview(); };
  A.flow.pub = () => needEmail(pro ? "Para comprobar que eres el profesional registrado," : "Para avisarte si te contestan,", async () => { const r = await submit("answer", { questionId: qid, text: A.flow!.txt, who: pro ? "pro" : "paciente" }); A.flow = null; render(); if (r) say(`<p><b>Enviada.</b> Se revisa y se publica. Avisaremos a quien preguntó. Gracias.</p>`); });
  say(`<p>La duda es:</p><div class="agquote">${esc(qtext)}</div><p>${pro ? "Escribe tu respuesta como profesional." : "Cuéntame cómo lo viviste tú, con tus palabras, como se lo contarías a una amiga."}</p>`); render();
}
function startSmall(kind: string, mid: string) {
  A.flow = { type: kind, vals: {}, free: {}, turns: 0 };
  A.flow.onText = t => needEmail("Para poder avisarte cuando se revise,", async () => { const r = await submit(kind, { mid, text: t }); A.flow = null; render(); if (r) say(`<p><b>Gracias.</b> ${kind === "term" ? "Un profesional escribirá o revisará la definición antes de publicarla." : "Se revisa antes de añadirla a la lista."}</p>`); });
  say(kind === "term" ? `<p>¿Qué palabra no entendiste? Escríbela tal como te la dijeron.</p>` : `<p>¿Qué te habría gustado preguntar en consulta, o qué pregunta recomiendas hacer?</p>`); render();
}

/* ---------- clics ---------- */
function onClick(e: MouseEvent) {
  const t = e.target as HTMLElement;
  const open = t.closest<HTMLElement>("[data-agent]");
  if (open) { e.preventDefault(); let o = {}; try { o = JSON.parse(open.dataset.agent || "{}"); } catch { /* */ } openAgent(o); return; }
  const lk = t.closest<HTMLAnchorElement>("#agent a[href^='/']"); if (lk && !matchMedia("(min-width:1001px)").matches) closeAgent();
  const b = t.closest<HTMLElement>("[data-ag]"); if (!b) return; e.preventDefault();
  const a = b.dataset.ag, v = b.dataset.v || "";
  if (a === "open") openAgent(); else if (a === "close") closeAgent();
  else if (a === "new") { A.msgs = []; A.flow = null; A.await = null; A.nudged = false; say(welcome()); }
  else if (a === "story") { A.await = null; startStory(v); }
  else if (a === "smom") { me(b.dataset.t || v); startStory(v); }
  else if (a === "opt") pick(b.dataset.k || "", v);
  else if (a === "finish") summary();
  else if (a === "save") { me("Sí, guardar"); save(); }
  else if (a === "discard") { me("Descartar"); A.flow = null; A.await = null; say(`<p>De acuerdo, no guardo nada.</p>`); }
  else if (a === "send") { me("Preguntarlo a la comunidad"); sendPending(); }
  else if (a === "nosend") { me("No, gracias"); say(`<p>Vale. Si quieres, pregúntamelo de otra forma.</p>`); }
  else if (a === "consent") { me("Acepto"); A.user = { email: A.tmpMail, ok: true }; saveUser(); const f = A.consentThen; A.consentThen = null; f?.(); }
  else if (a === "noconsent") { me("Mejor no"); A.flow = null; A.consentThen = null; render(); say(`<p>Sin problema. Sin correo no puedo guardarlo, así que no guardo nada.</p>`); }
  else if (a === "pubans") A.flow?.pub?.();
}
