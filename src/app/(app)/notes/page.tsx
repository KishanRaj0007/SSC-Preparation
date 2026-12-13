import { Pin, Trash2 } from "lucide-react";
import Link from "next/link";
import { createCollection, deleteNote, saveNote } from "@/app/actions/study";
import { Md } from "@/components/markdown";
import { Card, Empty, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Notes" };
const KINDS = ["general", "formula", "grammar", "gk", "question"];

export default async function NotesPage({ searchParams }: { searchParams: Promise<{ kind?: string; edit?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const [notes, collections, bookmarks] = await Promise.all([
    db.note.findMany({ where: { userId: user.id, ...(sp.kind ? { kind: sp.kind } : {}) }, orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }], take: 200, include: { question: { select: { id: true, code: true } } } }),
    db.collection.findMany({ where: { userId: user.id }, include: { _count: { select: { items: true } } }, orderBy: { createdAt: "desc" } }),
    db.questionState.count({ where: { userId: user.id, bookmarked: true } }),
  ]);
  const editing = sp.edit ? notes.find((n) => n.id === sp.edit) : undefined;
  return (
    <div className="space-y-5">
      <PageHeader kicker="Your material" title="Notes, bookmarks & collections" />
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 text-sm">
            <Link href="/notes" className={`chip ${!sp.kind ? "chip-violet" : ""}`}>All</Link>
            {KINDS.map((k) => <Link key={k} href={`/notes?kind=${k}`} className={`chip ${sp.kind === k ? "chip-violet" : ""}`}>{k}</Link>)}
          </div>
          {notes.length === 0 ? <Empty title="No notes yet" /> : notes.map((n) => (
            <div key={n.id} className="card p-4">
              <div className="flex items-center gap-2 text-xs text-muted">
                {n.pinned && <Pin className="h-3 w-3 text-violet" />}<span className="chip">{n.kind}</span>
                {n.question && <Link href={`/questions/${n.question.id}`} className="font-mono hover:text-violet">{n.question.code}</Link>}
                <span className="ml-auto">{n.updatedAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</span>
                <Link href={`/notes?edit=${n.id}`} className="hover:text-violet">edit</Link>
                <form action={deleteNote}><input type="hidden" name="id" value={n.id} /><button title="Delete note" className="hover:text-bad"><Trash2 className="h-3.5 w-3.5" /></button></form>
              </div>
              {n.title && <div className="mt-1 font-medium">{n.title}</div>}
              <Md className="mt-1 text-sm">{n.body}</Md>
            </div>
          ))}
        </div>
        <div className="space-y-5">
          <Card title={editing ? "Edit note" : "New note"}>
            <form action={saveNote} className="space-y-2" key={editing?.id ?? "new"}>
              {editing && <input type="hidden" name="id" value={editing.id} />}
              <input name="title" defaultValue={editing?.title} placeholder="Title" className="input" />
              <select name="kind" defaultValue={editing?.kind ?? "general"} className="input">{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
              <textarea name="body" required rows={6} defaultValue={editing?.body} placeholder="Markdown & $math$ supported" className="textarea" />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="pinned" defaultChecked={editing?.pinned} /> Pin</label>
              <button className="btn btn-primary w-full">Save note</button>
            </form>
          </Card>
          <Card title="Bookmarks">
            <Link href="/questions?status=bookmarked" className="text-sm text-violet">{bookmarks} bookmarked questions →</Link>
          </Card>
          <Card title="Collections">
            <ul className="space-y-1 text-sm">{collections.map((c) => <li key={c.id}><Link href={`/questions?collection=${c.id}`} className="hover:text-violet">{c.name} · {c._count.items}</Link></li>)}</ul>
            <form action={createCollection} className="mt-3 flex gap-2"><input name="name" placeholder="New collection" className="input !py-1.5 text-sm" /><button className="btn btn-ghost btn-sm">Create</button></form>
            <p className="mt-2 text-xs text-muted">Add questions to a collection from the question page.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
