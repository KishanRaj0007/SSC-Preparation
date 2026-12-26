import { notFound } from "next/navigation";
import { PracticePlayer } from "@/components/practice-player";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { TEXT_UNVERIFIED } from "@/lib/text-status";

export const metadata = { title: "Practice" };

export default async function PracticeSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const s = await db.practiceSession.findFirst({ where: { id, userId: user.id } });
  if (!s) notFound();
  const st = settingsOf(user);
  const f = (s.filters ?? {}) as { hardcap?: string; silent?: boolean; total?: number; offset?: number; limit?: number; query?: string };
  // a chosen question, or a set made of unverified ones on purpose, is never thinned out
  const onPurpose = s.mode === "single" || /verification=(text_unverified|needs_review)/.test(f.query ?? "");
  const unverified = onPurpose ? [] : (await db.question.findMany({ where: { AND: [{ id: { in: s.questionIds } }, TEXT_UNVERIFIED] }, select: { id: true } })).map((q) => q.id);
  return (
    <PracticePlayer unverified={unverified} hideUnverified={st.skipUnverified} sessionId={s.id} title={s.title} ids={s.questionIds} startAt={s.position >= s.questionIds.length ? 0 : s.position}
      targetSec={st.targetSeconds} targetSecT2={st.targetSecondsT2} timed={s.timed} hardCap={f.hardcap === "1"} silent={f.silent || st.silentTimer}
      nextBatch={f.total && f.total > (f.offset ?? 0) + s.questionIds.length && f.query ? `/practice/start?${f.query}&offset=${(f.offset ?? 0) + (f.limit ?? s.questionIds.length)}&after=${s.id}` : null} />
  );
}
