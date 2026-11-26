import { publishedQuestions, approvedAnswers, getMoments } from "@/lib/data";
import { Ic } from "@/lib/icons";
import { Crumbs, Bub, Agent } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Dudas({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const sp = await searchParams; const q = (sp.q || "").toLowerCase();
  const M = Object.fromEntries((await getMoments()).map(m => [m.id, m]));
  const Q = (await publishedQuestions()).filter(x => !q || x.text.toLowerCase().includes(q));
  const A = await approvedAnswers(Q.map(x => x.id));
  return <div className="page"><div className="wrap"><Crumbs items={[["Inicio", "/"], ["Dudas", ""]]} />
    <div className="ph1"><h1>Dudas de la comunidad</h1><p>Las que han preguntado otras personas, con las respuestas de pacientes y profesionales.</p></div>
    <form className="tools" method="get"><label className="srch"><Ic n="search" s={18} /><input type="search" name="q" defaultValue={sp.q || ""} placeholder="Buscar: pelo, drenaje, baja…" aria-label="Buscar dudas" /></label></form>
    <p className="count">{Q.length} {Q.length === 1 ? "duda" : "dudas"}</p>
    <div className="dlist">{Q.map(x => { const L = A.filter(a => a.question_id === x.id); return <div key={x.id} className="card dcard">{x.moment_id && M[x.moment_id] && <a className="dm" href={`/momento/${x.moment_id}`}><Ic n={M[x.moment_id].icon} s={15} />{M[x.moment_id].title}</a>}<h3>{x.text}</h3>{L.length ? L.map(a => <Bub key={a.id} text={a.text} who={a.who} prof={a.profession} />) : <p className="note">Sin responder todavía.</p>}
      <div className="row2" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}><Agent o={{ intent: "answer", qid: x.id, qtext: x.text }} cls="btn b2 b2pl sm"><Ic n="pen" s={15} />Lo he vivido, responder</Agent><Agent o={{ intent: "proanswer", qid: x.id, qtext: x.text }} cls="btn b2 sm"><Ic n="shield" s={15} />Responder como profesional</Agent></div></div>; })}
      {!Q.length && <div className="card pad">Todavía no hay dudas publicadas{q ? " con esas palabras" : ""}. <Agent o={{}} cls="btn b1 sm">Pregúntale a VIDAS</Agent></div>}</div>
  </div></div>;
}
