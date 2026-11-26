import { all } from "@/lib/db";
import { Crumbs } from "@/components/ui";
import { Ic } from "@/lib/icons";
export const dynamic = "force-dynamic";
export default async function Glosario() {
  const T = await all<{ term: string; definition: string }>("SELECT term,definition FROM terms WHERE status='approved' ORDER BY term");
  return <div className="page narrow"><div className="wrap"><Crumbs items={[["Inicio", "/"], ["Glosario", ""]]} /><div className="ph1"><h1>Glosario</h1><p>Palabras que vas a oír, revisadas por profesionales.</p></div>
    {T.length ? <div className="glos">{T.map(t => <details key={t.term} className="gl"><summary>{t.term}<Ic n="down" s={16} /></summary><p>{t.definition}</p></details>)}</div> : <div className="card pad">Todavía no hay definiciones revisadas.</div>}</div></div>;
}
