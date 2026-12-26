import { redirect } from "next/navigation";
import Link from "next/link";
import { Empty, PageHeader } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday } from "@/lib/questions";
import { textOk } from "@/lib/text-status";

export const metadata = { title: "Daily sweep" };

/** Daily sweep: Theory recall → Flashcards → Due PYQs, each step handing over to the next. */
export default async function Sweep({ searchParams }: { searchParams: Promise<{ step?: string }> }) {
  const user = await requireUser();
  const step = Number((await searchParams).step ?? 1) || 1;
  const eod = endOfToday();
  if (step <= 1 && (await db.theoryState.count({ where: { userId: user.id, dueAt: { lte: eod } } }))) redirect(`/theory/review?new=0&then=${encodeURIComponent("/revision/sweep?step=2")}`);
  if (step <= 2 && (await db.flashcard.count({ where: { userId: user.id, dueAt: { lte: eod } } }))) redirect(`/flashcards/review?then=${encodeURIComponent("/revision/sweep?step=3")}`);
  if (step <= 3 && (await db.questionState.count({ where: { userId: user.id, suspended: false, retiredAt: null, dueAt: { lte: eod }, question: textOk(settingsOf(user).skipUnverified) } }))) redirect("/practice/start?mode=revision&back=/revision");
  return (
    <div className="space-y-4">
      <PageHeader kicker="Revision" title="Daily sweep" />
      <Empty title="Sweep complete">Theory, flashcards and due PYQs are all cleared for today. <Link href="/" className="text-violet">Back to the Command Center</Link></Empty>
    </div>
  );
}
