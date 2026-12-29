import "server-only";
import { Prisma, SubjectCode, VStatus } from "@prisma/client";
import { db } from "./db";
import { GOAL_FROM } from "./goal";
import { BONUS, goalChapterIds } from "./goal-bank";
import { TEXT_UNVERIFIED, textOk } from "./text-status";

export type QFilter = {
  subject?: SubjectCode; // first of `subjects` (kept for older callers)
  subjects?: SubjectCode[];
  chapterId?: string;
  chapterIds?: string[];
  topicId?: string;
  patternId?: string;
  patternIds?: string[];
  status?:
    | "unattempted" | "attempted" | "solved" | "incorrect" | "red" | "yellow" | "green" | "guessed" | "slow"
    | "bookmarked" | "due" | "overdue" | "mastered" | "unmastered" | "errors" | "inbank";
  difficulty?: number;
  year?: number;
  years?: number[];
  yearFrom?: number;
  yearTo?: number;
  tiers?: number[]; // 1, 2; 0 = tier not stated
  verification?: "needs_review" | "text_unverified" | "answer_missing" | "solution_missing" | "unresolved" | "verified" | "ai";
  source?: string; // documentId
  q?: string;
  includeDuplicates?: boolean;
  collectionId?: string;
  paper?: string; // exact exam line, e.g. one official CGL paper
  bookmarkTag?: string;
  errorCategory?: string;
  errorSeverity?: string[];
  excludeIds?: string[];
  upsolve?: boolean; // only the problems the user marked "Up-solve"
  bonus?: boolean; // only bonus problems (older than the Goal Tracker's years) that are still open
  goal?: boolean; // only the Goal Tracker's years
  goalChapter?: string; // a chapter as the Goal Tracker counts it
  leaves?: string[]; // with goalChapter: only these patterns, counted the same way
  marks?: string[]; // has any of these marks (see MARK)
  maxRevised?: number; // with upsolve: revised at most this many times
  skipUnverified?: boolean; // the user's setting; ignored when the verification filter asks for such questions
};

type SP = Record<string, string | string[] | undefined> | URLSearchParams;

/** Reads filters from search params. Multi-value filters accept repeated keys or comma lists. */
export function parseFilter(sp: SP): QFilter {
  const all = (k: string): string[] => {
    const raw = sp instanceof URLSearchParams ? sp.getAll(k) : ([] as string[]).concat(sp[k] ?? []);
    return raw.flatMap((v) => v.split(",")).map((v) => v.trim()).filter(Boolean);
  };
  const g = (k: string) => all(k)[0];
  // single value taken as-is: paper names contain commas ("12 Sept, 2025")
  const one = (k: string): string | undefined => {
    const v = sp instanceof URLSearchParams ? sp.get(k) : ([] as string[]).concat(sp[k] ?? [])[0];
    return v?.trim() || undefined;
  };
  const nums = (k: string) => all(k).map(Number).filter((n) => Number.isFinite(n));
  const subjects = all("subject") as SubjectCode[];
  const chapterIds = all("chapter");
  const patternIds = all("pattern");
  const years = nums("year");
  return {
    subject: subjects[0], subjects: subjects.length ? subjects : undefined,
    chapterId: chapterIds.length === 1 ? chapterIds[0] : undefined, chapterIds: chapterIds.length ? chapterIds : undefined,
    topicId: g("topic"),
    patternId: patternIds.length === 1 ? patternIds[0] : undefined, patternIds: patternIds.length ? patternIds : undefined,
    status: g("status") === "bonus" || g("status") === "all" ? undefined : (g("status") as QFilter["status"]),
    difficulty: g("difficulty") ? Number(g("difficulty")) : undefined,
    year: years.length === 1 ? years[0] : undefined, years: years.length ? years : undefined,
    yearFrom: g("yearFrom") ? Number(g("yearFrom")) : undefined,
    yearTo: g("yearTo") ? Number(g("yearTo")) : undefined,
    tiers: nums("tier").length ? nums("tier") : undefined,
    verification: g("verification") as QFilter["verification"],
    source: g("source"),
    q: g("q"),
    includeDuplicates: g("dupes") === "1",
    collectionId: g("collection"),
    paper: one("paper"),
    bookmarkTag: g("btag"),
    errorCategory: g("ecat"),
    errorSeverity: all("esev").length ? all("esev") : undefined,
    upsolve: g("upsolve") === "1",
    bonus: g("bonus") === "1" || g("status") === "bonus",
    goal: g("goal") === "1",
    goalChapter: g("track"),
    leaves: all("leaf").length ? all("leaf") : undefined,
    marks: all("mark").length ? all("mark") : undefined,
    maxRevised: /^\d+$/.test(g("maxrev") ?? "") ? Number(g("maxrev")) : undefined,
  };
}

