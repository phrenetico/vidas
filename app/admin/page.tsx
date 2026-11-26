import { isAdmin } from "@/lib/admin";
import { all } from "@/lib/db";
export const dynamic = "force-dynamic";
type R = Record<string, unknown>;
const Act = ({ t, id, extra }: { t: string; id: unknown; extra?: React.ReactNode }) => (
  <form method="post" action="/api/admin/moderate" className="acts2"><input type="hidden" name="table" value={t} /><input type="hidden" name="id" value={String(id)} />{extra}
    <button name="act" value="ok" className="okb">Publicar</button><button name="act" value="no">Rechazar</button></form>);
export default async function Admin({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const sp = await searchParams;
  if (!process.env.ADMIN_PASSWORD) return <div className="page narrow"><div className="wrap"><div className="card pad">Define ADMIN_PASSWORD en el archivo .env para usar la moderación.</div></div></div>;
  if (!(await isAdmin())) return <div className="page narrow"><div className="wrap"><form className="card pad hform" method="post" action="/api/admin/login"><h3>Moderación</h3>{sp.e && <p className="err">Contraseña incorrecta.</p>}<input name="password" type="password" required placeholder="Contraseña" /><button className="btn b1 full">Entrar</button></form></div></div>;
  const [urg, qs, st, an, hx, cs, tm, pros] = await Promise.all([
    all<R>("SELECT q.*,c.email FROM questions q LEFT JOIN contributors c ON c.id=q.contributor_id WHERE q.status='urgent' ORDER BY q.id DESC"),
    all<R>("SELECT * FROM questions WHERE status='pending' ORDER BY id"),
    all<R>("SELECT * FROM stories WHERE status='pending' ORDER BY id"),
    all<R>("SELECT a.*,q.text q FROM answers a JOIN questions q ON q.id=a.question_id WHERE a.status='pending' ORDER BY a.id"),
    all<R>("SELECT e.*,h.name FROM hospital_experiences e JOIN hospitals h ON h.id=e.hospital_id WHERE e.status='pending' ORDER BY e.id"),
    all<R>("SELECT * FROM consult_suggestions WHERE status='pending' ORDER BY id"),
    all<R>("SELECT * FROM terms WHERE status='pending' ORDER BY term"),
    all<R>("SELECT * FROM contributors WHERE role='pro' AND verified=0 ORDER BY id")]);
  const sec = (title: string, n: number, body: React.ReactNode) => <section className="blk"><h2>{title} ({n})</h2>{n ? <table><tbody>{body}</tbody></table> : <p className="note">Nada pendiente.</p>}</section>;
  return <div className="page adm"><div className="wrap"><div className="ph1"><h1>Moderación</h1><p>Nada se publica sin pasar por aquí.</p></div>
    {urg.length > 0 && sec("Mensajes urgentes: posible riesgo", urg.length, urg.map(x => <tr key={String(x.id)}><td>{String(x.text)}</td><td>{String(x.email || "")}</td><td>{String(x.created_at)}</td></tr>))}
    {sec("Dudas", qs.length, qs.map(x => <tr key={String(x.id)}><td>{String(x.text)}</td><td>{String(x.moment_id || "—")}</td><td><Act t="questions" id={x.id} /></td></tr>))}
    {sec("Respuestas", an.length, an.map(x => <tr key={String(x.id)}><td><small>{String(x.q)}</small><br />{String(x.text)}</td><td>{x.who === "pro" ? String(x.profession) : "Paciente"}</td><td><Act t="answers" id={x.id} /></td></tr>))}
    {sec("Historias", st.length, st.map(x => <tr key={String(x.id)}><td><b>{String(x.moment_id)}</b><br /><small>{String(x.answers)}</small><br /><small>{String(x.free)}</small>{x.narrative ? <><br />{String(x.narrative)}</> : null}</td><td><Act t="stories" id={x.id} /></td></tr>))}
    {sec("Experiencias en hospitales", hx.length, hx.map(x => <tr key={String(x.id)}><td><b>{String(x.name)}</b><br /><small>{String(x.answers)}</small><br />{String(x.comment || "")}</td><td><Act t="hospital_experiences" id={x.id} /></td></tr>))}
    {sec("Preguntas para la consulta", cs.length, cs.map(x => <tr key={String(x.id)}><td>{String(x.text)}</td><td>{String(x.moment_id)} · {String(x.who)}</td><td><Act t="consult_suggestions" id={x.id} /></td></tr>))}
    {sec("Palabras (escribe o revisa la definición)", tm.length, tm.map(x => <tr key={String(x.id)}><td><b>{String(x.term)}</b><br /><small>{String(x.moment_id || "")} · {String(x.origin)}</small></td><td colSpan={2}><Act t="terms" id={x.id} extra={<textarea name="definition" rows={2} defaultValue={String(x.definition || "")} style={{ width: 320 }} />} /></td></tr>))}
    {sec("Profesionales por verificar", pros.length, pros.map(x => <tr key={String(x.id)}><td>{String(x.email)}</td><td>{String(x.profession)} · nº {String(x.license)}</td><td><form method="post" action="/api/admin/moderate" className="acts2"><input type="hidden" name="table" value="contributors" /><input type="hidden" name="id" value={String(x.id)} /><button name="act" value="verify" className="okb">Colegiación comprobada</button></form></td></tr>))}
  </div></div>;
}
