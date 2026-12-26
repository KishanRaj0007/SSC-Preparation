import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { sqlTextOk, unverifiedByPattern } from "@/lib/text-status";

export type CoverageStatus = "red" | "amber" | "green";
/** Which questions the status is judged on. */
export type Basis = "2" | "1" | "all";
export const BASIS_LABEL: Record<Basis, string> = { "2": "Tier-II", "1": "Tier-I", all: "All exams" };

/** Unique PYQs a sub-pattern needs. Tier-II papers are few, so their bar is lower. */
export const LEVELS: Record<Basis, { amber: number; green: number }> = {
  "2": { amber: 5, green: 10 }, "1": { amber: 10, green: 30 }, all: { amber: 10, green: 30 },
};
/** GA and Reasoning have few Tier-II papers in the bank, so they are judged on every exam unless told otherwise. */
export const DEFAULT_BASIS: Record<string, Basis> = { MATH: "2", ENGLISH: "2", COMPUTER: "2", REASONING: "all", GA: "all" };

export const coverageStatus = (count: number, basis: Basis): CoverageStatus =>
  count >= LEVELS[basis].green ? "green" : count >= LEVELS[basis].amber ? "amber" : "red";

export type CoverageRow = {
  id: string; slug: string; name: string; subject: string; parent: string | null; chapterId: string; chapter: string;
  tier1: number; tier2: number; total: number; latest: number | null;
  attempted: number; attempted1: number; attempted2: number; accuracy: number | null; answers: number;
  unverified: Record<Basis, number>; // text or options still need checking
};

/** Questions and attempted questions of a row on the chosen basis. */
export const onBasis = (r: CoverageRow, b: Basis): [count: number, attempted: number] =>
  b === "2" ? [r.tier2, r.attempted2] : b === "1" ? [r.tier1, r.attempted1] : [r.total, r.attempted];

/**
 * Ranked sub-patterns (rules.seq, one per question) of every subject, with unique-PYQ counts by tier, newest year
 * and the user's progress, optionally for a range of exam years. Near-duplicates (duplicateOfId set)
 * and questions practice cannot use (unreadable, or without an answer key) are not counted, nor are
 * questions with unverified text when the user skips those; `unverified` reports them either way.
 */
export async function subPatternCoverage(userId: string, years: { from?: number; to?: number } = {}, skipUnverified = false): Promise<CoverageRow[]> {
  const range = Prisma.sql`${years.from ? Prisma.sql`AND q."examYear" >= ${years.from}` : Prisma.empty} ${years.to ? Prisma.sql`AND q."examYear" <= ${years.to}` : Prisma.empty}`;
  const badQuery = unverifiedByPattern(years);
  const rows = await db.$queryRaw<{
    id: string; slug: string; name: string; subject: string; parent: string | null; chapter_id: string; chapter: string;
    t1: bigint; t2: bigint; total: bigint; latest: number | null; att: bigint; att1: bigint; att2: bigint; answers: bigint | null; correct: bigint | null;
  }[]>`
    SELECT p.id, p.slug, p.name, s.code::text subject, pp.name parent, c.id chapter_id, c.name chapter,
      count(q.id) FILTER (WHERE q."examTier"=1) t1,
      count(q.id) FILTER (WHERE q."examTier"=2) t2,
      count(q.id) total,
      max(q."examYear") latest,
      count(q.id) FILTER (WHERE qs.attempts > 0) att,
      count(q.id) FILTER (WHERE qs.attempts > 0 AND q."examTier"=1) att1,
      count(q.id) FILTER (WHERE qs.attempts > 0 AND q."examTier"=2) att2,
      sum(qs.correct + qs.wrong) FILTER (WHERE q.id IS NOT NULL) answers,
      sum(qs.correct) FILTER (WHERE q.id IS NOT NULL) correct
    FROM "Pattern" p
    JOIN "Subject" s ON s.id=p."subjectId"
    JOIN "Chapter" c ON c.id=p."chapterId"
    LEFT JOIN "Pattern" pp ON pp.id=p."parentId"
    LEFT JOIN "QuestionPattern" qp ON qp."patternId"=p.id
    LEFT JOIN "Question" q ON q.id=qp."questionId" AND q."duplicateOfId" IS NULL
      AND q."textStatus"<>'UNRESOLVED' AND q."answerStatus"<>'UNRESOLVED' AND q."correctKey" IS NOT NULL ${range} ${sqlTextOk(skipUnverified)}
    LEFT JOIN "QuestionState" qs ON qs."questionId"=q.id AND qs."userId"=${userId}
    WHERE p.rules->>'seq' IS NOT NULL
    GROUP BY p.id, p.slug, p.name, s.code, s."order", pp.name, c.id, c.name, c."order"
    ORDER BY s."order", c."order", c.name, (p.rules->>'seq')::int`;
  const bad = await badQuery;
  return rows.map((r) => {
    const answers = Number(r.answers ?? 0);
    return {
      id: r.id, slug: r.slug, name: r.name, subject: r.subject, parent: r.parent, chapterId: r.chapter_id, chapter: r.chapter,
      tier1: Number(r.t1), tier2: Number(r.t2), total: Number(r.total), latest: r.latest,
      attempted: Number(r.att), attempted1: Number(r.att1), attempted2: Number(r.att2),
      answers, accuracy: answers ? Number(r.correct ?? 0) / answers : null,
      unverified: bad.get(r.id) ?? { "1": 0, "2": 0, all: 0 },
    };
  });
}
