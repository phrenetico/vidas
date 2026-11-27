import Html from "@/components/Html";
import { vHospitales } from "@/lib/views";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; t?: string }> }) { const sp = await searchParams; return <Html h={await vHospitales(sp.q || "", ["pub", "priv", "mama"].includes(sp.t || "") ? sp.t! : "all")} />; }
