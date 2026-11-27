import { notFound } from "next/navigation";
import Html from "@/components/Html";
import { vHospital } from "@/lib/views";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const h = await vHospital(id); if (!h) notFound(); return <Html h={h} />; }
