// Inserta el HTML generado en el servidor por lib/views.ts (todo el texto variable va escapado allí).
export default function Html({ h }: { h: string }) { return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: h }} />; }
