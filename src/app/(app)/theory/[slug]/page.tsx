import { Play } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteTheory } from "@/app/actions/content";
import { cardFromTheory } from "@/app/actions/study";
import { fileUrl } from "@/lib/constants";
import { Md } from "@/components/markdown";
import { TheoryForm } from "@/components/theory-form";
import { Card, PageHeader, SUBJECT_SHORT } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Theory" };

export default async function TheoryItemPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ edit?: string }> }) {
  const user = await requireUser();
  const { slug } = await params;
  const { edit } = await searchParams;
  const t = await db.theoryItem.findUnique({
    where: { slug },
    include: {
      subject: true, chapter: true, patterns: { include: { pattern: { select: { id: true, slug: true, name: true, frequency: true } } } },
      states: { where: { userId: user.id } }, _count: { select: { questions: true } },
    },
  });
  if (!t) notFound();
  const st = t.states[0];
  const chapters = edit ? await db.chapter.findMany({ orderBy: [{ subject: { order: "asc" } }, { order: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } }) : [];
  const owner = user.role === "OWNER";
  return (
    <div className="space-y-5">
      <PageHeader kicker={`${SUBJECT_SHORT[t.subject.code]} · ${t.kind === "CUSTOM" ? t.customKind ?? "custom" : t.kind.toLowerCase()}${t.chapter ? ` · ${t.chapter.name}` : ""}`} title={t.title}
        actions={owner ? <Link href={edit ? `/theory/${t.slug}` : `/theory/${t.slug}?edit=1`} className="btn btn-ghost btn-sm">{edit ? "Close editor" : "Edit"}</Link> : null} />
      <div className="flex flex-wrap gap-1.5 text-xs">
        <span className={`chip ${t.verified ? "chip-green" : "chip-yellow"}`}>{t.verified ? "verified" : "not verified yet — check against a standard text"}</span>
        <span className="chip">origin: {t.origin}</span>
        {t.timeSensitive && <span className="chip chip-info">time-sensitive{t.asOf ? ` · as of ${t.asOf.toISOString().slice(0, 10)}` : ""}</span>}
        {st && <span className="chip">reviewed {st.reviews}× · next {st.dueAt?.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) ?? "—"}</span>}
      </div>
      {edit && owner ? (
        <Card title="Edit theory"><TheoryForm chapters={chapters.map((c) => ({ id: c.id, name: c.name, subject: c.subject.code }))} item={{ ...t, subject: t.subject.code, asOf: t.asOf?.toISOString().slice(0, 10) ?? "" }} /></Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Card><Md>{t.body}</Md></Card>
            {t.imageKey && <Card title="Photo"><a href={fileUrl(t.imageKey)} target="_blank" rel="noreferrer"><img src={fileUrl(t.imageKey)} alt={t.title} className="max-h-[70vh] rounded border border-line" /></a></Card>}
            {t.example && <Card title="Worked example"><Md>{t.example}</Md></Card>}
          </div>
          <div className="space-y-5">
            <form action={cardFromTheory}><input type="hidden" name="id" value={t.id} /><button className="btn btn-ghost btn-sm w-full">Make a flashcard of this</button></form>
            {t.recallPrompt && <Card title="Recall prompt"><p className="text-sm">{t.recallPrompt}</p></Card>}
            <Card title="Used by patterns">
              {t.patterns.length === 0 ? <p className="text-sm text-muted">Not linked to a pattern.</p> : (
                <ul className="space-y-2">{t.patterns.map(({ pattern: p }) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                    <Link href={`/patterns/${p.slug}`} className="hover:text-violet">{p.name} <span className="text-xs text-muted">· {p.frequency} PYQs</span></Link>
                    <Link prefetch={false} href={`/practice/start?mode=pattern&pattern=${p.id}&limit=15`} className="btn btn-ghost btn-sm" title="Practise"><Play className="h-3.5 w-3.5" /></Link>
                  </li>
                ))}</ul>
              )}
            </Card>
            {owner && (t.origin === "user" || t.origin === "ai") && <form action={deleteTheory}><input type="hidden" name="id" value={t.id} /><button className="btn btn-ghost btn-sm w-full text-bad">Delete this item</button></form>}
            {t.sourceNote && <Card title="Source"><p className="text-sm text-muted">{t.sourceNote}</p></Card>}
          </div>
        </div>
      )}
    </div>
  );
}
