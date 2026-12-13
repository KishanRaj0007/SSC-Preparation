import { notFound } from "next/navigation";
import { PracticePlayer } from "@/components/practice-player";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Practice" };

export default async function PracticeSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const s = await db.practiceSession.findFirst({ where: { id, userId: user.id } });
  if (!s) notFound();
  return (
    <PracticePlayer sessionId={s.id} title={s.title} ids={s.questionIds} startAt={s.position >= s.questionIds.length ? 0 : s.position}
      targetSec={settingsOf(user).targetSeconds as Record<string, number>} timed={s.timed} />
  );
}
