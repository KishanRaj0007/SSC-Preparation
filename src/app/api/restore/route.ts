import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";

type Row = Record<string, unknown>;
const HUMAN = ["VERIFIED", "VERIFIED_PDF"];

/**
 * Restores a backup (merge by id — never deletes) or imports solutions drafted with an external AI tool:
 *   [{ "code": "GA-01-T1-0042", "solution": "...", "shortMethod": "...", "answer": "2" }]
 * Imported solutions are marked GENERATED / origin "ai" and never overwrite human-verified ones.
 */
export async function POST(req: NextRequest) {
  const user = await apiUser();
  const back = (q: string) => NextResponse.redirect(new URL(`/settings?${q}`, req.url), 303);
  if (!user) return NextResponse.redirect(new URL("/login", req.url), 303);
  let data: unknown;
  try {
    const file = (await req.formData()).get("file");
    if (!(file instanceof File) || file.size > 200 * 1024 ** 2) return back("error=Choose%20a%20JSON%20file%20under%20200%20MB");
    data = JSON.parse(await file.text());
  } catch {
    return back("error=That%20file%20is%20not%20valid%20JSON");
  }

  if (Array.isArray(data)) {
    if (user.role !== "OWNER") return back("error=Only%20the%20owner%20can%20import%20solutions");
    let n = 0, skipped = 0;
    for (const r of data as Row[]) {
      if (typeof r.code !== "string" || typeof r.solution !== "string") { skipped++; continue; }
      const q = await db.question.findUnique({ where: { code: r.code } });
      if (!q || HUMAN.includes(q.solutionStatus) || q.solutionOrigin === "manual" || q.solutionOrigin === "pdf") { skipped++; continue; }
      const ans = typeof r.answer === "string" ? r.answer : null;
      const disagrees = ans && q.correctKey && ans !== q.correctKey;
      await db.question.update({
        where: { id: q.id },
        data: {
          solution: r.solution, shortMethod: typeof r.shortMethod === "string" ? r.shortMethod : q.shortMethod, solutionOrigin: "ai", solutionStatus: disagrees ? "NEEDS_REVIEW" : "GENERATED",
          ...(disagrees ? { reviewNote: `Imported solution says (${ans}) but stored key is (${q.correctKey})` } : {}),
          ...(!q.correctKey && ans ? { correctKey: ans, answerStatus: "GENERATED" } : {}),
        },
      });
      n++;
    }
    return back(`restored=${encodeURIComponent(`${n} solutions imported, ${skipped} skipped`)}`);
  }

  const b = data as Row;
  if (b?.format !== "ssc-prep-backup") return back("error=Not%20a%20backup%20file%20from%20this%20app");
  const me = { userId: user.id };
  const arr = (k: string) => (Array.isArray(b[k]) ? (b[k] as Row[]) : []);
  const qids = new Set((await db.question.findMany({ select: { id: true } })).map((q) => q.id));
  const hasQ = (r: Row) => qids.has(String(r.questionId));
  const strip = (r: Row, ...drop: string[]) => Object.fromEntries(Object.entries(r).filter(([k]) => !drop.includes(k)));
  const report: string[] = [];
  const many = async <T,>(label: string, rows: Row[], fn: (rows: Row[]) => Promise<{ count: number }>) => {
    const r = await fn(rows);
    report.push(`${label} ${r.count}`);
    return r as unknown as T;
  };
  try {
    await many("sessions", arr("practiceSessions"), (r) => db.practiceSession.createMany({ data: r.map((x) => ({ ...(x as Prisma.PracticeSessionCreateManyInput), ...me, filters: (x.filters ?? {}) as Prisma.InputJsonValue })), skipDuplicates: true }));
    await many("attempts", arr("attempts").filter(hasQ), (r) => db.attempt.createMany({ data: r.map((x) => ({ ...(x as Prisma.AttemptCreateManyInput), ...me })), skipDuplicates: true }));
    await many("errors", arr("errors").filter(hasQ), (r) => db.errorEntry.createMany({ data: r.map((x) => ({ ...(x as Prisma.ErrorEntryCreateManyInput), ...me })), skipDuplicates: true }));
    await many("notes", arr("notes"), (r) => db.note.createMany({ data: r.map((x) => ({ ...(x as Prisma.NoteCreateManyInput), ...me, questionId: x.questionId && qids.has(String(x.questionId)) ? String(x.questionId) : null, patternId: null, chapterId: null })), skipDuplicates: true }));
    await many("flashcards", arr("flashcards"), (r) => db.flashcard.createMany({ data: r.map((x) => ({ ...(x as Prisma.FlashcardCreateManyInput), ...me, questionId: x.questionId && qids.has(String(x.questionId)) ? String(x.questionId) : null, theoryId: null })), skipDuplicates: true }));
    await many("tasks", arr("planTasks"), (r) => db.planTask.createMany({ data: r.map((x) => ({ ...(x as Prisma.PlanTaskCreateManyInput), ...me })), skipDuplicates: true }));
    await many("study logs", arr("studyLogs"), (r) => db.studyLog.createMany({ data: r.map((x) => ({ ...(x as Prisma.StudyLogCreateManyInput), ...me })), skipDuplicates: true }));
    await many("mocks", arr("mockAttempts"), (r) => db.mockAttempt.createMany({ data: r.map((x) => ({ ...(strip(x, "templateId") as Prisma.MockAttemptCreateManyInput), ...me, config: x.config as Prisma.InputJsonValue, responses: (x.responses ?? {}) as Prisma.InputJsonValue, result: (x.result ?? undefined) as Prisma.InputJsonValue })), skipDuplicates: true }));
    const tids = new Set((await db.theoryItem.findMany({ select: { id: true } })).map((t) => t.id));
    await many("theory recall", arr("theoryStates").filter((t) => tids.has(String(t.theoryId))), (r) => db.theoryState.createMany({ data: r.map((x) => ({ ...(x as Prisma.TheoryStateCreateManyInput), ...me })), skipDuplicates: true }));
    // learning state: keep whichever copy has more attempts
    let st = 0;
    for (const s of arr("questionStates").filter(hasQ)) {
      const cur = await db.questionState.findUnique({ where: { userId_questionId: { userId: user.id, questionId: String(s.questionId) } } });
      if (cur && cur.attempts >= Number(s.attempts ?? 0)) continue;
      const data = { ...(strip(s, "userId", "questionId", "updatedAt") as Prisma.QuestionStateUncheckedUpdateInput) };
      await db.questionState.upsert({ where: { userId_questionId: { userId: user.id, questionId: String(s.questionId) } }, create: { ...(data as object), userId: user.id, questionId: String(s.questionId) } as Prisma.QuestionStateUncheckedCreateInput, update: data });
      st++;
    }
    report.push(`progress ${st}`);
    for (const c of arr("collections")) {
      const col = await db.collection.upsert({ where: { id: String(c.id) }, create: { id: String(c.id), name: String(c.name), userId: user.id }, update: {} });
      const items = (Array.isArray(c.items) ? (c.items as Row[]) : []).filter(hasQ);
      await db.collectionItem.createMany({ data: items.map((i) => ({ collectionId: col.id, questionId: String(i.questionId) })), skipDuplicates: true });
    }
    if (user.role === "OWNER") {
      let qe = 0;
      for (const q of arr("questionEdits")) {
        const ex = await db.question.findUnique({ where: { code: String(q.code) } });
        if (!ex) continue;
        await db.question.update({ where: { id: ex.id }, data: strip(q, "code") as Prisma.QuestionUpdateInput });
        qe++;
      }
      report.push(`bank edits ${qe}`);
    }
    if (b.user && typeof b.user === "object" && (b.user as Row).settings) await db.user.update({ where: { id: user.id }, data: { settings: (b.user as Row).settings as Prisma.InputJsonValue } });
  } catch (e) {
    return back(`error=${encodeURIComponent(`Restore stopped: ${(e as Error).message.slice(0, 200)}. Items before this point were restored.`)}`);
  }
  return back(`restored=${encodeURIComponent(report.join(", "))}`);
}
