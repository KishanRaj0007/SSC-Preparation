import { Prisma } from "@prisma/client";
import { Image as ImageIcon, Trash2, Zap } from "lucide-react";
import Link from "next/link";
import { createCard, deleteCard } from "@/app/actions/study";
import { CardImageEditor } from "@/components/card-image-editor";
import { Card, Empty, HowTo, PageHeader, SUBJECT_SHORT, SubjectDot } from "@/components/ui";
import { requireUser, SUBJECTS } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday } from "@/lib/questions";

export const metadata = { title: "Flashcards" };

type SP = { deck?: string; subject?: string; chapter?: string; q?: string; due?: string };

export default async function FlashcardsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const eod = endOfToday();
  const where: Prisma.FlashcardWhereInput = {
    userId: user.id,
    ...(sp.deck ? { deck: sp.deck } : {}),
    ...(sp.subject ? { subject: sp.subject as never } : {}),
    ...(sp.chapter ? { chapterId: sp.chapter } : {}),
    ...(sp.due === "1" ? { dueAt: { lte: eod } } : {}),
    ...(sp.q ? { OR: [{ front: { contains: sp.q, mode: "insensitive" } }, { back: { contains: sp.q, mode: "insensitive" } }] } : {}),
  };
  const [decks, dueByDeck, cards, matching, chapters, bySubject] = await Promise.all([
    db.flashcard.groupBy({ by: ["deck"], where: { userId: user.id }, _count: true, orderBy: { deck: "asc" } }),
    db.flashcard.groupBy({ by: ["deck"], where: { userId: user.id, dueAt: { lte: eod } }, _count: true }),
    db.flashcard.findMany({ where, orderBy: { createdAt: "desc" }, take: 100 }),
    db.flashcard.count({ where }),
    db.chapter.findMany({ orderBy: [{ subject: { order: "asc" } }, { order: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } }),
    db.flashcard.groupBy({ by: ["subject"], where: { userId: user.id }, _count: true }),
  ]);
  const dueTotal = dueByDeck.reduce((a, d) => a + d._count, 0);
  const chName = new Map(chapters.map((c) => [c.id, c.name]));
  const filt = new URLSearchParams(Object.entries({ deck: sp.deck, subject: sp.subject, chapter: sp.chapter }).filter(([, v]) => v) as [string, string][]);
  return (
    <div className="space-y-5">
      <PageHeader kicker="Recall" title="Flashcards" subtitle="Formulas, vocabulary, idioms, one-word substitutions, GA facts, diagrams: reviewed on the same 1 → 3 → 7 → 15 → 30 → 60-day ladder."
        actions={dueTotal ? <Link href={`/flashcards/review${filt.size ? `?${filt}` : ""}`} className="btn btn-primary"><Zap className="h-4 w-4" /> Review {dueTotal} due</Link> : null} />
      <HowTo items={[
        "Review due: cards scheduled for today, oldest first. Space reveals, keys 1–4 grade (Forgot / Hard / Good / Easy). Forgot cards come back once more at the end of the session.",
        "Rapid-fire test: any cards matching your filters, due or not, in random order with a count you choose. Ratings still reschedule them.",
        "Image cards: add or paste a picture, then drag on it to draw masks (image occlusion). The masks hide those parts until you reveal.",
        "Tag cards with a subject and chapter to filter and test them by topic. Cards made from wrong answers or theory items are created from the question / theory pages.",
      ]} />
      <div className="flex flex-wrap gap-2">
        <Link href="/flashcards" className={`chip ${!sp.deck ? "chip-violet" : ""}`}>All decks</Link>
        {decks.map((d) => {
          const due = dueByDeck.find((x) => x.deck === d.deck)?._count ?? 0;
          return <Link key={d.deck} href={`/flashcards?deck=${encodeURIComponent(d.deck)}`} className={`chip ${sp.deck === d.deck ? "chip-violet" : ""}`}>{d.deck} · {d._count}{due ? ` (${due} due)` : ""}</Link>;
        })}
      </div>
      <Card>
        <form className="flex flex-wrap items-end gap-2 text-sm">
          {sp.deck && <input type="hidden" name="deck" value={sp.deck} />}
          <label><span className="label">Subject</span><select name="subject" defaultValue={sp.subject ?? ""} className="input"><option value="">All</option>{SUBJECTS.map((k) => <option key={k} value={k}>{SUBJECT_SHORT[k]} ({bySubject.find((b) => b.subject === k)?._count ?? 0})</option>)}</select></label>
          <label><span className="label">Topic (chapter)</span><select name="chapter" defaultValue={sp.chapter ?? ""} className="input max-w-xs"><option value="">All</option>{chapters.filter((c) => !sp.subject || c.subject.code === sp.subject).map((c) => <option key={c.id} value={c.id}>{SUBJECT_SHORT[c.subject.code]} · {c.name}</option>)}</select></label>
          <label><span className="label">Search</span><input name="q" defaultValue={sp.q} placeholder="word, formula…" className="input" /></label>
          <label className="flex items-center gap-1.5 pb-2"><input type="checkbox" name="due" value="1" defaultChecked={sp.due === "1"} /> due only</label>
          <button className="btn">Filter</button>
          <span className="pb-2 text-xs text-muted">{matching} match</span>
        </form>
        <form action="/flashcards/review" className="mt-3 flex flex-wrap items-end gap-2 border-t border-line pt-3 text-sm">
          <input type="hidden" name="all" value="1" /><input type="hidden" name="shuffle" value="1" />
          {sp.deck && <input type="hidden" name="deck" value={sp.deck} />}
          {sp.subject && <input type="hidden" name="subject" value={sp.subject} />}
          {sp.chapter && <input type="hidden" name="chapter" value={sp.chapter} />}
          <span className="pb-2 font-semibold">Rapid-fire test on these filters:</span>
          <label><span className="label">Cards</span><select name="limit" defaultValue="20" className="input">{[10, 20, 30, 50, 100, 300].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
          <button className="btn btn-violet" disabled={!matching}><Zap className="h-4 w-4" /> Start rapid-fire</button>
        </form>
      </Card>
      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <div>
          {cards.length === 0 ? <Empty title="No cards here">Create one, or use “Make flashcard” after answering a question.</Empty> : (
            <ul className="card divide-y divide-line">
              {cards.map((c) => (
                <li key={c.id} className="flex items-start gap-3 p-3 text-sm">
                  <div className="min-w-0 flex-1"><div className="line-clamp-2 font-medium">{c.imageKey && <ImageIcon className="mr-1 inline h-3.5 w-3.5 text-violet" />}{c.front}</div><div className="line-clamp-2 text-muted">{c.back}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-faint">{c.subject && <><SubjectDot code={c.subject} />{SUBJECT_SHORT[c.subject]}</>}{c.chapterId && <span>· {chName.get(c.chapterId)}</span>}<span>· {c.deck} · reviewed {c.reviews}× · due {c.dueAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</span>{Array.isArray(c.occlusions) && c.occlusions.length > 0 && <span className="chip !py-0">{c.occlusions.length} masks</span>}</div></div>
                  <form action={deleteCard}><input type="hidden" name="id" value={c.id} /><button className="btn btn-ghost btn-sm" title="Delete card"><Trash2 className="h-3.5 w-3.5" /></button></form>
                </li>
              ))}
            </ul>
          )}
          {matching > cards.length && <p className="mt-2 text-xs text-muted">Showing the newest 100 of {matching}.</p>}
        </div>
        <Card title="New card">
          <form action={createCard} className="space-y-2">
            <input name="deck" list="decks" placeholder="Deck (e.g. Idioms)" defaultValue={sp.deck} className="input" />
            <datalist id="decks">{["Formulas", "Vocabulary", "Idioms", "One-word substitution", "Spellings", "GA facts", "Diagrams", ...decks.map((d) => d.deck)].map((d) => <option key={d} value={d} />)}</datalist>
            <div className="grid grid-cols-2 gap-2">
              <select name="subject" defaultValue={sp.subject ?? ""} className="input"><option value="">Subject</option>{SUBJECTS.map((k) => <option key={k} value={k}>{SUBJECT_SHORT[k]}</option>)}</select>
              <select name="chapterId" defaultValue={sp.chapter ?? ""} className="input"><option value="">Topic</option>{chapters.map((c) => <option key={c.id} value={c.id}>{SUBJECT_SHORT[c.subject.code]} · {c.name}</option>)}</select>
            </div>
            <textarea name="front" rows={3} placeholder="Front (question / prompt). Optional for masked image cards." className="textarea" />
            <textarea name="back" rows={4} placeholder="Back (answer: markdown & $math$ ok)" className="textarea" />
            <CardImageEditor />
            <button className="btn btn-primary w-full">Add card</button>
          </form>
        </Card>
      </div>
    </div>
  );
}
