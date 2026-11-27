import Html from "@/components/Html";
import { vHome, vMomento } from "@/lib/views";
export const dynamic = "force-dynamic";
/* Abre el agente sobre la página del momento (?m=quimio) o sobre el inicio. */
export default async function Page({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const m = (await searchParams).m || "";
  const h = (m && (await vMomento(m, { edad: "", sub: "" }))) || (await vHome());
  return <><Html h={h} /><span hidden data-open-agent={JSON.stringify({ mid: m || undefined,intent:"story" })} /></>;
}