/** Serialises filters back to query params (used for "next batch" and deep links). */
export function filterQuery(sp: SP, drop: string[] = []) {
  const out = new URLSearchParams();
  const entries = sp instanceof URLSearchParams ? [...sp.entries()] : Object.entries(sp).flatMap(([k, v]) => ([] as string[]).concat(v ?? []).map((x) => [k, x] as [string, string]));
  for (const [k, v] of entries) if (v && !drop.includes(k)) out.append(k, v);
  return out;
}

/** `within`: search only these questions, so that the limit cannot cut any of them off. */
export async function searchIds(q: string, limit = 3000, within?: string[]): Promise<string[]> {
  const only = within ? Prisma.sql`AND id = ANY(${within})` : Prisma.empty;
  const rows = await db.$queryRaw<{ id: string }[]>`
    SELECT id FROM "Question"
    WHERE search @@ websearch_to_tsquery('simple', ${q}) ${only}
    ORDER BY ts_rank(search, websearch_to_tsquery('simple', ${q})) DESC
    LIMIT ${limit}`;
  if (rows.length) return rows.map((r) => r.id);
  // fallback for partial words
  const like = await db.question.findMany({
    where: { text: { contains: q, mode: "insensitive" }, ...(within ? { id: { in: within } } : {}) },
    select: { id: true },
    take: limit,
  });
  return like.map((r) => r.id);
}

const MARK: Record<string, Prisma.QuestionStateWhereInput> = {
  red: { color: "red" }, yellow: { color: "yellow" }, green: { color: "green" }, slow: { needsSpeed: true }, guessed: { guessedCount: { gt: 0 } }, bookmarked: { bookmarked: true }, upsolve: { inBank: true },
};

export async function buildWhere(userId: string, f0: QFilter): Promise<Prisma.QuestionWhereInput> {
  // single-value fields (older callers) are folded into the multi-value ones
  const f: QFilter = {
    ...f0,
    subjects: f0.subjects?.length ? f0.subjects : f0.subject ? [f0.subject] : undefined,
    chapterIds: f0.chapterIds?.length ? f0.chapterIds : f0.chapterId ? [f0.chapterId] : undefined,
    patternIds: f0.patternIds?.length ? f0.patternIds : f0.patternId ? [f0.patternId] : undefined,
    years: f0.years?.length ? f0.years : f0.year ? [f0.year] : undefined,
  };
  const AND: Prisma.QuestionWhereInput[] = [];
  // a paper is shown whole: a question SSC repeated from another paper still belongs to this one
  // and a problem marked Up-solve is always shown, repeat or not
  if (!f.includeDuplicates && !f.paper && !f.upsolve) AND.push({ duplicateOfId: null });
  if (f.subjects?.length) AND.push({ subject: { code: { in: f.subjects } } });
  if (f.chapterIds?.length) AND.push({ chapterId: { in: f.chapterIds } });
  if (f.topicId) AND.push({ topicId: f.topicId });
  if (f.patternIds?.length) AND.push({ patterns: { some: { patternId: { in: f.patternIds } } } });
  if (f.difficulty) AND.push({ difficulty: f.difficulty });
  if (f.years?.length) AND.push({ examYear: { in: f.years } });
  if (f.yearFrom) AND.push({ examYear: { gte: f.yearFrom } });
  if (f.yearTo) AND.push({ examYear: { lte: f.yearTo } });
  if (f.tiers?.length) {
    const t = f.tiers.filter((x) => x > 0);
    AND.push({ OR: [...(t.length ? [{ examTier: { in: t } }] : []), ...(f.tiers.includes(0) ? [{ examTier: null }] : [])] });
  }
  if (f.excludeIds?.length) AND.push({ id: { notIn: f.excludeIds } });
  if (f.bookmarkTag) AND.push({ states: { some: { userId, bookmarked: true, ...(f.bookmarkTag === "any" ? {} : { bookmarkTags: { has: f.bookmarkTag } }) } } });
  if (f.errorCategory || f.errorSeverity?.length) {
    AND.push({ errors: { some: { userId, ...(f.errorCategory ? { category: f.errorCategory as never } : {}), ...(f.errorSeverity?.length ? { severity: { in: f.errorSeverity } } : {}) } } });
  }
  if (f.source) AND.push({ documentId: f.source });
  if (f.paper) AND.push({ examRaw: f.paper });
  if (f.collectionId) AND.push({ collectionItems: { some: { collectionId: f.collectionId } } });
  const now = new Date();
  const st = (w: Prisma.QuestionStateWhereInput) => ({ states: { some: { userId, ...w } } });
  // revised = solved again after the first time, so "at most n times" is n + 1 attempts
  if (f.upsolve) AND.push(st({ inBank: true, ...(f.maxRevised != null ? { attempts: { lte: f.maxRevised + 1 } } : {}) }));
  if (f.bonus) AND.push(BONUS);
  // only new problems follow the goal's years: a re-attempt can be any problem you have done
  else if (f.goal && (!f.status || f.status === "unattempted")) AND.push({ examYear: { gte: GOAL_FROM } });
  const chapterIds = f.goalChapter ? await goalChapterIds(f.goalChapter, f.leaves?.join(",")) : undefined;
  if (chapterIds) AND.push({ id: { in: chapterIds } });
  const marks = f.marks?.flatMap((m) => MARK[m] ?? []);
  if (marks?.length) AND.push(st({ OR: marks }));
  switch (f.bonus ? "unattempted" : f.status) {
    case "unattempted": AND.push({ states: { none: { userId, OR: [{ attempts: { gt: 0 } }, { retiredAt: { not: null } }] } } }); break;
    case "attempted": AND.push(st({ attempts: { gt: 0 } })); break;
    case "solved": AND.push(st({ attempts: { gt: 0 }, lastCorrect: true })); break;
    case "incorrect": AND.push(st({ lastCorrect: false })); break;
    case "red": case "yellow": case "green": AND.push(st({ color: f.status })); break;
    case "guessed": AND.push(st({ guessedCount: { gt: 0 } })); break;
    case "slow": AND.push(st({ needsSpeed: true })); break;
    case "bookmarked": AND.push(st({ bookmarked: true })); break;
    case "due": AND.push(st({ dueAt: { lte: endOfToday() }, suspended: false })); break;
    case "overdue": AND.push(st({ dueAt: { lt: startOfToday() }, suspended: false })); break;
    case "mastered": AND.push(st({ mastered: true })); break;
    case "unmastered": AND.push({ states: { none: { userId, mastered: true } } }); break;
    case "errors": AND.push({ errors: { some: { userId, resolved: false } } }); break;
    case "inbank": AND.push(st({ inBank: true })); break;
  }
  if (f.skipUnverified && f.verification !== "needs_review" && f.verification !== "text_unverified") AND.push(textOk(true));
  const review: VStatus[] = ["NEEDS_REVIEW"];
  switch (f.verification) {
    case "needs_review":
      AND.push({ OR: [{ textStatus: { in: review } }, { optionsStatus: { in: review } }, { answerStatus: { in: review } }, { solutionStatus: { in: review } }] });
      break;
    case "text_unverified": AND.push(TEXT_UNVERIFIED); break;
    case "answer_missing": AND.push({ OR: [{ correctKey: null }, { answerStatus: "MISSING" }] }); break;
    case "solution_missing": AND.push({ OR: [{ solution: null }, { solutionStatus: "MISSING" }] }); break;
    case "unresolved": AND.push({ OR: [{ answerStatus: "UNRESOLVED" }, { textStatus: "UNRESOLVED" }] }); break;
    case "verified": AND.push({ answerStatus: { in: ["VERIFIED", "VERIFIED_PDF"] } }); break;
    case "ai": AND.push({ solutionOrigin: "ai" }); break;
  }
  if (f.q) {
    const ids = await searchIds(f.q, chapterIds?.length || 3000, chapterIds);
    AND.push({ id: { in: ids } });
  }
  void now;
  return { AND };
}

