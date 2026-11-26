import { NextResponse } from "next/server";
import { adminToken } from "@/lib/admin";
export async function POST(req: Request) {
  const f = await req.formData();
  const ok = !!process.env.ADMIN_PASSWORD && f.get("password") === process.env.ADMIN_PASSWORD;
  const res = NextResponse.redirect(new URL(ok ? "/admin" : "/admin?e=1", req.url), 303);
  if (ok) res.cookies.set("vidas_admin", adminToken(), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  return res;
}
