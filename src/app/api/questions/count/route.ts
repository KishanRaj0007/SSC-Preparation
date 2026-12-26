import { NextRequest, NextResponse } from "next/server";
import { apiUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { TEXT_UNVERIFIED } from "@/lib/text-status";
import { buildWhere, parseFilter, usableWhere } from "@/lib/questions";

/** Live match count for a filter form. Counts only answerable questions unless ?all=1 (question bank). */
export async function GET(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const sp = req.nextUrl.searchParams;
  const f = parseFilter(sp);
  const every = { AND: [await buildWhere(user.id, f), usableWhere(f.upsolve || sp.get("all") === "1" || f.verification === "unresolved" || f.verification === "answer_missing")] };
  // the unverified ones are always reported; they leave the count only when "Hide unverified questions" is on
  const [total, unverified] = await Promise.all([db.question.count({ where: every }), db.question.count({ where: { AND: [every, TEXT_UNVERIFIED] } })]);
  const skipped = settingsOf(user).skipUnverified && f.verification !== "needs_review" && f.verification !== "text_unverified";
  return NextResponse.json({ count: skipped ? total - unverified : total, unverified, skipped });
}
