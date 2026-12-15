import "server-only";
import { db } from "@/lib/db";

/** Tier-II status thresholds (unique Tier-II PYQs per sub-pattern). */
export const COVERAGE_LEVELS = { amber: 5, green: 10 } as const;
export type CoverageStatus = "red" | "amber" | "green";

export const coverageStatus = (tier2: number): CoverageStatus =>
  tier2 >= COVERAGE_LEVELS.green ? "green" : tier2 >= COVERAGE_LEVELS.amber ? "amber" : "red";

export type CoverageRow = {
  id: string; slug: string; name: string; parent: string | null; chapterId: string; chapter: string;
  tier1: number; tier2: number; total: number; latest: number | null;
  attempted: number; attempted2: number; status: CoverageStatus;
};

/**
 * Ranked sub-patterns (rules.seq, one per question) with unique-PYQ counts by tier, newest year
 * and the user's progress. Near-duplicates (duplicateOfId set) are not counted.
 */
export async function subPatternCoverage(userId: string, subject = "MATH"): Promise<CoverageRow[]> {
  const rows = await db.$queryRaw<{
    id: string; slug: string; name: string; parent: string | null; chapter_id: string; chapter: string;
    t1: bigint; t2: bigint; total: bigint; latest: number | null; att: bigint; att2: bigint;
  }[]>`
    SELECT p.id, p.slug, p.name, pp.name parent, c.id chapter_id, c.name chapter,
      count(DISTINCT q.id) FILTER (WHERE q."examTier"=1) t1,
      count(DISTINCT q.id) FILTER (WHERE q."examTier"=2) t2,
      count(DISTINCT q.id) total,
      max(q."examYear") latest,
      count(DISTINCT q.id) FILTER (WHERE qs.attempts > 0) att,
      count(DISTINCT q.id) FILTER (WHERE qs.attempts > 0 AND q."examTier"=2) att2
    FROM "Pattern" p
    JOIN "Subject" s ON s.id=p."subjectId"
    JOIN "Chapter" c ON c.id=p."chapterId"
    LEFT JOIN "Pattern" pp ON pp.id=p."parentId"
    LEFT JOIN "QuestionPattern" qp ON qp."patternId"=p.id
    LEFT JOIN "Question" q ON q.id=qp."questionId" AND q."duplicateOfId" IS NULL
    LEFT JOIN "QuestionState" qs ON qs."questionId"=q.id AND qs."userId"=${userId}
    WHERE s.code::text=${subject} AND p.rules->>'seq' IS NOT NULL
    GROUP BY p.id, p.slug, p.name, pp.name, c.id, c.name, c."order"
    ORDER BY c."order", (p.rules->>'seq')::int`;
  return rows.map((r) => {
    const tier2 = Number(r.t2);
    return {
      id: r.id, slug: r.slug, name: r.name, parent: r.parent, chapterId: r.chapter_id, chapter: r.chapter,
      tier1: Number(r.t1), tier2, total: Number(r.total), latest: r.latest,
      attempted: Number(r.att), attempted2: Number(r.att2), status: coverageStatus(tier2),
    };
  });
}
