import { NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";

/** Full personal backup as JSON (plus the owner's edits to shared bank content). */
export async function GET() {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const w = { userId: user.id };
  const [questionStates, practiceSessions, attempts, errors, notes, flashcards, theoryStates, planTasks, studyLogs, mockAttempts, collections] = await Promise.all([
    db.questionState.findMany({ where: w }), db.practiceSession.findMany({ where: w }), db.attempt.findMany({ where: w }), db.errorEntry.findMany({ where: w }),
    db.note.findMany({ where: w }), db.flashcard.findMany({ where: w }), db.theoryState.findMany({ where: w }), db.planTask.findMany({ where: w }),
    db.studyLog.findMany({ where: w }), db.mockAttempt.findMany({ where: w }), db.collection.findMany({ where: w, include: { items: true } }),
  ]);
  let owner = {};
  if (user.role === "OWNER") {
    const questionEdits = await db.question.findMany({
      where: { OR: [{ textStatus: { in: ["VERIFIED", "VERIFIED_PDF"] } }, { answerStatus: { in: ["VERIFIED", "VERIFIED_PDF", "EXTERNAL", "GENERATED"] } }, { solutionOrigin: { in: ["manual", "ai", "external"] } }] },
      select: { code: true, text: true, options: true, correctKey: true, answerNote: true, solution: true, shortMethod: true, altSolution: true, hint: true, solutionOrigin: true, difficulty: true,
        textStatus: true, optionsStatus: true, answerStatus: true, solutionStatus: true, sourceStatus: true, reviewNote: true, externalRefs: true },
    });
    const theory = await db.theoryItem.findMany({ where: { OR: [{ origin: "user" }, { verified: true }] }, include: { subject: { select: { code: true } } } });
    const mockTemplates = await db.mockTemplate.findMany();
    owner = { questionEdits, theory, mockTemplates };
  }
  const body = JSON.stringify({ format: "ssc-prep-backup", version: 1, exportedAt: new Date(), user: { email: user.email, name: user.name, settings: user.settings },
    questionStates, practiceSessions, attempts, errors, notes, flashcards, theoryStates, planTasks, studyLogs, mockAttempts, collections, ...owner });
  return new NextResponse(body, { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="ssc-backup-${new Date().toISOString().slice(0, 10)}.json"` } });
}
