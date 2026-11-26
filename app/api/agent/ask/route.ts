import { NextResponse } from "next/server";
import { buildDocs, retrieve, cite, hasAI, askJSON, ASK_RULES, CRISIS, norm } from "@/lib/agent";

type Msg = { who: "u" | "a"; text: string };
export async function POST(req: Request) {
  const { messages = [], ctx = "" } = (await req.json()) as { messages: Msg[]; ctx?: string };
  const users = messages.filter(m => m.who === "u");
  const q = String(users.at(-1)?.text || "").slice(0, 600);
  if (!q) return NextResponse.json({ error: "vacía" }, { status: 400 });
  if (CRISIS.test(norm(q))) return NextResponse.json({ crisis: true });
  const D = await buildDocs();
  const r = retrieve(D, q + " " + (users.at(-2)?.text || ""), String(ctx));
  if (!r.all.length) return NextResponse.json({ noInfo: true, mid: r.mid });
  if (!hasAI()) return NextResponse.json({ mode: "local", docs: r.strong.map(cite), mid: r.mid });
  const hist = messages.slice(-8).map(m => (m.who === "u" ? "Usuaria: " : "VIDAS: ") + String(m.text).slice(0, 400)).join("\n");
  try {
    const o = await askJSON<{ respuesta: string; citas: string[]; sin_info: boolean }>(`${ASK_RULES}\n\nConversación hasta ahora:\n${hist}\n\nDocumentos:\n${r.all.map(d => `[${d.id}] (${d.label}) ${d.text}`).join("\n")}`);
    const C = (o.citas || []).map(id => r.all.find(d => d.id === id)).filter(Boolean).map(d => cite(d!));
    const seen = new Set<string>(); const cites = C.filter(c => { const k = c.label + c.href; if (seen.has(k)) return false; seen.add(k); return true; });
    if (o.sin_info && !cites.length) return NextResponse.json({ noInfo: true, mid: r.mid, text: o.respuesta });
    return NextResponse.json({ answer: o.respuesta, cites, weak: !!o.sin_info, mid: r.mid });
  } catch (e) {
    console.error("agente:", e);
    return NextResponse.json({ mode: "local", docs: r.strong.map(cite), mid: r.mid, note: "No he podido redactar la respuesta ahora." });
  }
}
