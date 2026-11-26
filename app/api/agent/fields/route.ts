import { NextResponse } from "next/server";
import { captureDef } from "@/lib/capture";
import { hasAI } from "@/lib/agent";
export async function GET(req: Request) {
  const u = new URL(req.url);
  const def = await captureDef(u.searchParams.get("type") || "", u.searchParams.get("id") || "");
  if (!def) return NextResponse.json({ error: "no existe" }, { status: 404 });
  return NextResponse.json({ ...def, ai: hasAI() });
}
