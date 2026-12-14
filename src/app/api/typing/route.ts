import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { dayKey } from "@/lib/practice";

const body = z.object({
  seconds: z.number().int().min(1).max(3600), keystrokes: z.number().int().min(0).max(100000), words: z.number().int().min(0).max(20000),
  errors: z.number().int().min(0).max(20000), accuracy: z.number().min(0).max(1), passage: z.string().max(400), mockAttemptId: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const p = body.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const mockAttemptId = p.data.mockAttemptId && (await db.mockAttempt.count({ where: { id: p.data.mockAttemptId, userId: user.id } })) ? p.data.mockAttemptId : null;
  await db.typingResult.create({ data: { userId: user.id, ...p.data, mockAttemptId } });
  await db.studyLog.create({ data: { userId: user.id, day: dayKey(), subject: "COMPUTER", minutes: p.data.seconds / 60, source: "typing" } });
  return NextResponse.json({ ok: true });
}
