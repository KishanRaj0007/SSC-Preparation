import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildWhere, parseFilter, usableWhere } from "@/lib/questions";

/** Live match count for a filter form. Counts only answerable questions unless ?all=1 (question bank). */
export async function GET(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const sp = req.nextUrl.searchParams;
  const f = parseFilter(sp);
  const where = { AND: [await buildWhere(user.id, f), usableWhere(sp.get("all") === "1" || f.verification === "unresolved" || f.verification === "answer_missing")] };
  return NextResponse.json({ count: await db.question.count({ where }) });
}
