import { getMoments } from "@/lib/data";
import { Ic } from "@/lib/icons";
import { Crumbs, MomIcon } from "@/components/ui";
export const dynamic = "force-dynamic";
export default async function Momentos() {
  const M = await getMoments(); const mom = M.filter(m => m.kind === "momento"), tem = M.filter(m => m.kind === "tema");
  const step = (m: typeof M[0]) => <a key={m.id} className="step" href={`/momento/${m.id}`}><span className="n" style={{ ["--c" as string]: m.color }}><Ic n={m.icon} s={28} /></span><span><h3>{m.title}</h3><p>{m.subtitle}</p></span></a>;
  return <div className="page"><div className="wrap"><Crumbs items={[["Inicio", "/"], ["Momentos", ""]]} />
    <div className="ph1"><h1>¿En qué momento estás?</h1><p>Elige el tuyo. Puedes volver aquí cuando cambie.</p></div>
    <div className="card pad"><div className="path"><span className="ph-l a">Diagnóstico</span>{mom.slice(0, 3).map(step)}<span className="ph-l b">Tratamiento</span>{mom.slice(3, 7).map(step)}<span className="ph-l c">Después</span>{mom.slice(7).map(step)}</div></div>
    <h2 className="h2">Temas que te acompañan en cualquier momento</h2>
    <div className="temas">{tem.map(t => <a key={t.id} className="tema" href={`/momento/${t.id}`}><MomIcon m={t} s={24} /><span><h3>{t.title}</h3><p>{t.subtitle}</p></span><Ic n="arrow" s={18} /></a>)}</div>
  </div></div>;
}
