import { notFound } from "next/navigation";
import { all, one } from "@/lib/db";
import { Ic } from "@/lib/icons";
import { Crumbs, Prog, Agent } from "@/components/ui";
import { MIN_N } from "@/lib/data";
export const dynamic = "force-dynamic";
const RED = "https://www.comunidad.madrid/node/75479";
const GRUPO: Record<number, string> = { 3: "Gran complejidad (grupo 3)", 2: "Complejidad intermedia (grupo 2)", 1: "Baja complejidad (grupo 1)" };
const QS: [string, string, string[]][] = [["t", "Tiempo hasta la primera consulta", ["Menos de 2 semanas", "2 a 4 semanas", "Más de 4 semanas"]], ["tr", "Trato", ["Muy bueno", "Correcto", "Mejorable"]], ["eg", "Enfermera gestora de casos", ["Sí", "No", "No lo sé"]]];
export default async function Hospital({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const h = await one<{ id: string; name: string; municipality: string; kind: string; grupo: number; breast_unit: string | null; breast_url: string | null; note: string | null }>("SELECT * FROM hospitals WHERE id=?", [id]); if (!h) notFound();
  const E = (await all<{ answers: string; comment: string | null }>("SELECT answers,comment FROM hospital_experiences WHERE hospital_id=? AND status='approved'", [id])).map(e => ({ a: JSON.parse(e.answers || "{}"), c: e.comment }));
  return <div className="page"><div className="wrap"><Crumbs items={[["Inicio", "/"], ["Hospitales", "/hospitales"], [h.name, ""]]} />
    <div className="hhead card pad"><span className={"hic big " + h.kind}><Ic n="building" s={30} /></span><div><h1>{h.name}</h1><p className="hm"><Ic n="pin" s={16} />{h.municipality} · {h.kind === "pub" ? "Red pública · Servicio Madrileño de Salud" : "Sanidad privada"}</p></div></div>
    <div className="mgrid"><div className="mmain">
      <section className="blk okb"><h2><Ic n="shield" s={22} />Datos oficiales</h2>
        <div className="facts">
          {h.kind === "pub" ? <><div className="fact"><small>Red</small><b>Servicio Madrileño de Salud</b><a className="src" href={RED} target="_blank" rel="noopener">Fuente<Ic n="ext" s={12} /></a></div><div className="fact"><small>Tipo de hospital</small><b>{GRUPO[h.grupo] || "—"}</b><a className="src" href={RED} target="_blank" rel="noopener">Fuente<Ic n="ext" s={12} /></a></div></> : <div className="fact"><small>Titularidad</small><b>Privada</b></div>}
          <div className="fact"><small>Unidad de mama</small>{h.breast_unit ? <><b>{h.breast_unit}</b>{h.breast_url && <a className="src" href={h.breast_url} target="_blank" rel="noopener">Fuente<Ic n="ext" s={12} /></a>}</> : <><b className="muted">Sin dato verificado todavía</b><span className="src2">No significa que no exista.</span></>}</div>
        </div>
        {h.note && <p className="note"><Ic n="info" s={14} />{h.note}</p>}
      </section>
      <section className="blk"><h2><Ic n="users" s={22} />Lo que cuentan las pacientes</h2>
        {E.length >= MIN_N ? <div className="xp">{QS.map(([k, l, o]) => { const c = o.map(x => E.filter(e => e.a[k] === x).length), t = c.reduce((a, b) => a + b, 0) || 1, mx = Math.max(...c); return <div key={k} className="qx"><h3>{l}</h3>{o.map((x, i) => <div key={x} className={"xbar" + (c[i] === mx ? " xmax" : "")}><span className="xl">{x}</span><span className="xt"><i style={{ width: `${Math.round(c[i] / t * 100)}%` }} /></span><span className="xpc">{Math.round(c[i] / t * 100)}%</span></div>)}</div>; })}</div>
          : <div className="empty"><div className="eic"><Ic n="users" s={22} /></div><div><h3>Aún no hay suficientes experiencias</h3><p>Cuando {MIN_N} pacientes hayan contado su experiencia aquí verás tiempos, trato y si hubo enfermera gestora de casos.</p><Prog n={E.length} /></div></div>}
      </section>
    </div>
    <aside className="mside"><div className="card pad hform"><h3><Ic n="pen" s={18} />¿Te atendieron aquí?</h3><p>Cuéntaselo a VIDAS con tus palabras: cuánto tardaron en verte, el trato, si tuviste enfermera gestora de casos…</p><Agent o={{ intent: "hosp", h: id }} cls="btn bok full"><Ic n="chat" s={16} />Contar mi experiencia</Agent></div></aside>
    </div></div></div>;
}
