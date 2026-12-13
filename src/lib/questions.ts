import "server-only";
import { Prisma, SubjectCode, VStatus } from "@prisma/client";
import { db } from "./db";

export type QFilter = {
  subject?: SubjectCode;
  chapterId?: string;
  topicId?: string;
  patternId?: string;
  status?:
    | "unattempted" | "attempted" | "incorrect" | "red" | "yellow" | "green" | "guessed" | "slow"
    | "bookmarked" | "due" | "overdue" | "mastered" | "unmastered";
  difficulty?: number;
  year?: number;
  verification?: "needs_review" | "answer_missing" | "solution_missing" | "unresolved" | "verified" | "ai";
  source?: string; // documentId
  q?: string;
  includeDuplicates?: boolean;
  collectionId?: string;
  paper?: string; // exact exam line, e.g. one official CGL paper
};

export function parseFilter(sp: Record<string, string | string[] | undefined>): QFilter {
  const g = (k: string) => (typeof sp[k] === "string" && sp[k] ? (sp[k] as string) : undefined);
  return {
    subject: g("subject") as SubjectCode | undefined,
    chapterId: g("chapter"),
    topicId: g("topic"),
    patternId: g("pattern"),
    status: g("status") as QFilter["status"],
    difficulty: g("difficulty") ? Number(g("difficulty")) : undefined,
    year: g("year") ? Number(g("year")) : undefined,
    verification: g("verification") as QFilter["verification"],
    source: g("source"),
    q: g("q"),
    includeDuplicates: g("dupes") === "1",
    collectionId: g("collection"),
    paper: g("paper"),
  };
}

export async function searchIds(q: string, limit = 3000): Promise<string[]> {
  const rows = await db.$queryRaw<{ id: string }[]>`
    SELECT id FROM "Question"
    WHERE search @@ websearch_to_tsquery('simple', ${q})
    ORDER BY ts_rank(search, websearch_to_tsquery('simple', ${q})) DESC
    LIMIT ${limit}`;
  if (rows.length) return rows.map((r) => r.id);
  // fallback for partial words
  const like = await db.question.findMany({
    where: { text: { contains: q, mode: "insensitive" } },
    select: { id: true },
    take: limit,
  });
  return like.map((r) => r.id);
}

export async function buildWhere(userId: string, f: QFilter): Promise<Prisma.QuestionWhereInput> {
  const AND: Prisma.QuestionWhereInput[] = [];
  if (!f.includeDuplicates) AND.push({ duplicateOfId: null });
  if (f.subject) AND.push({ subject: { code: f.subject } });
  if (f.chapterId) AND.push({ chapterId: f.chapterId });
  if (f.topicId) AND.push({ topicId: f.topicId });
  if (f.patternId) AND.push({ patterns: { some: { patternId: f.patternId } } });
  if (f.difficulty) AND.push({ difficulty: f.difficulty });
  if (f.year) AND.push({ examYear: f.year });
  if (f.source) AND.push({ documentId: f.source });
  if (f.paper) AND.push({ examRaw: f.paper });
  if (f.collectionId) AND.push({ collectionItems: { some: { collectionId: f.collectionId } } });
  const now = new Date();
  const st = (w: Prisma.QuestionStateWhereInput) => ({ states: { some: { userId, ...w } } });
  switch (f.status) {
    case "unattempted": AND.push({ states: { none: { userId, attempts: { gt: 0 } } } }); break;
    case "attempted": AND.push(st({ attempts: { gt: 0 } })); break;
    case "incorrect": AND.push(st({ lastCorrect: false })); break;
    case "red": case "yellow": case "green": AND.push(st({ color: f.status })); break;
    case "guessed": AND.push(st({ guessedCount: { gt: 0 } })); break;
    case "slow": AND.push(st({ needsSpeed: true })); break;
    case "bookmarked": AND.push(st({ bookmarked: true })); break;
    case "due": AND.push(st({ dueAt: { lte: endOfToday() }, suspended: false })); break;
    case "overdue": AND.push(st({ dueAt: { lt: startOfToday() }, suspended: false })); break;
    case "mastered": AND.push(st({ mastered: true })); break;
    case "unmastered": AND.push({ states: { none: { userId, mastered: true } } }); break;
  }
  const review: VStatus[] = ["NEEDS_REVIEW"];
  switch (f.verification) {
    case "needs_review":
      AND.push({ OR: [{ textStatus: { in: review } }, { optionsStatus: { in: review } }, { answerStatus: { in: review } }, { solutionStatus: { in: review } }] });
      break;
    case "answer_missing": AND.push({ OR: [{ correctKey: null }, { answerStatus: "MISSING" }] }); break;
    case "solution_missing": AND.push({ OR: [{ solution: null }, { solutionStatus: "MISSING" }] }); break;
    case "unresolved": AND.push({ OR: [{ answerStatus: "UNRESOLVED" }, { textStatus: "UNRESOLVED" }] }); break;
    case "verified": AND.push({ answerStatus: { in: ["VERIFIED", "VERIFIED_PDF"] } }); break;
    case "ai": AND.push({ solutionOrigin: "ai" }); break;
  }
  if (f.q) {
    const ids = await searchIds(f.q);
    AND.push({ id: { in: ids } });
  }
  void now;
  return { AND };
}

/** Day boundaries in IST regardless of the server's timezone (Vercel runs in UTC). */
const IST_MS = 5.5 * 3600e3;
export function startOfToday() {
  const ist = new Date(Date.now() + IST_MS);
  return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - IST_MS);
}
export function endOfToday() {
  return new Date(startOfToday().getTime() + 864e5 - 1);
}

export type PublicOption = { key: string; text: string };

/** Question payload for practice: never includes the answer or solution. */
export const practiceSelect = {
  id: true, code: true, text: true, options: true, hint: true, hasDiagram: true, imageKey: true,
  examRaw: true, examYear: true, examShift: true, sourcePage: true, bookNumber: true, sourceSection: true,
  difficulty: true, language: true, documentId: true,
  subject: { select: { code: true, name: true } },
  chapter: { select: { id: true, name: true } },
  patterns: { select: { pattern: { select: { id: true, name: true, slug: true } } } },
  answerStatus: true, textStatus: true, optionsStatus: true,
} satisfies Prisma.QuestionSelect;

export const solutionSelect = {
  id: true, correctKey: true, answerNote: true, solution: true, shortMethod: true, altSolution: true,
  solutionOrigin: true, solutionStatus: true, answerStatus: true, reviewNote: true, solutionPage: true,
  externalRefs: true,
  theory: { select: { theory: { select: { id: true, title: true, kind: true, body: true, slug: true } } } },
  patterns: {
    select: { pattern: { select: { id: true, name: true, slug: true, approach: true, shortcuts: true, traps: true } } },
  },
} satisfies Prisma.QuestionSelect;
