import Html from "@/components/Html";
import { vDudas } from "@/lib/views";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; o?: string }> }) { const sp = await searchParams; return <Html h={await vDudas(sp.q || "", ["p", "pro"].includes(sp.o || "") ? sp.o! : "all")} />; }
