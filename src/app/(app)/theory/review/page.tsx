import { Empty, PageHeader, SUBJECT_SHORT } from "@/components/ui";
import { RecallDeck } from "@/components/recall-deck";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday } from "@/lib/questions";

export const metadata = { title: "Theory recall" };

export default async function TheoryReview({ searchParams }: { searchParams: Promise<{ subject?: string; new?: string; then?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const subj = sp.subject ? { subject: { code: sp.subject as never } } : {};
  const due = await db.theoryItem.findMany({ where: { ...subj, states: { some: { userId: user.id, dueAt: { lte: endOfToday() } } } }, take: 60, include: { subject: true } });
  const fresh = await db.theoryItem.findMany({ where: { ...subj, states: { none: { userId: user.id } } }, take: sp.new != null ? Math.max(0, Number(sp.new) || 0) : 10, orderBy: { createdAt: "asc" }, include: { subject: true } });
  const items = [...due, ...fresh].map((t) => ({
    id: t.id, front: t.recallPrompt || `Recall: **${t.title}**`, back: `### ${t.title}\n\n${t.body}${t.example ? `\n\n**Example:** ${t.example}` : ""}`,
    meta: `${SUBJECT_SHORT[t.subject.code]} · ${t.kind.toLowerCase()}`, href: `/theory/${t.slug}`,
  }));
  return (
    <div className="space-y-5">
      <PageHeader kicker="Theory Studio" title="Recall drill" subtitle={`${due.length} due · ${fresh.length} new`} />
      {items.length ? <RecallDeck items={items} type="theory" doneHref={sp.then?.startsWith("/") ? sp.then : "/theory"} doneLabel={sp.then ? "Continue sweep →" : undefined} /> : <Empty title="Nothing to recall now">All theory items are scheduled for later.{sp.then?.startsWith("/") && <> <a href={sp.then} className="text-violet">Continue →</a></>}</Empty>}
    </div>
  );
}
