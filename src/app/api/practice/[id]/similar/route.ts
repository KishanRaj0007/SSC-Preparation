import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { usableWhere } from "@/lib/questions";
import { TEXT_UNVERIFIED, textOk } from "@/lib/text-status";

const body = z.object({ questionId: z.string(), count: z.number().int().min(1).max(5).default(2) });

/**
 * "Test me on 2 similar PYQs now": finds unseen questions of the same pattern (falling back to the same
 * chapter) and inserts them right after the current question in this session.
 */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const { id } = await ctx.params;
  const p = body.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const s = await db.practiceSession.findFirst({ where: { id, userId: user.id } });
  if (!s) return NextResponse.json({ error: "session not found" }, { status: 404 });
  const q = await db.question.findUnique({ where: { id: p.data.questionId }, select: { chapterId: true, subjectId: true, patterns: { select: { patternId: true } } } });
  if (!q) return NextResponse.json({ error: "not found" }, { status: 404 });
  const base = { AND: [usableWhere(), textOk(settingsOf(user).skipUnverified), { duplicateOfId: null, id: { notIn: s.questionIds }, states: { none: { userId: user.id, attempts: { gt: 0 } } } }] };
  const pick = async (extra: object, n: number, not: string[] = []) => {
    const rows = await db.question.findMany({ where: { AND: [base, extra, not.length ? { id: { notIn: not } } : {}] }, select: { id: true }, take: 60 });
    return rows.map((r) => r.id).sort(() => Math.random() - 0.5).slice(0, n);
  };
  let ids: string[] = [];
  let basis = "pattern";
  if (q.patterns.length) ids = await pick({ patterns: { some: { patternId: { in: q.patterns.map((x) => x.patternId) } } } }, p.data.count);
  if (ids.length < p.data.count && q.chapterId) { basis = ids.length ? "pattern + chapter" : "chapter"; ids = ids.concat(await pick({ chapterId: q.chapterId }, p.data.count - ids.length, ids)); }
  if (!ids.length) return NextResponse.json({ ids: [], basis: "none" });
  const pos = s.questionIds.indexOf(p.data.questionId);
  const next = [...s.questionIds.slice(0, pos + 1), ...ids, ...s.questionIds.slice(pos + 1)];
  await db.practiceSession.update({ where: { id }, data: { questionIds: next } });
  const unverified = (await db.question.findMany({ where: { AND: [{ id: { in: ids } }, TEXT_UNVERIFIED] }, select: { id: true } })).map((x) => x.id);
  return NextResponse.json({ ids, basis, unverified });
}
