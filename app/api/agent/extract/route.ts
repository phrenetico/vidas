import { NextResponse } from "next/server";
import { captureDef } from "@/lib/capture";
import { askJSON, hasAI } from "@/lib/agent";
/* Saca de lo que cuenta la persona los campos que faltan, sin deducir ni inventar, y propone la siguiente pregunta. */
export async function POST(req: Request) {
  const { type, id, raw = "", last = "", missing = [] } = await req.json();
  const def = await captureDef(type, id);
  if (!def) return NextResponse.json({ error: "no existe" }, { status: 404 });
  if (!hasAI()) return NextResponse.json({ mode: "local" });
  const miss = def.fields.filter(f => (missing as string[]).includes(f.k));
  const prompt = `Ayudas a una persona a contar su experiencia en VIDAS (cáncer de mama), en una conversación amable. Tema: ${def.topic}.
Saca de su último mensaje SOLO lo que diga de verdad. No deduzcas ni inventes.
Campos que faltan:
${miss.map(f => `- ${f.k}: ${f.q}${f.o ? ` Opciones: ${f.o.map(o => `"${o}"`).join(", ")}. Elige la opción que corresponda; si lo que cuenta no encaja en ninguna, pon "otra" y resúmelo en ${f.k}_libre.` : " Texto libre corto, con sus palabras."} Si dice que no lo sabe o no lo quiere decir, pon "skip".`).join("\n")}
Después escribe "siguiente": una pregunta breve y cálida (máximo 30 palabras) que pida 1 o 2 de los campos que sigan faltando, conectando con lo que ha contado. Si ya no falta nada, null.
Responde SOLO con JSON: {"campos":{"clave":"valor"},"siguiente":"..."}

Lo que ha contado antes: ${String(raw).slice(0, 1500)}
Su último mensaje: ${String(last).slice(0, 800)}`;
  try {
    const o = await askJSON<{ campos: Record<string, string>; siguiente: string | null }>(prompt);
    const vals: Record<string, string> = {}, free: Record<string, string> = {};
    for (const f of miss) {
      const v = o.campos?.[f.k]; if (v == null || v === "") continue;
      const s = String(v);
      if (s === "skip") { vals[f.k] = ""; continue; }
      if (f.o) { if (f.o.includes(s)) vals[f.k] = s; else if (s === "otra" && o.campos?.[f.k + "_libre"]) { vals[f.k] = ""; free[f.k] = String(o.campos[f.k + "_libre"]).slice(0, 200); } }
      else vals[f.k] = s.slice(0, 300);
    }
    return NextResponse.json({ vals, free, next: o.siguiente || null });
  } catch (e) { console.error("extract:", e); return NextResponse.json({ mode: "local" }); }
}
