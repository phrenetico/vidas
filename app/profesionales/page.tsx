import Html from "@/components/Html";
import { vPro } from "@/lib/views";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string; e?: string }> }) { const sp = await searchParams; return <Html h={await vPro(!!sp.ok, !!sp.e)} />; }
