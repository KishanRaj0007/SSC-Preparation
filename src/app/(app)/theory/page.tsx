import { FileText, Plus, Zap } from "lucide-react";
import Link from "next/link";
import { Empty, HowTo, PageHeader, SUBJECT_SHORT, SubjectDot } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday } from "@/lib/questions";
import { TheoryKind } from "@prisma/client";

export const metadata = { title: "Theory Studio" };
const KINDS = Object.values(TheoryKind);

export default async function TheoryPage({ searchParams }: { searchParams: Promise<{ subject?: string; kind?: string; q?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const items = await db.theoryItem.findMany({
    where: {
      ...(sp.subject ? { subject: { code: sp.subject as never } } : {}),
      ...(sp.kind && KINDS.includes(sp.kind as TheoryKind) ? { kind: sp.kind as TheoryKind } : {}),
      ...(sp.q ? { OR: [{ title: { contains: sp.q, mode: "insensitive" } }, { body: { contains: sp.q, mode: "insensitive" } }] } : {}),
    },
    orderBy: [{ subject: { order: "asc" } }, { chapter: { order: "asc" } }, { title: "asc" }],
    include: { subject: { select: { code: true } }, chapter: { select: { name: true } }, states: { where: { userId: user.id }, select: { dueAt: true, lastResult: true } }, _count: { select: { patterns: true } } },
  });
  const due = await db.theoryState.count({ where: { userId: user.id, dueAt: { lte: endOfToday() } } });
  const unseen = items.filter((t) => !t.states.length).length;
  const link = (k: Record<string, string | undefined>) => `/theory?${new URLSearchParams(Object.entries({ ...sp, ...k }).filter(([, v]) => v) as [string, string][])}`;
  return (
    <div className="space-y-5">
      <PageHeader kicker="Theory Studio" title="Minimum sufficient theory"
        subtitle="Only what PYQs actually need: formulas, rules, shortcuts, exceptions, common mistakes and facts — each linked to the patterns that use it."
        actions={<div className="flex gap-2">
          <Link href="/theory/review" className="btn btn-primary"><Zap className="h-4 w-4" /> Recall drill ({due} due{unseen ? ` + ${unseen} new` : ""})</Link>
          <Link href={`/theory/sheet${sp.subject ? `?subject=${sp.subject}` : ""}`} className="btn btn-ghost"><FileText className="h-4 w-4" /> Formula sheet</Link>
          <Link href="/theory/new" className="btn btn-ghost"><Plus className="h-4 w-4" /> Add</Link>
        </div>} />
      <HowTo items={["Filter by subject and kind, or search. Unverified items are marked: check them against a standard text.", "Recall drill shows each item's prompt; grade yourself and it is rescheduled on the same 1 → 3 → 7 → 15 → 30 → 60-day ladder.", "Formula sheet builds a printable sheet (Save as PDF from the print dialog) or a Markdown download, per subject or chapter.", "Add your own items, with a custom kind label, a chapter, and a photo of your notes."]} />
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href={link({ subject: undefined })} className={`chip ${!sp.subject ? "chip-violet" : ""}`}>All subjects</Link>
        {Object.entries(SUBJECT_SHORT).map(([k, v]) => <Link key={k} href={link({ subject: k })} className={`chip ${sp.subject === k ? "chip-violet" : ""}`}>{v}</Link>)}
        <span className="mx-2 text-faint">|</span>
        <Link href={link({ kind: undefined })} className={`chip ${!sp.kind ? "chip-violet" : ""}`}>All kinds</Link>
        {KINDS.map((k) => <Link key={k} href={link({ kind: k })} className={`chip ${sp.kind === k ? "chip-violet" : ""}`}>{k.toLowerCase()}</Link>)}
        <form className="ml-auto"><input name="q" defaultValue={sp.q} placeholder="Search theory…" className="input !py-1.5 text-sm" /></form>
      </div>
      {items.length === 0 ? <Empty title="No theory items">Run the seed, or add your own.</Empty> : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {items.map((t) => (
            <Link key={t.id} href={`/theory/${t.slug}`} className="card card-hover block p-4">
              <div className="flex items-center gap-2 text-xs text-muted"><SubjectDot code={t.subject.code} />{t.kind === "CUSTOM" ? t.customKind ?? "custom" : t.kind.toLowerCase()} · {t.chapter?.name ?? SUBJECT_SHORT[t.subject.code]}</div>
              <div className="mt-1 font-medium">{t.title}</div>
              <div className="mt-1 line-clamp-3 text-sm text-muted">{t.body.replace(/[#$*`|\\]/g, " ")}</div>
              <div className="mt-2 flex flex-wrap gap-1">
                {!t.verified && <span className="chip chip-yellow">unverified</span>}
                {t.timeSensitive && <span className="chip chip-info">time-sensitive{t.asOf ? ` · as of ${t.asOf.toISOString().slice(0, 10)}` : ""}</span>}
                <span className="chip">{t.origin}</span>
                {t.imageKey && <span className="chip">photo</span>}
                {t._count.patterns > 0 && <span className="chip chip-violet">{t._count.patterns} patterns</span>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
