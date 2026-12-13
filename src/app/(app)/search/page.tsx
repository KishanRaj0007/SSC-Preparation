import Link from "next/link";
import { Empty, PageHeader, SubjectDot } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { searchIds } from "@/lib/questions";
import { plain } from "@/lib/plain";

export const metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const q = (await searchParams).q?.trim() ?? "";
  if (!q) return <div className="space-y-5"><PageHeader title="Search" /><Empty title="Type something in the search box" /></div>;
  const ids = await searchIds(q, 50);
  const [questions, theory, patterns, notes] = await Promise.all([
    db.question.findMany({ where: { id: { in: ids } }, select: { id: true, code: true, text: true, examRaw: true, subject: { select: { code: true } } } }),
    db.theoryItem.findMany({ where: { OR: [{ title: { contains: q, mode: "insensitive" } }, { body: { contains: q, mode: "insensitive" } }] }, take: 12, select: { slug: true, title: true, kind: true } }),
    db.pattern.findMany({ where: { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] }, take: 12, select: { slug: true, name: true } }),
    db.note.findMany({ where: { userId: user.id, OR: [{ title: { contains: q, mode: "insensitive" } }, { body: { contains: q, mode: "insensitive" } }] }, take: 12, select: { id: true, title: true, body: true } }),
  ]);
  const order = new Map(ids.map((id, i) => [id, i]));
  questions.sort((a, b) => order.get(a.id)! - order.get(b.id)!);
  return (
    <div className="space-y-5">
      <PageHeader kicker="Search" title={`“${q}”`} subtitle={`${questions.length} questions · ${theory.length} theory · ${patterns.length} patterns · ${notes.length} notes`} />
      {(patterns.length > 0 || theory.length > 0) && (
        <div className="flex flex-wrap gap-1.5">
          {patterns.map((p) => <Link key={p.slug} href={`/patterns/${p.slug}`} className="chip chip-violet">pattern · {p.name}</Link>)}
          {theory.map((t) => <Link key={t.slug} href={`/theory/${t.slug}`} className="chip chip-info">{t.kind.toLowerCase()} · {t.title}</Link>)}
        </div>
      )}
      {notes.length > 0 && <div className="card divide-y divide-line">{notes.map((n) => <Link key={n.id} href={`/notes?edit=${n.id}`} className="block p-3 text-sm hover:bg-panel-2"><b>{n.title || "Note"}</b> <span className="text-muted">{n.body.slice(0, 120)}</span></Link>)}</div>}
      {questions.length === 0 ? <Empty title="No questions matched" /> : (
        <ul className="card divide-y divide-line">{questions.map((x) => (
          <li key={x.id}><Link href={`/questions/${x.id}`} className="flex gap-3 p-3 hover:bg-panel-2"><SubjectDot code={x.subject.code} className="mt-1.5" />
            <div className="min-w-0"><div className="line-clamp-2 text-sm">{plain(x.text)}</div><div className="text-xs text-muted"><span className="font-mono">{x.code}</span> · {x.examRaw}</div></div></Link></li>
        ))}</ul>
      )}
    </div>
  );
}
