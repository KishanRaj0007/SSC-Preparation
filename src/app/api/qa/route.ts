import { ErrorCategory } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("error"), questionId: z.string(), category: z.nativeEnum(ErrorCategory), note: z.string().max(2000).default(""), attemptId: z.string().optional() }),
  z.object({ action: z.literal("note"), questionId: z.string(), body: z.string().max(20000) }),
  z.object({ action: z.literal("bookmark"), questionId: z.string() }),
  z.object({ action: z.literal("flashcard"), questionId: z.string() }),
  z.object({ action: z.literal("suspend"), questionId: z.string() }),
  z.object({ action: z.literal("due-now"), questionId: z.string() }),
]);

/** Small per-question actions used by the practice player and question pages. */
export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const p = schema.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: p.error.issues[0].message }, { status: 400 });
  const d = p.data;
  const key = { userId_questionId: { userId: user.id, questionId: d.questionId } };
  switch (d.action) {
    case "error": {
      const last = d.attemptId ?? (await db.attempt.findFirst({ where: { userId: user.id, questionId: d.questionId }, orderBy: { createdAt: "desc" } }))?.id;
      const e = await db.errorEntry.create({ data: { userId: user.id, questionId: d.questionId, attemptId: last, category: d.category, remember: d.note } });
      return NextResponse.json({ ok: true, id: e.id });
    }
    case "note": {
      const existing = await db.note.findFirst({ where: { userId: user.id, questionId: d.questionId, kind: "question" } });
      if (existing) await db.note.update({ where: { id: existing.id }, data: { body: d.body } });
      else await db.note.create({ data: { userId: user.id, questionId: d.questionId, kind: "question", body: d.body, title: "Question note" } });
      return NextResponse.json({ ok: true });
    }
    case "bookmark": {
      const s = await db.questionState.findUnique({ where: key });
      const bookmarked = !s?.bookmarked;
      await db.questionState.upsert({ where: key, create: { userId: user.id, questionId: d.questionId, bookmarked }, update: { bookmarked } });
      return NextResponse.json({ ok: true, bookmarked });
    }
    case "suspend": {
      const s = await db.questionState.findUnique({ where: key });
      await db.questionState.upsert({ where: key, create: { userId: user.id, questionId: d.questionId, suspended: true }, update: { suspended: !s?.suspended } });
      return NextResponse.json({ ok: true });
    }
    case "due-now": {
      await db.questionState.upsert({ where: key, create: { userId: user.id, questionId: d.questionId, dueAt: new Date(), manualDue: true }, update: { dueAt: new Date(), manualDue: true, suspended: false } });
      return NextResponse.json({ ok: true });
    }
    case "flashcard": {
      const q = await db.question.findUniqueOrThrow({ where: { id: d.questionId }, include: { subject: true } });
      const opts = q.options as { key: string; text: string }[];
      const ans = opts.find((o) => o.key === q.correctKey);
      const deck = q.subject.code === "GA" ? "GA facts" : q.subject.code === "ENGLISH" ? "Vocabulary & rules" : q.subject.code === "MATH" ? "Maths" : "Reasoning";
      const back = `**${ans ? ans.text : "(answer key unknown)"}**\n\n${(q.solution ?? "").slice(0, 600)}`;
      await db.flashcard.create({ data: { userId: user.id, questionId: q.id, deck, front: q.text, back } });
      return NextResponse.json({ ok: true });
    }
  }
}
