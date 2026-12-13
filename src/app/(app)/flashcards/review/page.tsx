import { Empty, PageHeader } from "@/components/ui";
import { RecallDeck } from "@/components/recall-deck";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday } from "@/lib/questions";

export const metadata = { title: "Flashcard review" };

export default async function CardReview({ searchParams }: { searchParams: Promise<{ deck?: string }> }) {
  const user = await requireUser();
  const { deck } = await searchParams;
  const cards = await db.flashcard.findMany({ where: { userId: user.id, dueAt: { lte: endOfToday() }, ...(deck ? { deck } : {}) }, orderBy: { dueAt: "asc" }, take: 150 });
  return (
    <div className="space-y-5">
      <PageHeader kicker="Flashcards" title={deck ? `Review · ${deck}` : "Review due cards"} subtitle={`${cards.length} due`} />
      {cards.length ? <RecallDeck type="card" doneHref="/flashcards" items={cards.map((c) => ({ id: c.id, front: c.front, back: c.back, meta: c.deck, href: c.questionId ? `/questions/${c.questionId}` : undefined }))} />
        : <Empty title="No cards due">Come back later.</Empty>}
    </div>
  );
}
