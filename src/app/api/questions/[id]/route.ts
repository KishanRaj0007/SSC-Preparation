import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { practiceSelect, solutionSelect } from "@/lib/questions";
import { readUrl } from "@/lib/storage";

/** GET a question for practice (no answer). ?solution=1 also returns the answer & solution
 *  — the player only asks for it after an attempt was recorded or the user chose to reveal. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const { id } = await params;
  const q = await db.question.findUnique({ where: { id }, select: practiceSelect });
  if (!q) return NextResponse.json({ error: "not found" }, { status: 404 });
  const state = await db.questionState.findUnique({ where: { userId_questionId: { userId: user.id, questionId: id } } });
  const note = await db.note.findFirst({ where: { userId: user.id, questionId: id, kind: "question" }, orderBy: { updatedAt: "desc" } });
  const page = q.documentId && q.sourcePage
    ? await db.sourcePage.findUnique({ where: { documentId_pageNo: { documentId: q.documentId, pageNo: q.sourcePage } }, select: { imageKey: true } })
    : null;
  const body: Record<string, unknown> = {
    question: q,
    state: state ? { attempts: state.attempts, color: state.color, bookmarked: state.bookmarked, bookmarkTags: state.bookmarkTags, dueAt: state.dueAt, mastered: state.mastered, inBank: state.inBank, retired: !!state.retiredAt, longMethod: state.longMethod } : null,
    note: note?.body ?? "",
    pageImage: page?.imageKey ? await readUrl(page.imageKey) : null,
    diagram: q.imageKey ? await readUrl(q.imageKey) : null,
  };
  if (req.nextUrl.searchParams.get("solution") === "1") {
    body.solution = await db.question.findUnique({ where: { id }, select: solutionSelect });
  }
  return NextResponse.json(body);
}
