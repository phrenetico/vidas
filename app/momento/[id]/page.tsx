import { notFound } from "next/navigation";
import { getMoment, storyFields, approvedStories, dist, MIN_N, PHASE, publishedQuestions, approvedAnswers, sourcesFor, getMoments } from "@/lib/data";
import { all } from "@/lib/db";
import { Ic } from "@/lib/icons";
import { Crumbs, MomIcon, Prog, Bars, Bub, Agent, KIND } from "@/components/ui";
import AskBox from "@/components/AskBox";
export const dynamic = "force-dynamic";

export default async function Momento({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ edad?: string; sub?: string }> }) {
  const { id } = await params; const sp = await searchParams;
  const m = await getMoment(id); if (!m) notFound();
  const F = await storyFields(id);
  const edadQ = F.find(f => f.key === "edad"), subQ = F.find(f => f.key === "sub"), helpQ = F.find(f => f.key === "help");
  const allS = await approvedStories(id);
  const f = { edad: sp.edad || "", sub: sp.sub || "" };
  const L = allS.filter(s => (!f.edad || s.answers.edad === f.edad) && (!f.sub || s.answers.sub === f.sub));
  const Qs = F.filter(q => q.key === "q1" || q.key === "q2");
  const qs = await publishedQuestions(id); const ans = await approvedAnswers(qs.map(q => q.id));
  const consult = await all<{ text: string; who: string }>("SELECT text,who FROM consult_suggestions WHERE moment_id=? AND status='approved' ORDER BY id", [id]);
  const terms = await all<{ term: string; definition: string }>("SELECT term,definition FROM terms WHERE moment_id=? AND status='approved' ORDER BY term", [id]);
  const src = await sourcesFor(id);
  const M = await getMoments(); const mom = M.filter(x => x.kind === "momento"); const i = mom.findIndex(x => x.id === id);
  const prev = i > 0 ? mom[i - 1] : null, next = i >= 0 && i < mom.length - 1 ? mom[i + 1] : null;
  const helpFree = allS.map(s => s.free.help).filter(Boolean);
  const qsUrl = (k: string, v: string) => { const p = new URLSearchParams({ ...f, [k]: v }); [...p.keys()].forEach(x => { if (!p.get(x)) p.delete(x); }); const s = p.toString(); return `/momento/${id}${s ? "?" + s : ""}#esperar`; };
  const chips = (k: "edad" | "sub", lab: string, opts: string[]) => <div className="fgrp"><span className="flab">{lab}</span>{[["", "Todas"], ...opts.map(o => [o, o.replace(/ \(.*\)/, "")])].map(([v, l]) => <a key={v} className={"fch" + (f[k] === v ? " on" : "")} href={qsUrl(k, v)}>{l}</a>)}</div>;
  const storyBtn = (txt: string) => <Agent o={{ intent: "story", mid: id }} cls="btn bpl sm"><Ic n="pen" s={16} />{txt}</Agent>;

  return (<>
    <div className="mhero" style={{ ["--c" as string]: m.color }}><div className="wrap">
      <Crumbs items={[["Inicio", "/"], ["Momentos", "/momentos"], [m.title, ""]]} />
      <div className="mh"><MomIcon m={m} s={30} /><div><span className="phase">{m.kind === "momento" ? `${PHASE[m.phase]} · Momento ${i + 1} de ${mom.length}` : "Tema"}</span><h1>{m.title}</h1><p>{m.intro}</p></div></div>
    </div></div>
    <div className="page"><div className="wrap mgrid">
      <div className="mmain">
        <AskBox mid={id} title={m.title} />

        <section className="blk" id="esperar"><h2><Ic n="route" s={22} />Qué esperar</h2>
          {Qs.length ? <div className="xp">
            {edadQ && subQ && <div className="xf">{chips("edad", id === "familiar" ? "Edad de ella" : "Edad", edadQ.options)}{chips("sub", "Subtipo", subQ.options)}</div>}
            {L.length >= MIN_N
              ? <><p className="xn"><Ic n="users" s={15} /><b>{L.length} historias</b>{f.edad || f.sub ? " como la tuya" : ""}</p><div className="qxs">{Qs.map(q => { const d = dist(q, L); return <Bars key={q.key} q={q} pct={d.pct} counts={d.counts} />; })}</div></>
              : <div className="empty sm"><div className="eic"><Ic n="users" s={20} /></div><div><h3>{f.edad || f.sub ? `Con este filtro hay ${L.length} historias` : "Aún no hay suficientes historias"}</h3><p>Lo que esperar sale de las respuestas de quienes cuentan su historia. Se enseña a partir de {MIN_N}, para no depender de un solo caso.</p><Prog n={L.length} /></div></div>}
            <div className="xfoot"><span>Sale de «Contar mi historia»: {Qs.map(q => q.text).join(" ")}</span>{storyBtn("Contar mi historia")}</div>
          </div> : <p className="note">Este tema todavía no tiene preguntas propias.</p>}
        </section>

        <section className="blk"><h2><Ic n="heart" s={22} />Lo que a otras les ayudó</h2>
          <div className="xp">
            {helpQ && allS.length >= MIN_N ? (() => { const d = dist(helpQ, allS); return <><p className="xn"><Ic n="users" s={15} /><b>{allS.length} historias</b></p><Bars q={helpQ} pct={d.pct} counts={d.counts} /></>; })()
              : <div className="empty sm"><div className="eic"><Ic n="heart" s={20} /></div><div><h3>Aún no hay suficientes historias</h3><p>Sale de la pregunta «¿Qué fue lo que más te ayudó?».</p><Prog n={allS.length} /></div></div>}
            {helpFree.length > 0 && <div className="mine2"><b>Con sus palabras</b>{helpFree.map((t, k) => <p key={k}>«{t}»</p>)}</div>}
            <div className="xfoot"><span>Lo que se escribe a mano y se repite pasa a ser una opción.</span>{storyBtn("Añadir lo que me ayudó")}</div>
          </div>
        </section>

        <section className="blk"><h2><Ic n="chat" s={22} />Dudas que se repiten</h2>
          <div className="faqs">
            {qs.length === 0 && <p className="note">Aún no hay dudas publicadas en este momento. La primera puede ser la tuya.</p>}
            {qs.map(q => { const A = ans.filter(a => a.question_id === q.id); return (
              <div key={q.id} className="faq pendq2"><div className="pqh"><b>{q.text}</b><span className="badge bw2">{A.length ? `${A.length} respuesta${A.length > 1 ? "s" : ""}` : "Sin responder"}</span></div>
                {A.map(a => <Bub key={a.id} text={a.text} who={a.who} prof={a.profession} />)}
                <div className="row2" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
                  <Agent o={{ intent: "answer", qid: q.id, qtext: q.text }} cls="btn b2 b2pl sm"><Ic n="pen" s={15} />Lo he vivido, responder</Agent>
                  <Agent o={{ intent: "proanswer", qid: q.id, qtext: q.text }} cls="btn b2 sm"><Ic n="shield" s={15} />Responder como profesional</Agent>
                </div></div>); })}
          </div>
          <Agent o={{ mid: id }} cls="btn b1 sm"><Ic n="plus" s={16} />Tengo una duda</Agent>
        </section>

        <section className="blk"><h2><Ic n="doc" s={22} />Qué preguntar en tu consulta</h2>
          {consult.length ? <ol className="askl">{consult.map((c, k) => <li key={k}>{c.text}</li>)}</ol> : <p className="note">Aún no hay preguntas revisadas para este momento.</p>}
          <Agent o={{ intent: "consult", mid: id }} cls="btn b2 sm"><Ic n="plus" s={16} />Me habría gustado preguntar…</Agent>
        </section>

        <section className="blk"><h2><Ic n="book" s={22} />Palabras que vas a oír</h2>
          {terms.length ? <div className="glos">{terms.map(t => <details key={t.term} className="gl"><summary>{t.term}<Ic n="down" s={16} /></summary><p>{t.definition}</p></details>)}</div> : <p className="note">Las definiciones se publican cuando las revisa un profesional.</p>}
          <Agent o={{ intent: "term", mid: id }} cls="btn b2 sm"><Ic n="plus" s={16} />No entendí una palabra</Agent>
        </section>

        {src.length > 0 && <section className="blk"><h2><Ic n="search" s={22} />Lo que se habla en foros y estudios</h2>
          <p className="note"><Ic n="info" s={14} />Recogido de foros públicos, estudios y fuentes oficiales. Una experiencia no es una regla.</p>
          {src.map(s => <div key={s.id} className="src2"><span className={"badge " + (KIND[s.kind]?.[1] || "bw2")} style={{ alignSelf: "flex-start" }}>{KIND[s.kind]?.[0] || s.kind}</span><span>{s.text}</span><small>{s.url ? <a href={s.url} target="_blank" rel="noopener">{s.label}</a> : s.label}</small></div>)}
        </section>}

        {m.kind === "momento" && <div className="pn">{prev ? <a href={`/momento/${prev.id}`} className="pnl"><Ic n="back" s={18} /><span><small>Anterior</small>{prev.title}</span></a> : <span />}{next && <a href={`/momento/${next.id}`} className="pnr"><span><small>Siguiente</small>{next.title}</span><Ic n="arrow" s={18} /></a>}</div>}
      </div>
      <aside className="mside">
        <div className="card pad sideask"><h3><Ic n="chat" s={18} />Pregúntale a VIDAS</h3><p>Busca en todo lo que han contado pacientes y profesionales. Si no está, se lo pregunta a ellas.</p><Agent o={{ mid: id }} cls="btn b1 full">Preguntar</Agent><Agent o={{ intent: "story", mid: id }} cls="btn bpl full"><Ic n="pen" s={16} />Contar mi historia</Agent></div>
        <a className="card pad sidelink okl" href="/hospitales"><Ic n="building" s={20} /><span><b>Hospitales</b><small>Comunidad de Madrid</small></span><Ic n="arrow" s={16} /></a>
        <div className="helpbox"><Ic n="phone" s={20} /><div><strong>¿Necesitas hablar ahora?</strong><div><b>900 100 036</b> Asociación Española Contra el Cáncer · <b>024</b> Atención a la conducta suicida · <b>112</b> Emergencias</div></div></div>
      </aside>
    </div></div>
  </>);
}
