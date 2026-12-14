import { Prisma } from "@prisma/client";
import { Empty, PageHeader } from "@/components/ui";
import { RecallDeck } from "@/components/recall-deck";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday } from "@/lib/questions";
import { readUrl } from "@/lib/storage";

export const metadata = { title: "Flashcard review" };

type SP = { deck?: string; subject?: string; chapter?: string; then?: string; all?: string; limit?: string; shuffle?: string };

/** Due cards (or, with all=1, a rapid-fire run over any cards that match the filters). */
export default async function CardReview({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const where: Prisma.FlashcardWhereInput = {
    userId: user.id,
    ...(sp.all === "1" ? {} : { dueAt: { lte: endOfToday() } }),
    ...(sp.deck ? { deck: sp.deck } : {}),
    ...(sp.subject ? { subject: sp.subject as never } : {}),
    ...(sp.chapter ? { chapterId: sp.chapter } : {}),
  };
  const take = Math.min(300, Number(sp.limit ?? 150) || 150);
  let cards = await db.flashcard.findMany({ where, orderBy: { dueAt: "asc" }, take: sp.shuffle === "1" ? 1000 : take });
  if (sp.shuffle === "1") cards = cards.sort(() => Math.random() - 0.5).slice(0, take);
  const items = await Promise.all(cards.map(async (c) => ({
    id: c.id, front: c.front, back: c.back, meta: c.deck, href: c.questionId ? `/questions/${c.questionId}` : undefined,
    image: c.imageKey ? await readUrl(c.imageKey) : undefined, occlusions: (c.occlusions as { x: number; y: number; w: number; h: number }[]) ?? [],
  })));
  const then = sp.then?.startsWith("/") ? sp.then : undefined;
  return (
    <div className="space-y-5">
      <PageHeader kicker="Flashcards" title={sp.all === "1" ? "Rapid-fire run" : sp.deck ? `Review · ${sp.deck}` : "Review due cards"} subtitle={`${cards.length} card${cards.length === 1 ? "" : "s"}${sp.all === "1" ? " (any due date; ratings still reschedule them)" : " due"}`} />
      {cards.length ? <RecallDeck type="card" doneHref={then ?? "/flashcards"} doneLabel={then ? "Continue sweep →" : undefined} items={items} />
        : <Empty title="No cards here">Come back later.{then && <> <a href={then} className="text-violet">Continue →</a></>}</Empty>}
    </div>
  );
}
