import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { recordAttempt } from "@/lib/practice";
import { solutionSelect } from "@/lib/questions";

const schema = z.object({
  questionId: z.string().min(1),
  sessionId: z.string().nullish(),
  selectedKey: z.string().max(2).nullable(),
  timeMs: z.number().int().min(0).max(3_600_000),
  confidence: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  guessed: z.boolean(),
  hintUsed: z.boolean(),
  position: z.number().int().min(0).optional(),
});

export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const d = parsed.data;
  let mode = "practice";
  if (d.sessionId) {
    const s = await db.practiceSession.findFirst({ where: { id: d.sessionId, userId: user.id } });
    if (!s) return NextResponse.json({ error: "session not found" }, { status: 404 });
    if (d.position != null) await db.practiceSession.update({ where: { id: s.id }, data: { position: d.position } });
    mode = s.mode === "revision" ? "revision" : s.mode === "speed" ? "speed" : s.mode === "errors" ? "revision" : "practice";
  }
  const res = await recordAttempt(user, { ...d, mode });
  const solution = await db.question.findUnique({ where: { id: d.questionId }, select: solutionSelect });
  return NextResponse.json({
    attemptId: res.attempt.id,
    attemptNo: res.attempt.attemptNo,
    correct: res.correct,
    outcome: res.outcome && { grade: res.outcome.grade, color: res.outcome.color, dueAt: res.outcome.dueAt, intervalDays: res.outcome.intervalDays, needsSpeed: res.outcome.needsSpeed, mastered: res.outcome.mastered },
    solution,
    error: res.error,
    targetMs: res.targetMs,
  });
}
