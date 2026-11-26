import { NextResponse } from "next/server";
import { one, run } from "@/lib/db";
import { captureDef } from "@/lib/capture";
import { CRISIS, norm } from "@/lib/agent";
/* Todo lo que aporta la gente entra como 'pending' y solo se publica tras moderarlo en /admin. */
const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const S = (v: unknown, n = 2000) => String(v ?? "").trim().slice(0, n);
async function contributor(email: string) {
  const ex = await one<{ id: number; role: string; verified: number; profession: string | null }>("SELECT id,role,verified,profession FROM contributors WHERE email=?", [email]);
  if (ex) return ex;
  const r = await run("INSERT INTO contributors(email,consent_at) VALUES(?,datetime('now'))", [email]);
  return { id: r.id, role: "paciente", verified: 0, profession: null };
}
export async function POST(req: Request) {
  const b = await req.json();
  const email = S(b.email, 200).toLowerCase();
  if (!MAIL.test(email) || b.consent !== true) return NextResponse.json({ error: "Falta el correo o el consentimiento." }, { status: 400 });
  const c = await contributor(email);
  const d = b.data || {};
  switch (b.type) {
    case "question": {
      const text = S(d.text, 600); if (text.length < 6) return NextResponse.json({ error: "Pregunta vacía" }, { status: 400 });
      const urgent = CRISIS.test(norm(text));
      const r = await run("INSERT INTO questions(moment_id,text,contributor_id,status) VALUES(?,?,?,?)", [S(d.mid, 30) || null, text, c.id, urgent ? "urgent" : "pending"]);
      return NextResponse.json({ ok: true, id: r.id, urgent });
    }
    case "story": {
      const def = await captureDef("story", S(d.mid, 30)); if (!def) return NextResponse.json({ error: "Momento no válido" }, { status: 400 });
      const answers: Record<string, string> = {}, free: Record<string, string> = {};
      for (const f of def.fields) { const v = S(d.vals?.[f.k], 300); if (f.o) { if (f.o.includes(v)) answers[f.k] = v; } else if (v) answers[f.k] = v; const fr = S(d.free?.[f.k], 200); if (fr) free[f.k] = fr; }
      const consult = answers.askc || null; delete answers.askc;
      const r = await run("INSERT INTO stories(moment_id,contributor_id,answers,free,consult_q,narrative) VALUES(?,?,?,?,?,?)", [S(d.mid, 30), c.id, JSON.stringify(answers), JSON.stringify(free), consult, S(d.narrative, 4000) || null]);
      if (consult) await run("INSERT INTO consult_suggestions(moment_id,text,who,contributor_id) VALUES(?,?,?,?)", [S(d.mid, 30), consult, "paciente", c.id]);
      return NextResponse.json({ ok: true, id: r.id });
    }
    case "answer": {
      const qid = Number(d.questionId); const text = S(d.text, 2000);
      const q = await one("SELECT id FROM questions WHERE id=? AND status='published'", [qid]);
      if (!q || text.length < 3) return NextResponse.json({ error: "Duda no válida" }, { status: 400 });
      const pro = d.who === "pro";
      if (pro && !(c.role === "pro" && c.verified)) return NextResponse.json({ error: "Para responder como profesional hay que verificar antes la colegiación." }, { status: 403 });
      const r = await run("INSERT INTO answers(question_id,contributor_id,who,profession,text) VALUES(?,?,?,?,?)", [qid, c.id, pro ? "pro" : "paciente", pro ? c.profession : null, text]);
      return NextResponse.json({ ok: true, id: r.id });
    }
    case "hospital": {
      const def = await captureDef("hosp", S(d.hospitalId, 40)); if (!def) return NextResponse.json({ error: "Hospital no válido" }, { status: 400 });
      const answers: Record<string, string> = {};
      for (const f of def.fields) { const v = S(d.vals?.[f.k], 300) || S(d.free?.[f.k], 200); if (v) answers[f.k] = v; }
      const comment = answers.com || null; delete answers.com;
      const r = await run("INSERT INTO hospital_experiences(hospital_id,contributor_id,answers,comment) VALUES(?,?,?,?)", [S(d.hospitalId, 40), c.id, JSON.stringify(answers), comment]);
      return NextResponse.json({ ok: true, id: r.id });
    }
    case "consult": case "term": {
      const text = S(d.text, 300); if (text.length < 2) return NextResponse.json({ error: "Vacío" }, { status: 400 });
      const r = b.type === "consult"
        ? await run("INSERT INTO consult_suggestions(moment_id,text,who,contributor_id) VALUES(?,?,?,?)", [S(d.mid, 30), text, c.role === "pro" && c.verified ? "pro" : "paciente", c.id])
        : await run("INSERT INTO terms(moment_id,term,definition,origin,contributor_id) VALUES(?,?,?,?,?)", [S(d.mid, 30) || null, text, "", "paciente", c.id]);
      return NextResponse.json({ ok: true, id: r.id });
    }
  }
  return NextResponse.json({ error: "Tipo no válido" }, { status: 400 });
}
