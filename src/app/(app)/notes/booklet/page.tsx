import { Download } from "lucide-react";
import Link from "next/link";
import { Md } from "@/components/markdown";
import { PrintButton } from "@/components/print-button";
import { Empty, PageHeader, SUBJECT_SHORT } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { noteQuery, noteWhere, type NoteSP } from "@/lib/notes";

export const metadata = { title: "Notes booklet" };

export default async function BookletPage({ searchParams }: { searchParams: Promise<NoteSP> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const notes = await db.note.findMany({
    where: noteWhere(user.id, sp), take: 2000,
    orderBy: [{ subject: "asc" }, { chapter: { order: "asc" } }, { pinned: "desc" }, { createdAt: "asc" }],
    include: { chapter: { select: { name: true } } },
  });
  const groups = new Map<string, typeof notes>();
  for (const n of notes) {
    const k = `${n.subject ? SUBJECT_SHORT[n.subject] : "No subject"} · ${n.chapter?.name ?? "No topic"}`;
    groups.set(k, [...(groups.get(k) ?? []), n]);
  }
  return (
    <div className="space-y-5">
      <div className="print:hidden">
        <PageHeader kicker="Notes" title="Booklet" subtitle={`${notes.length} notes in ${groups.size} topics, using the filter from the Notes page.`}
          actions={<div className="flex gap-2"><PrintButton label="Print / Save PDF" /><a href={`/api/notes/export?${noteQuery(sp)}`} className="btn btn-ghost"><Download className="h-4 w-4" /> Markdown</a><Link href={`/notes?${noteQuery(sp)}`} className="btn btn-ghost">← Notes</Link></div>} />
      </div>
      {notes.length === 0 ? <Empty title="No notes match" /> : (
        <div className="printable space-y-6">
          <h1 className="hidden font-display text-2xl font-bold print:block">My notes</h1>
          <nav className="card p-4 text-sm print:border-0"><div className="mb-1 font-semibold">Contents</div><ol className="list-decimal pl-5">{[...groups.keys()].map((k) => <li key={k}>{k} ({groups.get(k)!.length})</li>)}</ol></nav>
          {[...groups.entries()].map(([k, list]) => (
            <section key={k}>
              <h2 className="mb-2 border-b border-line pb-1 font-display text-lg font-semibold">{k}</h2>
              <div className="space-y-3">{list.map((n) => (
                <article key={n.id} className="break-inside-avoid rounded-lg border border-line p-3 text-sm">
                  {n.title && <h3 className="font-semibold">{n.title}</h3>}
                  <Md>{n.body}</Md>
                  {n.tags.length > 0 && <div className="mt-1 text-xs text-faint">{n.tags.map((t) => `#${t}`).join(" ")}</div>}
                </article>
              ))}</div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
