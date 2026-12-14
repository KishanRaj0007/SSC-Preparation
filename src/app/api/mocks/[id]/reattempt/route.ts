import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { MockConfig, MockResult, sectionLayout } from "@/lib/mock";

const body = z.object({ answers: z.record(z.string(), z.string().max(4).nullable()) });

/** Stores the untimed second pass. It is not recorded as attempts, so revision and the score are unaffected. */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const { id } = await ctx.params;
  const p = body.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const m = await db.mockAttempt.findFirst({ where: { id, userId: user.id } });
  if (!m?.result) return NextResponse.json({ error: "not found" }, { status: 404 });
  const res = m.result as unknown as MockResult;
  const allowed = new Set(res.perQuestion.filter((x) => x.status !== "correct").map((x) => x.id));
  const answers = Object.fromEntries(Object.entries(p.data.answers).filter(([k]) => allowed.has(k)));
  const qs = await db.question.findMany({ where: { id: { in: Object.keys(answers) } }, select: { id: true, correctKey: true, subject: { select: { code: true } } } });
  const cfg = m.config as unknown as MockConfig;
  const layout = sectionLayout(cfg, m.questionIds, (x) => qs.find((q) => q.id === x)?.subject.code);
  const secOf = (qid: string) => layout.find((l) => l.ids.includes(qid))?.sec;
  let correct = 0, recovered = 0;
  const responses = (m.responses ?? {}) as Record<string, { key: string | null }>;
  for (const q of qs) {
    if (answers[q.id] && answers[q.id] === q.correctKey) {
      correct++;
      const sec = secOf(q.id);
      // a skipped question would have gained +marks; a wrong one would also have avoided the penalty
      recovered += (sec?.marks ?? 0) + (responses[q.id]?.key ? sec?.negative ?? 0 : 0);
    }
  }
  const tried = Object.values(answers).filter(Boolean).length;
  await db.mockAttempt.update({ where: { id }, data: { reattempt: { answers, correct, tried, recovered } as Prisma.InputJsonValue } });
  return NextResponse.json({ ok: true });
}
