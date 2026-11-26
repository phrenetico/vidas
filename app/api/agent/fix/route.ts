import { NextResponse } from "next/server";
import { captureDef } from "@/lib/capture";
import { askJSON, hasAI } from "@/lib/agent";
export async function POST(req: Request) {
  const { type, id, vals = {}, text = "" } = await req.json();
  const def = await captureDef(type, id);
  if (!def || !hasAI()) return NextResponse.json({ mode: "local" });
  try {
    const o = await askJSON<{ campos: Record<string, string> }>(`Corrige estos datos con lo que dice la persona. Solo cambia lo que pida. Para los campos con opciones usa una de ellas o "otra". Responde SOLO con JSON {"campos":{...}} con los campos cambiados.
Campos actuales: ${JSON.stringify(vals)}
Opciones: ${JSON.stringify(Object.fromEntries(def.fields.filter(f => f.o).map(f => [f.k, f.o])))}
Lo que dice: ${String(text).slice(0, 600)}`);
    const out: Record<string, string> = {}, free: Record<string, string> = {};
    for (const [k, v] of Object.entries(o.campos || {})) {
      const f = def.fields.find(x => x.k === k); if (!f) continue; const s = v == null ? "" : String(v);
      if (!f.o || f.o.includes(s) || s === "") out[k] = s.slice(0, 300); else { out[k] = ""; free[k] = s.slice(0, 200); }
    }
    return NextResponse.json({ vals: out, free });
  } catch { return NextResponse.json({ mode: "local" }); }
}
