import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "./db";

/**
 * "Text unverified": the question's wording or its options are marked NEEDS_REVIEW (they were damaged or unclear in
 * the source, so they may be wrong). The same rule draws the yellow chip in the player. Verifying the question
 * removes it from here. Unreadable questions (textStatus UNRESOLVED) are a separate group: practice never serves them.
 */
export const isTextUnverified = (q: { textStatus: string; optionsStatus: string }) => q.textStatus === "NEEDS_REVIEW" || q.optionsStatus === "NEEDS_REVIEW";
export const TEXT_UNVERIFIED: Prisma.QuestionWhereInput = { OR: [{ textStatus: "NEEDS_REVIEW" }, { optionsStatus: "NEEDS_REVIEW" }] };
/** The user's "Hide unverified questions" switch as a filter. Put it in an AND, so that it never overwrites another textStatus rule. */
export const textOk = (skip: boolean): Prisma.QuestionWhereInput => (skip ? { textStatus: { not: "NEEDS_REVIEW" }, optionsStatus: { not: "NEEDS_REVIEW" } } : {});

/** The same rules in raw SQL, for a "Question" aliased q. */
export const SQL_UNVERIFIED = Prisma.sql`(q."textStatus"='NEEDS_REVIEW' OR q."optionsStatus"='NEEDS_REVIEW')`;
export const sqlTextOk = (skip: boolean) => (skip ? Prisma.sql`AND NOT ${SQL_UNVERIFIED}` : Prisma.empty);
export const SQL_SERVED = Prisma.sql`q."duplicateOfId" IS NULL AND q."correctKey" IS NOT NULL AND q."textStatus"<>'UNRESOLVED' AND q."answerStatus"<>'UNRESOLVED'`;

/** Every chapter with its unique questions, how many have unverified text and how many are unreadable. */
export async function textStatusByChapter() {
  const rows = await db.$queryRaw<{ id: string | null; name: string | null; subject: string; total: bigint; text: bigint; options: bigint; unverified: bigint; unreadable: bigint }[]>`
    SELECT c.id, c.name, s.code::text subject, count(*) total,
      count(*) FILTER (WHERE q."textStatus"='NEEDS_REVIEW') text,
      count(*) FILTER (WHERE q."optionsStatus"='NEEDS_REVIEW') options,
      count(*) FILTER (WHERE ${SQL_UNVERIFIED}) unverified,
      count(*) FILTER (WHERE q."textStatus"='UNRESOLVED') unreadable
    FROM "Question" q JOIN "Subject" s ON s.id=q."subjectId" LEFT JOIN "Chapter" c ON c.id=q."chapterId"
    WHERE q."duplicateOfId" IS NULL
    GROUP BY c.id, c.name, c."order", s.code, s."order" ORDER BY s."order", c."order" NULLS LAST`;
  return rows.map((r) => ({ ...r, total: Number(r.total), text: Number(r.text), options: Number(r.options), unverified: Number(r.unverified), unreadable: Number(r.unreadable) }));
}

/** Unverified questions practice can serve, per pattern and sub-pattern: [Tier-I, Tier-II, every exam]. */
export async function unverifiedByPattern(years: { from?: number; to?: number } = {}) {
  const rows = await db.$queryRaw<{ id: string; t1: bigint; t2: bigint; n: bigint }[]>`
    SELECT qp."patternId" id, count(*) FILTER (WHERE q."examTier"=1) t1, count(*) FILTER (WHERE q."examTier"=2) t2, count(*) n
    FROM "Question" q JOIN "QuestionPattern" qp ON qp."questionId"=q.id
    WHERE ${SQL_UNVERIFIED} AND ${SQL_SERVED}
      ${years.from ? Prisma.sql`AND q."examYear" >= ${years.from}` : Prisma.empty} ${years.to ? Prisma.sql`AND q."examYear" <= ${years.to}` : Prisma.empty}
    GROUP BY 1`;
  return new Map(rows.map((r) => [r.id, { "1": Number(r.t1), "2": Number(r.t2), all: Number(r.n) }]));
}
