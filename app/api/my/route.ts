import { NextResponse } from "next/server";
import { all } from "@/lib/db";
/* «Tus dudas»: estado de las dudas que este navegador ha enviado (guarda sus id). Solo devuelve el texto y el estado. */
export async function POST(req: Request) {
  const { ids = [] } = await req.json();
  const I = (ids as unknown[]).map(Number).filter(n => Number.isInteger(n) && n > 0).slice(0, 50);
  if (!I.length) return NextResponse.json([]);
  const Q = await all<{ id: number; text: string; status: string; n: number }>(`SELECT q.id,q.text,q.status,CAST((SELECT COUNT(*) FROM answers a WHERE a.question_id=q.id AND a.status='approved') AS INTEGER) AS n FROM questions q WHERE q.id IN (${I.map(() => "?").join(",")}) ORDER BY q.id DESC`, I);
  return NextResponse.json(Q.map(q => ({ text: q.text, label: q.status === "urgent" ? "Revisión urgente" : q.status === "pending" ? "En revisión" : q.status === "rejected" ? "No publicada" : Number(q.n) ? "Respondida" : "Pendiente de respuesta" })));
}
