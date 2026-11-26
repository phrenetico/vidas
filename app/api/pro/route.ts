import { NextResponse } from "next/server";
import { one, run } from "@/lib/db";
/* Alta de profesional: queda sin verificar hasta que se compruebe la colegiación en /admin. */
export async function POST(req: Request) {
  const f = await req.formData();
  const email = String(f.get("email") || "").trim().toLowerCase(), prof = String(f.get("profession") || ""), lic = String(f.get("license") || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !prof || !lic || f.get("consent") !== "on") return NextResponse.redirect(new URL("/profesionales?e=1", req.url), 303);
  const ex = await one<{ id: number }>("SELECT id FROM contributors WHERE email=?", [email]);
  if (ex) await run("UPDATE contributors SET role='pro',profession=?,license=? WHERE id=?", [prof, lic, ex.id]);
  else await run("INSERT INTO contributors(email,consent_at,role,profession,license) VALUES(?,datetime('now'),'pro',?,?)", [email, prof, lic]);
  return NextResponse.redirect(new URL("/profesionales?ok=1", req.url), 303);
}
