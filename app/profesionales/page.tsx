import { Crumbs } from "@/components/ui";
import { Ic } from "@/lib/icons";
const ROLES = ["Oncología", "Enfermería", "Psicooncología", "Trabajo social", "Fisioterapia", "Cirugía de mama"];
export default async function Pro({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string }> }) {
  const sp = await searchParams;
  return <div className="page"><div className="wrap"><Crumbs items={[["Inicio", "/"], ["Profesionales", ""]]} />
    <div className="proband" style={{ marginBottom: 28 }}><div><span className="kick"><Ic n="shield" s={16} />Para profesionales</span><h2>Responde donde la consulta no llega</h2><p>Tus respuestas aparecen en azul, con tu profesión, y quedan para todas. Solo informas: no se da consejo sobre el caso de nadie.</p></div>
      <div className="side"><h3>Cómo funciona</h3><p>1. Te registras con tu número de colegiación.<br />2. Comprobamos tu colegiación.<br />3. Respondes las dudas desde cada momento o desde «Dudas».</p></div></div>
    <div className="mgrid"><div className="mmain">
      {sp.ok ? <div className="card pad done"><div className="dic"><Ic n="check" s={28} /></div><h3>Solicitud recibida</h3><p>Comprobaremos tu colegiación antes de activar tu cuenta. Responde con el mismo correo.</p></div>
        : <form className="card pad hform" method="post" action="/api/pro"><h3><Ic n="shield" s={18} />Quiero responder dudas</h3>
          {sp.e && <p className="err">Revisa los datos: faltan campos o el correo no es válido.</p>}
          <label className="lab2" htmlFor="pp">Profesión</label><select id="pp" name="profession" required defaultValue=""><option value="">Elige</option>{ROLES.map(r => <option key={r}>{r}</option>)}</select>
          <label className="lab2" htmlFor="pc">Número de colegiación</label><input id="pc" name="license" required inputMode="numeric" />
          <label className="lab2" htmlFor="pe">Correo profesional</label><input id="pe" name="email" type="email" required />
          <label className="consent"><input type="checkbox" name="consent" required /><span>Acepto que se guarden estos datos para verificar mi colegiación. <a href="/privacidad">Privacidad</a></span></label>
          <button className="btn b3 full" type="submit">Enviar solicitud</button></form>}
    </div></div></div></div>;
}
