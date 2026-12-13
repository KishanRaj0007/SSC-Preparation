import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { submitMock } from "@/lib/mock";

const resp = z.record(z.string(), z.object({ key: z.string().max(4).nullable(), timeMs: z.number().int().min(0).max(36e6), marked: z.boolean(), visited: z.boolean() }));
const body = z.object({ responses: resp, submit: z.boolean().default(false) });

/** Autosave (submit=false) or final submission. Late saves after the deadline are converted to a submit. */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const { id } = await ctx.params;
  const p = body.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: p.error.issues[0].message }, { status: 400 });
  const mock = await db.mockAttempt.findFirst({ where: { id, userId: user.id } });
  if (!mock) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (mock.submittedAt) return NextResponse.json({ ok: true, submitted: true });
  // only keep responses for questions that belong to this mock
  const responses = Object.fromEntries(Object.entries(p.data.responses).filter(([k]) => mock.questionIds.includes(k)));
  const late = Date.now() > mock.deadlineAt.getTime() + 60_000;
  if (p.data.submit || late) {
    await submitMock(user, id, responses);
    return NextResponse.json({ ok: true, submitted: true });
  }
  await db.mockAttempt.update({ where: { id }, data: { responses: responses as Prisma.InputJsonValue } });
  return NextResponse.json({ ok: true, submitted: false });
}
