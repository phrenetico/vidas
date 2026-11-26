import { NextResponse } from "next/server";
import { all } from "@/lib/db";
export async function GET() {
  return NextResponse.json(await all("SELECT m.id,m.title FROM moments m WHERE EXISTS(SELECT 1 FROM moment_questions q WHERE q.moment_id=m.id) ORDER BY m.ord"));
}
