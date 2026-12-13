import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { dayKey } from "@/lib/practice";
import { scheduleRecall } from "@/lib/srs";

const schema = z.object({ type: z.enum(["theory", "card"]), id: z.string(), result: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]), seconds: z.number().min(0).max(3600).default(0) });

/** Grades a theory recall or flashcard review (0 forgot · 1 hard · 2 good · 3 easy) and schedules the next one. */
export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const p = schema.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: p.error.issues[0].message }, { status: 400 });
  const { type, id, result, seconds } = p.data;
  const now = new Date();
  const ladder = settingsOf(user).intervals;
  let dueAt: Date;
  if (type === "theory") {
    const key = { userId_theoryId: { userId: user.id, theoryId: id } };
    const prev = await db.theoryState.findUnique({ where: key });
    const next = scheduleRecall({ stage: prev?.stage ?? 0, ease: prev?.ease ?? 2.5, lapses: prev?.forgot ?? 0 }, result, now, ladder);
    dueAt = next.dueAt;
    const data = { stage: next.stage, ease: next.ease, dueAt, lastReviewedAt: now, lastResult: result, reviews: (prev?.reviews ?? 0) + 1, forgot: (prev?.forgot ?? 0) + (result === 0 ? 1 : 0) };
    await db.theoryState.upsert({ where: key, create: { userId: user.id, theoryId: id, ...data }, update: data });
  } else {
    const c = await db.flashcard.findFirst({ where: { id, userId: user.id } });
    if (!c) return NextResponse.json({ error: "not found" }, { status: 404 });
    const next = scheduleRecall({ stage: c.stage, ease: c.ease, lapses: c.lapses }, result, now, ladder);
    dueAt = next.dueAt;
    await db.flashcard.update({ where: { id }, data: { stage: next.stage, ease: next.ease, lapses: next.lapses, dueAt, reviews: c.reviews + 1, lastReviewedAt: now } });
  }
  if (seconds > 0) await db.studyLog.create({ data: { userId: user.id, day: dayKey(now), minutes: seconds / 60, source: type === "theory" ? "theory" : "revision" } });
  return NextResponse.json({ ok: true, dueAt });
}
