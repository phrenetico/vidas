"use client";
/* Caja de "Pregúntale a VIDAS" en las páginas: abre el agente con la pregunta. */
export default function AskBox({ mid, title, home }: { mid?: string; title?: string; home?: boolean }) {
  const send = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = e.currentTarget; const q = (f.elements.namedItem("q") as HTMLInputElement).value.trim(); (f.elements.namedItem("q") as HTMLInputElement).value = "";
    window.dispatchEvent(new CustomEvent("vidas:agent", { detail: { q, mid } })); };
  if (home) return (
    <form className="ask" onSubmit={send}>
      <label htmlFor="hq">Pregúntale a VIDAS</label>
      <textarea id="hq" className="box" name="q" rows={2} placeholder="Escríbelo como te salga. Ej.: ¿Se puede nadar con el port?" onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
      <div className="row"><span className="hint">Busca en todo lo que han contado pacientes y profesionales. Si no está, se lo pregunta a ellas.</span><button className="btn b1" type="submit">Preguntar</button></div>
    </form>);
  return (
    <form className="mask" onSubmit={send}><label htmlFor="mq"><span>Pregúntale a VIDAS</span></label>
      <div className="maskr"><input id="mq" name="q" placeholder={`Sobre «${title}», lo que quieras`} autoComplete="off" /><button className="btn b1 sm" type="submit">Preguntar</button></div></form>);
}