/** Up-solve order: least revised first; among equals, the one not seen for longest. */
export const LEAST_REVISED = [{ attempts: "asc" }, { lastAttemptAt: { sort: "asc", nulls: "first" } }] satisfies Prisma.QuestionStateOrderByWithRelationInput[];

/** Study-day boundaries in IST regardless of the server's timezone; a day may start at e.g. 4 am. */
const IST_MS = 5.5 * 3600e3;
let defaultDayStart = 4;
/** The app is single-user in practice: the layout sets the user's "new day begins at" hour once per request. */
export function setDayStartHour(h: number) { if (Number.isFinite(h) && h >= 0 && h < 24) defaultDayStart = h; }
export function dayStartHour() { return defaultDayStart; }
export function startOfToday(hour = defaultDayStart, now = Date.now()) {
  const shifted = new Date(now + IST_MS - hour * 3600e3);
  return new Date(Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) - IST_MS + hour * 3600e3);
}
export function endOfToday(hour = defaultDayStart, now = Date.now()) {
  return new Date(startOfToday(hour, now).getTime() + 864e5 - 1);
}
/** Calendar date (YYYY-MM-DD) of the study day containing `d`. */
export function studyDate(d: Date | number = Date.now(), hour = defaultDayStart) {
  return new Date(new Date(d).getTime() + IST_MS - hour * 3600e3).toISOString().slice(0, 10);
}

export type PublicOption = { key: string; text: string };

/** Question payload for practice: never includes the answer or solution. */
export const practiceSelect = {
  id: true, code: true, text: true, options: true, hint: true, hasDiagram: true, imageKey: true,
  examRaw: true, examYear: true, examShift: true, sourcePage: true, bookNumber: true, sourceSection: true,
  difficulty: true, language: true, documentId: true, examTier: true,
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

/** Questions a learner can actually answer: no unresolved text and a usable answer key. */
export const usableWhere = (allowUnusable = false): Prisma.QuestionWhereInput =>
  allowUnusable ? {} : { textStatus: { not: "UNRESOLVED" }, correctKey: { not: null }, answerStatus: { not: "UNRESOLVED" } };
