import { Trash2, Zap } from "lucide-react";
import Link from "next/link";
import { createCard, deleteCard } from "@/app/actions/study";
import { Card, Empty, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday } from "@/lib/questions";

export const metadata = { title: "Flashcards" };

export default async function FlashcardsPage({ searchParams }: { searchParams: Promise<{ deck?: string }> }) {
  const user = await requireUser();
  const { deck } = await searchParams;
  const eod = endOfToday();
  const [decks, dueByDeck, cards] = await Promise.all([
    db.flashcard.groupBy({ by: ["deck"], where: { userId: user.id }, _count: true, orderBy: { deck: "asc" } }),
    db.flashcard.groupBy({ by: ["deck"], where: { userId: user.id, dueAt: { lte: eod } }, _count: true }),
    db.flashcard.findMany({ where: { userId: user.id, ...(deck ? { deck } : {}) }, orderBy: { createdAt: "desc" }, take: 100 }),
  ]);
  const dueTotal = dueByDeck.reduce((a, d) => a + d._count, 0);
  return (
    <div className="space-y-5">
      <PageHeader kicker="Recall" title="Flashcards" subtitle="Formulas, vocabulary, idioms, one-word substitutions, GA facts — reviewed on the same adaptive ladder."
        actions={dueTotal ? <Link href={`/flashcards/review${deck ? `?deck=${encodeURIComponent(deck)}` : ""}`} className="btn btn-primary"><Zap className="h-4 w-4" /> Review {dueTotal} due</Link> : null} />
      <div className="flex flex-wrap gap-2">
        <Link href="/flashcards" className={`chip ${!deck ? "chip-violet" : ""}`}>All decks</Link>
        {decks.map((d) => {
          const due = dueByDeck.find((x) => x.deck === d.deck)?._count ?? 0;
          return <Link key={d.deck} href={`/flashcards?deck=${encodeURIComponent(d.deck)}`} className={`chip ${deck === d.deck ? "chip-violet" : ""}`}>{d.deck} · {d._count}{due ? ` (${due} due)` : ""}</Link>;
        })}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div>
          {cards.length === 0 ? <Empty title="No cards yet">Create one here, or use “Make flashcard” after answering a question.</Empty> : (
            <ul className="card divide-y divide-line">
              {cards.map((c) => (
                <li key={c.id} className="flex items-start gap-3 p-3 text-sm">
                  <div className="min-w-0 flex-1"><div className="line-clamp-2 font-medium">{c.front}</div><div className="line-clamp-2 text-muted">{c.back}</div>
                    <div className="mt-1 text-xs text-faint">{c.deck} · reviewed {c.reviews}× · due {c.dueAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</div></div>
                  <form action={deleteCard}><input type="hidden" name="id" value={c.id} /><button className="btn btn-ghost btn-sm" title="Delete card"><Trash2 className="h-3.5 w-3.5" /></button></form>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Card title="New card">
          <form action={createCard} className="space-y-2">
            <input name="deck" list="decks" placeholder="Deck (e.g. Idioms)" defaultValue={deck} className="input" />
            <datalist id="decks">{["Formulas", "Vocabulary", "Idioms", "One-word substitution", "Spellings", "GA facts", ...decks.map((d) => d.deck)].map((d) => <option key={d} value={d} />)}</datalist>
            <textarea name="front" required rows={3} placeholder="Front (question / prompt)" className="textarea" />
            <textarea name="back" required rows={4} placeholder="Back (answer — markdown & $math$ ok)" className="textarea" />
            <button className="btn btn-primary w-full">Add card</button>
          </form>
        </Card>
      </div>
    </div>
  );
}
