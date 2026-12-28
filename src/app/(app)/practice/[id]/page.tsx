import { notFound } from "next/navigation";
import { PracticePlayer } from "@/components/practice-player";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { sessionProgress } from "@/lib/practice-progress";

export const metadata = { title: "Practice" };

export default async function PracticeSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const s = await db.practiceSession.findFirst({ where: { id, userId: user.id } });
  if (!s) notFound();
  const st = settingsOf(user);
  const f = (s.filters ?? {}) as { hardcap?: string; silent?: boolean; total?: number; offset?: number; limit?: number; query?: string };
  const { unverified, results } = await sessionProgress(user.id, s);
  return (
    <PracticePlayer unverified={unverified} hideUnverified={st.skipUnverified} sessionId={s.id} title={s.title} ids={s.questionIds} startAt={s.position} saved={results}
      targetSec={st.targetSeconds} targetSecT2={st.targetSecondsT2} timed={s.timed} hardCap={f.hardcap === "1"} silent={f.silent || st.silentTimer}
      nextBatch={f.total && f.total > (f.offset ?? 0) + s.questionIds.length && f.query ? `/practice/start?${f.query}&offset=${(f.offset ?? 0) + (f.limit ?? s.questionIds.length)}&after=${s.id}` : null} />
  );
}
