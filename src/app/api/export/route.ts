import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const what = req.nextUrl.searchParams.get("what") ?? "attempts";
  const format = req.nextUrl.searchParams.get("format") === "json" ? "json" : "csv";
  let rows: Record<string, unknown>[] = [];
  if (what === "attempts") {
    const a = await db.attempt.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" }, include: { question: { select: { code: true, subject: { select: { code: true } }, chapter: { select: { name: true } } } } } });
    rows = a.map((x) => ({ at: x.createdAt, code: x.question.code, subject: x.question.subject.code, chapter: x.question.chapter?.name, selected: x.selectedKey, correct: x.isCorrect, seconds: Math.round(x.timeMs / 1000), confidence: x.confidence, guessed: x.guessed, hint: x.hintUsed, attemptNo: x.attemptNo, mode: x.mode, grade: x.grade }));
  } else if (what === "progress") {
    const s = await db.questionState.findMany({ where: { userId: user.id }, include: { question: { select: { code: true, subject: { select: { code: true } } } } } });
    rows = s.map((x) => ({ code: x.question.code, subject: x.question.subject.code, attempts: x.attempts, correct: x.correct, wrong: x.wrong, color: x.color, mastered: x.mastered, due: x.dueAt, intervalDays: x.intervalDays, avgSeconds: Math.round(x.avgTimeMs / 1000), bookmarked: x.bookmarked }));
  } else if (what === "errors") {
    const e = await db.errorEntry.findMany({ where: { userId: user.id }, include: { question: { select: { code: true } } } });
    rows = e.map((x) => ({ at: x.createdAt, code: x.question.code, category: x.category, remember: x.remember, note: x.note, resolved: x.resolved }));
  } else if (what === "questions") {
    const q = await db.question.findMany({ orderBy: { code: "asc" }, include: { subject: { select: { code: true } }, chapter: { select: { name: true } } } });
    rows = q.map((x) => ({
      code: x.code, subject: x.subject.code, chapter: x.chapter?.name, text: x.text, options: x.options, correctKey: x.correctKey, answerNote: x.answerNote,
      exam: x.examRaw, year: x.examYear, sourcePage: x.sourcePage, solution: x.solution, solutionOrigin: x.solutionOrigin,
      textStatus: x.textStatus, optionsStatus: x.optionsStatus, answerStatus: x.answerStatus, solutionStatus: x.solutionStatus, duplicateOf: x.duplicateOfId ? "yes" : "",
    }));
  } else return NextResponse.json({ error: "unknown export" }, { status: 400 });
  const name = `ssc-${what}-${new Date().toISOString().slice(0, 10)}.${format}`;
  return new NextResponse(format === "json" ? JSON.stringify(rows, null, 1) : toCsv(rows), {
    headers: { "Content-Type": format === "json" ? "application/json" : "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}"` },
  });
}
