import { ErrorCategory } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";



const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("error"), questionId: z.string(), category: z.nativeEnum(ErrorCategory), note: z.string().max(2000).default(""),
    remember: z.string().max(2000).optional(), trap: z.string().max(1000).optional(), severity: z.enum(["red", "yellow", "green"]).optional(),
    attemptId: z.string().optional(), origin: z.string().max(20).optional(),
  }),
  z.object({ action: z.literal("note"), questionId: z.string(), body: z.string().max(20000) }),
  z.object({ action: z.literal("bookmark"), questionId: z.string(), tags: z.array(z.string().max(40)).max(10).optional() }),
  z.object({ action: z.literal("flashcard"), questionId: z.string() }),
  z.object({ action: z.literal("suspend"), questionId: z.string() }),
  z.object({ action: z.literal("due-now"), questionId: z.string() }),
  z.object({ action: z.literal("bank"), questionId: z.string() }), // add to the long-term revision bank (60-day loop)
  z.object({ action: z.literal("retire"), questionId: z.string() }), // mastered: leave revision for good (undo with the same action)
  z.object({ action: z.literal("long-method"), questionId: z.string() }), // solved, but the long way: queue for the speed drill
]);

/** Small per-question actions used by the practice player, revision, mocks and question pages. */
export async function POST(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const p = schema.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: p.error.issues[0].message }, { status: 400 });
  const d = p.data;
  const key = { userId_questionId: { userId: user.id, questionId: d.questionId } };
  switch (d.action) {
    case "error": {
      // one entry per question: re-tagging updates the reason instead of creating duplicates
      const last = d.attemptId ?? (await db.attempt.findFirst({ where: { userId: user.id, questionId: d.questionId }, orderBy: { createdAt: "desc" } }))?.id;
      const data = {
        category: d.category, note: d.note, ...(d.remember != null ? { remember: d.remember } : {}), ...(d.trap != null ? { trap: d.trap } : {}),
        ...(d.severity ? { severity: d.severity } : {}),
      };
      const e = await db.errorEntry.upsert({
        where: key,
        create: { userId: user.id, questionId: d.questionId, attemptId: last, origin: d.origin ?? "manual", severity: d.severity ?? "yellow", ...data },
        update: { ...data, resolved: false, resolvedAt: null },
      });
      return NextResponse.json({ ok: true, id: e.id });
    }
    case "note": {
      const existing = await db.note.findFirst({ where: { userId: user.id, questionId: d.questionId, kind: "question" } });
      const q = await db.question.findUnique({ where: { id: d.questionId }, select: { chapterId: true, subject: { select: { code: true } } } });
      if (existing) await db.note.update({ where: { id: existing.id }, data: { body: d.body } });
      else await db.note.create({ data: { userId: user.id, questionId: d.questionId, kind: "question", body: d.body, title: "Question note", subject: q?.subject.code, chapterId: q?.chapterId } });
      return NextResponse.json({ ok: true });
    }
    case "bookmark": {
      const s = await db.questionState.findUnique({ where: key });
      // with tags: set them (bookmark on if any tag); without: toggle
      const bookmarked = d.tags ? d.tags.length > 0 || !!s?.bookmarked : !s?.bookmarked;
      const bookmarkTags = d.tags ?? (bookmarked ? s?.bookmarkTags ?? [] : []);
      await db.questionState.upsert({ where: key, create: { userId: user.id, questionId: d.questionId, bookmarked, bookmarkTags }, update: { bookmarked, bookmarkTags } });
      return NextResponse.json({ ok: true, bookmarked, tags: bookmarkTags });
    }
    case "suspend": {
      const s = await db.questionState.findUnique({ where: key });
      await db.questionState.upsert({ where: key, create: { userId: user.id, questionId: d.questionId, suspended: true }, update: { suspended: !s?.suspended } });
      return NextResponse.json({ ok: true });
    }
    case "due-now": {
      await db.questionState.upsert({ where: key, create: { userId: user.id, questionId: d.questionId, dueAt: new Date(), manualDue: true }, update: { dueAt: new Date(), manualDue: true, suspended: false, retiredAt: null } });
      return NextResponse.json({ ok: true });
    }
    case "bank": {
      const ladder = settingsOf(user).intervals;
      const gap = ladder[ladder.length - 1];
      const dueAt = new Date(Date.now() + gap * 864e5);
      await db.questionState.upsert({
        where: key,
        create: { userId: user.id, questionId: d.questionId, inBank: true, stage: ladder.length, intervalDays: gap, dueAt },
        update: { inBank: true, stage: ladder.length, intervalDays: gap, dueAt, suspended: false, retiredAt: null },
      });
      return NextResponse.json({ ok: true, dueAt });
    }
    case "retire": {
      const s = await db.questionState.findUnique({ where: key });
      const retire = !s?.retiredAt;
      await db.questionState.upsert({
        where: key,
        create: { userId: user.id, questionId: d.questionId, retiredAt: new Date(), suspended: true, mastered: true },
        update: retire ? { retiredAt: new Date(), suspended: true, mastered: true } : { retiredAt: null, suspended: false, dueAt: new Date() },
      });
      return NextResponse.json({ ok: true, retired: retire });
    }
    case "long-method": {
      const s = await db.questionState.findUnique({ where: key });
      const on = !s?.longMethod;
      await db.questionState.upsert({ where: key, create: { userId: user.id, questionId: d.questionId, longMethod: true, needsSpeed: true }, update: { longMethod: on, needsSpeed: on || !!s?.needsSpeed } });
      return NextResponse.json({ ok: true, longMethod: on });
    }
    case "flashcard": {
      const q = await db.question.findUniqueOrThrow({ where: { id: d.questionId }, include: { subject: true } });
      const opts = q.options as { key: string; text: string }[];
      const ans = opts.find((o) => o.key === q.correctKey);
      const deck = { GA: "GA facts", ENGLISH: "Vocabulary & rules", MATH: "Maths", REASONING: "Reasoning", COMPUTER: "Computer" }[q.subject.code];
      const err = await db.errorEntry.findUnique({ where: key, select: { remember: true, trap: true } });
      const fix = err?.remember ? `\n\n**My fix:** ${err.remember}` : "";
      const trap = err?.trap ? `\n\n**Trap:** ${err.trap}` : "";
      const back = `**${ans ? ans.text : "(answer key unknown)"}**${fix}${trap}\n\n${(q.solution ?? "").slice(0, 600)}`;
      await db.flashcard.create({ data: { userId: user.id, questionId: q.id, deck, subject: q.subject.code, chapterId: q.chapterId, front: q.text, back } });
      return NextResponse.json({ ok: true });
    }
  }
}
