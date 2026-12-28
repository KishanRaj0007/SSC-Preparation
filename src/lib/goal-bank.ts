import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { GOAL_FROM } from "./goal";
import { SQL_SERVED } from "./text-status";

/** One pattern per question (the most detailed one). Its chapter is the question's chapter in the Goal Tracker. */
export const SQL_LEAF = Prisma.sql`leaf AS (
  SELECT DISTINCT ON (qp."questionId") qp."questionId" q, p.id, p.slug, p.name, p."chapterId" c FROM "QuestionPattern" qp JOIN "Pattern" p ON p.id=qp."patternId"
  ORDER BY qp."questionId", (p."parentId" IS NOT NULL) DESC, p.id)`;

/** The Goal Tracker's questions of one chapter. */
export async function goalChapterIds(chapterId: string) {
  const rows = await db.$queryRaw<{ id: string }[]>`
    WITH ${SQL_LEAF} SELECT q.id FROM "Question" q LEFT JOIN leaf ON leaf.q=q.id
    WHERE ${SQL_SERVED} AND q."examYear">=${GOAL_FROM} AND coalesce(leaf.c, q."chapterId")=${chapterId}`;
  return rows.map((r) => r.id);
}

/** Bonus: everything older than the goal, or without a year. */
export const BONUS: Prisma.QuestionWhereInput = { OR: [{ examYear: { lt: GOAL_FROM } }, { examYear: null }] };
