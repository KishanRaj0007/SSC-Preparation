import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { RESTORE_SECTIONS } from "@/lib/constants";
import { db } from "@/lib/db";

type Row = Record<string, unknown>;
const HUMAN = ["VERIFIED", "VERIFIED_PDF"];

type Section = (typeof RESTORE_SECTIONS)[number];
const SECTIONS = RESTORE_SECTIONS;

/**
 * Restores a backup (merge by id, never deletes) or imports solutions drafted with an external AI tool:
 *   [{ "code": "GA-01-T1-0042", "solution": "...", "shortMethod": "...", "answer": "2" }]
 * Imported solutions are marked GENERATED / origin "ai" and never overwrite human-verified ones.
 *
 * Form fields: file, dryRun=1 (report only, change nothing), section=<name> (repeatable; default all except
 * settings), protect=1 (Protect Verified Records: never overwrite verified bank questions, mastered progress
 * or your current settings). With ?json=1 the answer is JSON (used by the Settings page); otherwise a redirect.
 */
export async function POST(req: NextRequest) {
  const user = await apiUser();
  const asJson = req.nextUrl.searchParams.get("json") === "1";
  const reply = (ok: boolean, msg: string, extra: object = {}) => asJson
    ? NextResponse.json({ ok, message: msg, ...extra }, { status: ok ? 200 : 400 })
    : NextResponse.redirect(new URL(`/settings?${ok ? "restored" : "error"}=${encodeURIComponent(msg)}`, req.url), 303);
  if (!user) return asJson ? NextResponse.json({ ok: false, message: "unauthorised" }, { status: 401 }) : NextResponse.redirect(new URL("/login", req.url), 303);

  let data: unknown;
  let form: FormData;
  try {
    form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size > 200 * 1024 ** 2) return reply(false, "Choose a JSON file under 200 MB");
    data = JSON.parse(await file.text());
  } catch {
    return reply(false, "That file is not valid JSON");
  }
  const dryRun = form.get("dryRun") === "1";
  const protect = form.get("protect") === "1";
  const chosen = form.getAll("section").map(String).filter((s): s is Section => (SECTIONS as readonly string[]).includes(s));
  const want = (s: Section) => (chosen.length ? chosen.includes(s) : s !== "settings");

  if (Array.isArray(data)) {
    if (user.role !== "OWNER") return reply(false, "Only the owner can import solutions");
    let n = 0, skipped = 0;
    for (const r of data as Row[]) {
      if (typeof r.code !== "string" || typeof r.solution !== "string") { skipped++; continue; }
      const q = await db.question.findUnique({ where: { code: r.code } });
      if (!q || HUMAN.includes(q.solutionStatus) || q.solutionOrigin === "manual" || q.solutionOrigin === "pdf") { skipped++; continue; }
      n++;
      if (dryRun) continue;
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
    }
    return reply(true, `${dryRun ? "Dry run: would import" : "Imported"} ${n} solutions, ${skipped} skipped`, { kind: "solutions", imported: n, skipped });
  }

  const b = data as Row;
  if (b?.format !== "ssc-prep-backup") return reply(false, "Not a backup file from this app");
  const me = { userId: user.id };
  const arr = (k: string) => (Array.isArray(b[k]) ? (b[k] as Row[]) : []);
  const qids = new Set((await db.question.findMany({ select: { id: true } })).map((q) => q.id));
  const chIds = new Set((await db.chapter.findMany({ select: { id: true } })).map((c) => c.id));
  const hasQ = (r: Row) => qids.has(String(r.questionId));
  const strip = (r: Row, ...drop: string[]) => Object.fromEntries(Object.entries(r).filter(([k]) => !drop.includes(k)));

  // existing ids per table (for the diff preview)
  const existing = async (model: { findMany: (a: { where: { id: { in: string[] } }; select: { id: true } }) => Promise<{ id: string }[]> }, rows: Row[]) => {
    const ids = rows.map((r) => String(r.id));
    let n = 0;
    for (let i = 0; i < ids.length; i += 5000) n += (await model.findMany({ where: { id: { in: ids.slice(i, i + 5000) } }, select: { id: true } })).length;
    return n;
  };
  type Diff = { section: Section; label: string; inFile: number; add: number; skip: number; note?: string };
  const diff: Diff[] = [];
  const plan = async (section: Section, label: string, rows: Row[], model: Parameters<typeof existing>[0], note?: string) => {
    const ex = await existing(model, rows);
    diff.push({ section, label, inFile: rows.length, add: rows.length - ex, skip: ex, note });
  };

  const sessions = arr("practiceSessions"), attempts = arr("attempts").filter(hasQ), errors = arr("errors").filter(hasQ), notes = arr("notes"), cards = arr("flashcards");
  const tasks = arr("planTasks"), routines = arr("planRoutines"), logs = arr("studyLogs"), mocks = arr("mockAttempts"), typing = arr("typingResults"), templates = arr("myTemplates");
  const tids = new Set((await db.theoryItem.findMany({ select: { id: true } })).map((t) => t.id));
  const tstates = arr("theoryStates").filter((t) => tids.has(String(t.theoryId)));
  const states = arr("questionStates").filter(hasQ);
  const cols = arr("collections");
  const goalPlan = arr("goalPlan"), goalDays = arr("goalDays");

  if (dryRun) {
    await plan("sessions", "Practice sessions", sessions, db.practiceSession as never);
    await plan("attempts", "Attempts", attempts, db.attempt as never, arr("attempts").length - attempts.length ? `${arr("attempts").length - attempts.length} refer to questions not in this bank` : undefined);
    await plan("errors", "Error notebook", errors, db.errorEntry as never, "existing entries are kept as they are");
    await plan("notes", "Notes", notes, db.note as never);
    await plan("flashcards", "Flashcards", cards, db.flashcard as never);
    await plan("tasks", "Planner tasks", tasks, db.planTask as never);
    await plan("routines", "Routines", routines, db.planRoutine as never);
    const haveDays = await db.$queryRaw<{ n: number }[]>`SELECT count(*)::int n FROM "GoalDay" WHERE "userId"=${user.id} AND day::text IN (${Prisma.join(["", ...goalDays.map((d) => String(d.day).slice(0, 10))])})`;
    diff.push({ section: "tasks", label: "Goal Tracker days", inFile: goalDays.length, add: goalDays.length - haveDays[0].n, skip: haveDays[0].n });
    await plan("logs", "Study logs", logs, db.studyLog as never);
    await plan("mocks", "Mock attempts", mocks, db.mockAttempt as never);
    await plan("typing", "Typing (DEST) results", typing, db.typingResult as never);
    await plan("templates", "Your mock templates", templates, db.mockTemplate as never);
    await plan("theoryStates", "Theory recall", tstates, db.theoryState as never);
    let newer = 0, kept = 0;
    for (let i = 0; i < states.length; i += 5000) {
      const chunk = states.slice(i, i + 5000);
      const cur = new Map((await db.questionState.findMany({ where: { userId: user.id, questionId: { in: chunk.map((s) => String(s.questionId)) } }, select: { questionId: true, attempts: true, mastered: true } })).map((c) => [c.questionId, c]));
      for (const s of chunk) {
        const c = cur.get(String(s.questionId));
        if (!c || (c.attempts < Number(s.attempts ?? 0) && !(protect && c.mastered))) newer++; else kept++;
      }
    }
    diff.push({ section: "progress", label: "Question progress / revision schedule", inFile: states.length, add: newer, skip: kept, note: "a backup copy wins only when it has more attempts" });
    await plan("collections", "Collections", cols, db.collection as never);
    const bs = (b.user as Row | undefined)?.settings as Row | undefined;
    const cur = (user.settings ?? {}) as Row;
    const changed = bs ? Object.keys(bs).filter((k) => JSON.stringify(bs[k]) !== JSON.stringify(cur[k])) : [];
    diff.push({ section: "settings", label: "Settings", inFile: bs ? 1 : 0, add: changed.length, skip: 0, note: changed.length ? `would change: ${changed.slice(0, 12).join(", ")}` : "identical" });
    if (user.role === "OWNER") {
      const edits = arr("questionEdits");
      let found = 0, prot = 0;
      for (let i = 0; i < edits.length; i += 5000) {
        const chunk = edits.slice(i, i + 5000);
        const rows = await db.question.findMany({ where: { code: { in: chunk.map((e) => String(e.code)) } }, select: { textStatus: true, answerStatus: true, solutionStatus: true } });
        found += rows.length;
        prot += rows.filter((r) => HUMAN.includes(r.textStatus) || HUMAN.includes(r.answerStatus) || HUMAN.includes(r.solutionStatus)).length;
      }
      diff.push({ section: "bankEdits", label: "Question-bank edits (owner)", inFile: edits.length, add: protect ? found - prot : found, skip: protect ? prot + edits.length - found : edits.length - found, note: protect ? `${prot} verified questions protected` : `${prot} currently verified questions would be overwritten` });
    }
    return reply(true, "Dry run: nothing was changed", { dryRun: true, exportedAt: b.exportedAt, version: b.version, diff });
  }

  const report: string[] = [];
  const many = async (section: Section, label: string, fn: () => Promise<{ count: number }>) => {
    if (!want(section)) return;
    const r = await fn();
    report.push(`${label} ${r.count}`);
  };
  try {
    await many("sessions", "sessions", () => db.practiceSession.createMany({ data: sessions.map((x) => ({ ...(x as Prisma.PracticeSessionCreateManyInput), ...me, filters: (x.filters ?? {}) as Prisma.InputJsonValue })), skipDuplicates: true }));
    await many("attempts", "attempts", () => db.attempt.createMany({ data: attempts.map((x) => ({ ...(x as Prisma.AttemptCreateManyInput), ...me })), skipDuplicates: true }));
    await many("errors", "errors", () => db.errorEntry.createMany({ data: errors.map((x) => ({ ...(x as Prisma.ErrorEntryCreateManyInput), ...me })), skipDuplicates: true }));
    await many("notes", "notes", () => db.note.createMany({ data: notes.map((x) => ({ ...(x as Prisma.NoteCreateManyInput), ...me, questionId: x.questionId && qids.has(String(x.questionId)) ? String(x.questionId) : null, patternId: null, chapterId: x.chapterId && chIds.has(String(x.chapterId)) ? String(x.chapterId) : null })), skipDuplicates: true }));
    await many("flashcards", "flashcards", () => db.flashcard.createMany({ data: cards.map((x) => ({ ...(x as Prisma.FlashcardCreateManyInput), ...me, questionId: x.questionId && qids.has(String(x.questionId)) ? String(x.questionId) : null, theoryId: x.theoryId && tids.has(String(x.theoryId)) ? String(x.theoryId) : null, chapterId: x.chapterId && chIds.has(String(x.chapterId)) ? String(x.chapterId) : null, occlusions: (x.occlusions ?? []) as Prisma.InputJsonValue })), skipDuplicates: true }));
    await many("tasks", "tasks", () => db.planTask.createMany({ data: tasks.map((x) => ({ ...(x as Prisma.PlanTaskCreateManyInput), ...me })), skipDuplicates: true }));
    await many("routines", "routines", () => db.planRoutine.createMany({ data: routines.map((x) => ({ ...(x as Prisma.PlanRoutineCreateManyInput), ...me })), skipDuplicates: true }));
    await many("tasks", "goal tracker", async () => {
      // existing rows are kept; the plan first, then its days
      const mine = (rows: Row[]) => JSON.stringify(rows.map((x) => ({ ...x, ...me })));
      const n = await db.$executeRaw`INSERT INTO "GoalPlan" SELECT * FROM jsonb_populate_recordset(NULL::"GoalPlan", ${mine(goalPlan)}::jsonb) ON CONFLICT DO NOTHING`;
      return { count: n + (await db.$executeRaw`INSERT INTO "GoalDay" SELECT * FROM jsonb_populate_recordset(NULL::"GoalDay", ${mine(goalDays)}::jsonb) ON CONFLICT DO NOTHING`) };
    });
    await many("logs", "study logs", () => db.studyLog.createMany({ data: logs.map((x) => ({ ...(x as Prisma.StudyLogCreateManyInput), ...me })), skipDuplicates: true }));
    await many("mocks", "mocks", () => db.mockAttempt.createMany({ data: mocks.map((x) => ({ ...(strip(x, "templateId") as Prisma.MockAttemptCreateManyInput), ...me, config: x.config as Prisma.InputJsonValue, responses: (x.responses ?? {}) as Prisma.InputJsonValue, result: (x.result ?? undefined) as Prisma.InputJsonValue })), skipDuplicates: true }));
    await many("typing", "typing", () => db.typingResult.createMany({ data: typing.map((x) => ({ ...(x as Prisma.TypingResultCreateManyInput), ...me })), skipDuplicates: true }));
    await many("templates", "templates", () => db.mockTemplate.createMany({ data: templates.map((x) => ({ ...(x as Prisma.MockTemplateCreateManyInput), ...me, config: x.config as Prisma.InputJsonValue })), skipDuplicates: true }));
    await many("theoryStates", "theory recall", () => db.theoryState.createMany({ data: tstates.map((x) => ({ ...(x as Prisma.TheoryStateCreateManyInput), ...me })), skipDuplicates: true }));
    if (want("progress")) {
      // learning state: keep whichever copy has more attempts (Protect Verified Records also keeps mastered ones)
      let st = 0;
      for (const s of states) {
        const cur = await db.questionState.findUnique({ where: { userId_questionId: { userId: user.id, questionId: String(s.questionId) } } });
        if (cur && (cur.attempts >= Number(s.attempts ?? 0) || (protect && cur.mastered))) continue;
        const data = { ...(strip(s, "userId", "questionId", "updatedAt") as Prisma.QuestionStateUncheckedUpdateInput) };
        await db.questionState.upsert({ where: { userId_questionId: { userId: user.id, questionId: String(s.questionId) } }, create: { ...(data as object), userId: user.id, questionId: String(s.questionId) } as Prisma.QuestionStateUncheckedCreateInput, update: data });
        st++;
      }
      report.push(`progress ${st}`);
    }
    if (want("collections")) {
      for (const c of cols) {
        const col = await db.collection.upsert({ where: { id: String(c.id) }, create: { id: String(c.id), name: String(c.name), userId: user.id }, update: {} });
        const items = (Array.isArray(c.items) ? (c.items as Row[]) : []).filter(hasQ);
        await db.collectionItem.createMany({ data: items.map((i) => ({ collectionId: col.id, questionId: String(i.questionId) })), skipDuplicates: true });
      }
      report.push(`collections ${cols.length}`);
    }
    if (user.role === "OWNER" && want("bankEdits")) {
      let qe = 0, prot = 0;
      for (const q of arr("questionEdits")) {
        const ex = await db.question.findUnique({ where: { code: String(q.code) } });
        if (!ex) continue;
        if (protect && (HUMAN.includes(ex.textStatus) || HUMAN.includes(ex.answerStatus) || HUMAN.includes(ex.solutionStatus))) { prot++; continue; }
        await db.question.update({ where: { id: ex.id }, data: strip(q, "code") as Prisma.QuestionUpdateInput });
        qe++;
      }
      report.push(`bank edits ${qe}${prot ? ` (${prot} verified protected)` : ""}`);
    }
    if (want("settings") && !protect && b.user && typeof b.user === "object" && (b.user as Row).settings) {
      await db.user.update({ where: { id: user.id }, data: { settings: (b.user as Row).settings as Prisma.InputJsonValue } });
      report.push("settings");
    }
  } catch (e) {
    return reply(false, `Restore stopped: ${(e as Error).message.slice(0, 200)}. Items before this point were restored.`, { report });
  }
  return reply(true, report.join(", ") || "Nothing selected", { report });
}
