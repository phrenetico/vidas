import { notFound } from "next/navigation";
import Html from "@/components/Html";
import { vMomento } from "@/lib/views";
export const dynamic = "force-dynamic";
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ edad?: string; sub?: string }> }) {
  const { id } = await params; const sp = await searchParams;
  const h = await vMomento(id, { edad: sp.edad || "", sub: sp.sub || "" }); if (!h) notFound();
  return <Html h={h} />;
}
