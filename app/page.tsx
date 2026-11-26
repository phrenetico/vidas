import { getMoments, MIN_N } from "@/lib/data";
import { all } from "@/lib/db";
import { Ic } from "@/lib/icons";
import AskBox from "@/components/AskBox";
import { Agent } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Home() {
  const M = await getMoments();
  const mom = M.filter(m => m.kind === "momento"), tem = M.filter(m => m.kind === "tema");
  const nh = (await all<{ n: number }>("SELECT CAST(COUNT(*) AS INTEGER) AS n FROM hospitals"))[0].n;
  const recent = await all<{ q: string; mid: string | null; a: string; who: string }>(`SELECT q.text q,q.moment_id mid,a.text a,a.who FROM answers a JOIN questions q ON q.id=a.question_id WHERE a.status='approved' AND q.status='published' ORDER BY a.id DESC LIMIT 3`);
  const T = Object.fromEntries(M.map(m => [m.id, m]));
  const step = (m: typeof M[0]) => <a key={m.id} className="step" href={`/momento/${m.id}`}><span className="n" style={{ ["--c" as string]: m.color }}><Ic n={m.icon} s={28} /></span><span><h3>{m.title}</h3><p>{m.subtitle}</p></span></a>;
  return (<>
    <div className="hero"><div className="wrap"><div>
      <h1><span className="cm">Cáncer de mama</span>Lo que solo saben quienes <span className="hl">ya lo han pasado</span></h1>
      <p className="sub">Pregunta lo que te preocupa. Te responden otras pacientes y profesionales, y cada respuesta queda para la siguiente.</p>
      <AskBox home />
      <div className="who"><span><i className="dot" style={{ background: "var(--rose)" }}></i>Preguntas de pacientes</span><span><i className="dot" style={{ background: "var(--plum-d)" }}></i>Experiencia de pacientes</span><span><i className="dot" style={{ background: "var(--pro)" }}></i>Respuesta de un profesional</span><span><i className="dot" style={{ background: "var(--ok)" }}></i>Dato oficial</span></div>
    </div></div></div>
    <section className="white"><div className="wrap">
      <div className="sh"><div><h2>¿En qué momento estás?</h2><p>Cada momento reúne qué esperar, qué ayudó a otras y qué preguntar.</p></div><a href="/momentos">Ver todos los momentos<Ic n="arrow" s={16} /></a></div>
      <div className="path"><span className="ph-l a">Diagnóstico</span>{mom.slice(0, 3).map(step)}<span className="ph-l b">Tratamiento</span>{mom.slice(3, 7).map(step)}<span className="ph-l c">Después</span>{mom.slice(7).map(step)}</div>
      <div className="also"><span className="lab">También:</span>{tem.map(t => <a key={t.id} className="pill" href={`/momento/${t.id}`}><Ic n={t.icon} s={17} />{t.title}</a>)}</div>
    </div></section>
    {recent.length > 0 && <section><div className="wrap"><div className="sh"><div><h2>Dudas respondidas hace poco</h2></div><a href="/dudas">Ver todas<Ic n="arrow" s={16} /></a></div>
      <div className="cards">{recent.map((r, i) => <a key={i} className="rc" href={r.mid ? `/momento/${r.mid}` : "/dudas"}><span className={"bar " + (r.who === "pro" ? "p" : "r")}></span><span className="in"><span className="m">{r.mid ? T[r.mid]?.title : "General"}</span><h3>{r.q}</h3><span className={"bub " + (r.who === "pro" ? "p" : "r")}>{r.a.length > 110 ? r.a.slice(0, 105) + "…" : r.a}</span></span></a>)}</div></div></section>}
    <section><div className="wrap">
      <div className="split2">
        <a className="tile" href="/hospitales"><span className="tic ok"><Ic n="building" s={24} /></span><span><h3>Hospitales de la Comunidad de Madrid</h3><p>{nh} hospitales con sus datos oficiales. Las experiencias de pacientes aparecerán a partir de {MIN_N} por hospital.</p></span><Ic n="arrow" s={20} /></a>
        <a className="tile" href="/profesionales"><span className="tic"><Ic n="shield" s={24} /></span><span><h3>¿Eres profesional?</h3><p>Responde las dudas de tu ámbito. Verificamos tu colegiación.</p></span><Ic n="arrow" s={20} /></a>
      </div>
      <div className="contrib" style={{ marginTop: 28 }}><div><h2><Ic n="heart" s={30} />¿Ya lo has pasado?</h2><p>Cuéntaselo a VIDAS con tus palabras. Le sirve a quien empieza hoy.</p></div><Agent o={{ intent: "story" }} cls="btn bw"><Ic n="pen" s={18} />Contar mi historia</Agent></div>
    </div></section>
  </>);
}
