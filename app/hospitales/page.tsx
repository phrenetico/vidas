import { all } from "@/lib/db";
import { Ic } from "@/lib/icons";
import { Crumbs } from "@/components/ui";
import { MIN_N } from "@/lib/data";
export const dynamic = "force-dynamic";
const RED = "https://www.comunidad.madrid/node/75479";
type H = { id: string; name: string; municipality: string; kind: string; grupo: number | null; breast_unit: string | null; n: number };
export default async function Hospitales({ searchParams }: { searchParams: Promise<{ t?: string; q?: string }> }) {
  const sp = await searchParams; const t = sp.t || "all"; const q = (sp.q || "").toLowerCase();
  const H = await all<H>("SELECT h.*,CAST((SELECT COUNT(*) FROM hospital_experiences e WHERE e.hospital_id=h.id AND e.status='approved') AS INTEGER) AS n FROM hospitals h ORDER BY h.kind DESC, h.grupo DESC, h.name");
  const acc = (h: H) => !!h.breast_unit && /acredit/i.test(h.breast_unit);
  const L = H.filter(h => (t === "all" || (t === "mama" ? acc(h) : h.kind === t)) && (!q || (h.name + " " + h.municipality).toLowerCase().includes(q)));
  return <div className="page"><div className="wrap"><Crumbs items={[["Inicio", "/"], ["Hospitales", ""]]} />
    <div className="ph1"><h1>Hospitales de la Comunidad de Madrid</h1><p>Hospitales generales de la red pública (SERMAS) y algunos privados con unidad de mama.</p></div>
    <div className="realnote"><Ic n="check" s={18} /><span><b>Datos oficiales.</b> Nombres y grupos: <a className="lnk" href={RED} target="_blank" rel="noopener">red de hospitales del Servicio Madrileño de Salud</a>. Unidades de mama: solo cuando hay una fuente publicada. Las experiencias de pacientes se muestran a partir de {MIN_N} por hospital.</span></div>
    <form className="tools" method="get"><label className="srch"><Ic n="search" s={18} /><input type="search" name="q" defaultValue={sp.q || ""} placeholder="Buscar hospital o municipio" aria-label="Buscar hospital" /></label><input type="hidden" name="t" value={t} />
      <div className="seg" role="group" aria-label="Tipo">{[["all", "Todos"], ["pub", "Públicos"], ["priv", "Privados"], ["mama", `Unidad acreditada (${H.filter(acc).length})`]].map(([k, l]) => <a key={k} href={`/hospitales?t=${k}${q ? "&q=" + encodeURIComponent(q) : ""}`} className={t === k ? "on" : ""} style={{ padding: "8px 12px" }}>{l}</a>)}</div></form>
    <p className="count">{L.length} hospitales</p>
    <div className="hlist">{L.map(h => <a key={h.id} className="card hc" href={`/hospital/${h.id}`}><span className={"hic " + h.kind}><Ic n="building" s={22} /></span><span className="hb"><h3>{h.name}</h3><span className="hm"><Ic n="pin" s={14} />{h.municipality} · {h.kind === "pub" ? "Pública" : "Privada"}{h.grupo ? ` · Grupo ${h.grupo}` : ""}</span>{h.breast_unit && <span className={"mb " + (acc(h) ? "v" : "u")}><Ic n={acc(h) ? "shield" : "info"} s={13} />{acc(h) ? "Unidad de mama acreditada" : "Unidad de mama"}</span>}</span><span className="hn">{h.n ? <><b>{h.n}</b> experiencia{h.n > 1 ? "s" : ""}</> : "Sin experiencias aún"}</span></a>)}</div>
  </div></div>;
}
