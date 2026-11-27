import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Ic } from "@/lib/icons";
import { LOGO_SVG } from "@/lib/logo";
import { Suspense } from "react";
import Behaviors from "@/components/Behaviors";
import NavOn from "@/components/NavOn";

export const metadata: Metadata = { title: "VIDAS · Cáncer de mama: lo que solo saben quienes ya lo han pasado", description: "Dudas sobre cáncer de mama respondidas por pacientes que ya lo han pasado y por profesionales." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <div className="demo">Versión en pruebas. Todo lo que se cuenta se revisa antes de publicarse. No es consejo médico. <a href="/sobre">Sobre VIDAS</a></div>
        <div className="top"><div className="wrap">
          <a className="logo" href="/" aria-label="VIDAS, cáncer de mama, inicio"><span dangerouslySetInnerHTML={{ __html: LOGO_SVG }} style={{ display: "contents" }} /><span className="lt" aria-hidden="true"><span className="wm">V<span className="wmi">I<i className="gd"></i></span>DΛS</span><small className="dis">Cáncer de mama</small></span></a>
          <nav className="main" aria-label="Principal"><a data-nav="momentos" href="/momentos">Momentos</a><a data-nav="dudas" href="/dudas">Dudas</a><a data-nav="hospitales" href="/hospitales">Hospitales</a><a data-nav="profesionales" href="/profesionales">Profesionales</a></nav>
          <div className="acts"><button className="btn b1" data-agent="{}"><Ic n="chat" s={18} />Preguntar</button><a className="btn b2" href="/aportar"><Ic n="plus" s={18} />Aportar</a></div>
        </div></div>
        <main id="app">{children}</main>
        <div className="help"><div className="wrap"><span><Ic n="phone" s={18} /><strong>¿Necesitas hablar ahora?</strong> Hay ayuda gratuita las 24 horas.</span><span className="tel"><span><strong>900 100 036</strong> Asociación Española Contra el Cáncer</span><span><strong>024</strong> Atención a la conducta suicida</span></span></div></div>
        <footer><div className="wrap"><span>VIDAS es un servicio de ACCYSI, S.L. (NIF B87300489) · Paseo de la Ermita del Santo, 40, 28011 Madrid. Experiencias de pacientes, no consejo médico.</span><span className="l"><a href="/glosario">Glosario</a><a href="/tramites">Trámites</a><a href="/ensayos">Ensayos</a><a href="/aportar">Aportar</a><a href="/sobre">Sobre VIDAS</a><a href="/privacidad">Privacidad</a></span></div></footer>
        <nav className="bnav" aria-label="Navegación"><a data-nav="inicio" href="/"><Ic n="home" s={22} />Inicio</a><a data-nav="momentos" href="/momentos"><Ic n="route" s={22} />Momentos</a><a className="bask" href="#" data-agent="{}"><span className="pl"><Ic n="chat" s={22} /></span><b>Preguntar</b></a><a data-nav="dudas" href="/dudas"><Ic n="search" s={22} />Dudas</a><a data-nav="hospitales" href="/hospitales"><Ic n="building" s={22} />Hospitales</a></nav>
        <NavOn /><Suspense fallback={null}><Behaviors /></Suspense>
      </body>
    </html>
  );
}
