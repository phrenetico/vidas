import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { run } from "@/lib/db";
const OK: Record<string, string> = { questions: "published", stories: "approved", answers: "approved", hospital_experiences: "approved", terms: "approved", consult_suggestions: "approved" };
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.redirect(new URL("/admin", req.url), 303);
  const f = await req.formData();
  const t = String(f.get("table")), id = Number(f.get("id")), act = String(f.get("act"));
  if (t === "contributors" && act === "verify") await run("UPDATE contributors SET verified=1 WHERE id=?", [id]);
  else if (OK[t]) {
    if (t === "terms" && f.get("definition")) await run("UPDATE terms SET definition=? WHERE id=?", [String(f.get("definition")).slice(0, 600), id]);
    await run(`UPDATE ${t} SET status=? WHERE id=?`, [act === "ok" ? OK[t] : "rejected", id]);
  }
  return NextResponse.redirect(new URL("/admin", req.url), 303);
}
