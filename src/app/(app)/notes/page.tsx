import { Archive, BookOpen, Brain, Pin, Play, Tag, Trash2, X } from "lucide-react";
import Link from "next/link";
import { addNoteTag, bulkNotes, deleteCollection, deleteNoteById, deleteTagEverywhere, removeNoteTag, renameCollection } from "@/app/actions/notes";
import { createCollection } from "@/app/actions/study";
import { Md } from "@/components/markdown";
import { NoteEditor } from "@/components/note-editor";
import { SetSizeBar, StartButton } from "@/components/set-size";
import { TextFilter } from "@/components/text-filter";
import { Card, Empty, HowTo, PageHeader, SUBJECT_SHORT, SubjectDot } from "@/components/ui";
import { requireUser, SUBJECTS } from "@/lib/auth";
import { BOOKMARK_TAGS } from "@/lib/constants";
import { db } from "@/lib/db";
import { noteQuery, noteWhere, type NoteSP } from "@/lib/notes";

export const metadata = { title: "Notes" };
const KINDS = ["general", "formula", "grammar", "gk", "question", "mistake", "shortcut"];

type SP = NoteSP & { tab?: string; edit?: string };

export default async function NotesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const tab = sp.tab ?? "notes";
  const filt: NoteSP = { kind: sp.kind, subject: sp.subject, chapter: sp.chapter, tag: sp.tag, q: sp.q, archived: sp.archived, pinned: sp.pinned };
  const qs = noteQuery(filt);
  const back = `/notes${qs ? `?${qs}` : ""}`;
  const [notes, total, collections, chapters, allTags, bmStates, archivedCount] = await Promise.all([
    tab === "notes" ? db.note.findMany({ where: noteWhere(user.id, filt), orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }], take: 200, include: { question: { select: { id: true, code: true } }, chapter: { select: { name: true } } } }) : [],
    db.note.count({ where: noteWhere(user.id, filt) }),
    db.collection.findMany({ where: { userId: user.id }, include: { _count: { select: { items: true } } }, orderBy: { createdAt: "desc" } }),
    db.chapter.findMany({ orderBy: [{ subject: { order: "asc" } }, { order: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } }),
    db.$queryRaw<{ tag: string; n: bigint }[]>`SELECT unnest(tags) tag, count(*) n FROM "Note" WHERE "userId" = ${user.id} GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 60`,
    db.questionState.findMany({ where: { userId: user.id, bookmarked: true }, select: { bookmarkTags: true } }),
    db.note.count({ where: { userId: user.id, archived: true } }),
  ]);
  const ch = chapters.map((c) => ({ id: c.id, name: c.name, subject: c.subject.code }));
  const editing = sp.edit ? await db.note.findFirst({ where: { id: sp.edit, userId: user.id } }) : null;
  const link = (k: Partial<SP>) => `/notes?${noteQuery({ ...filt, ...k } as NoteSP)}`;
  const tagCount = (t: string) => bmStates.filter((b) => b.bookmarkTags.includes(t)).length;
  const untagged = bmStates.filter((b) => !b.bookmarkTags.length).length;

  return (
    <div className="space-y-5">
      <PageHeader kicker="Your material" title="Notes, bookmarks & collections"
        actions={tab === "notes" ? <div className="flex flex-wrap gap-2">
          <Link href={`/notes/recall?${qs}`} className="btn btn-primary"><Brain className="h-4 w-4" /> Active recall ({total})</Link>
          <Link href={`/notes/booklet?${qs}`} className="btn btn-ghost"><BookOpen className="h-4 w-4" /> Booklet / export</Link>
        </div> : null} />
      <div className="flex flex-wrap gap-2">
        {[["notes", "Notes"], ["bookmarks", `Bookmarks · ${bmStates.length}`], ["collections", `Collections · ${collections.length}`]].map(([k, l]) => <Link key={k} href={`/notes?tab=${k}`} className={`chip ${tab === k ? "chip-violet" : ""}`}>{l}</Link>)}
      </div>

      {tab === "notes" && <>
        <HowTo items={[
          "Every note needs a subject and a topic (chapter), so notes can be filtered, recalled and exported by topic. Tags are free: type them comma-separated, click × on a tag to remove it, or delete a tag from all notes in the tag list.",
          "Paste a screenshot straight into the note text (or use Insert image): it is uploaded privately and embedded.",
          "Active recall shows each note's title first; recall the content, then reveal. Booklet builds a printable booklet (Save as PDF) or a Markdown download of the filtered notes.",
          "Tick notes to archive, move to another topic, tag, merge (into the oldest note, keeping every body) or delete them together. Archived notes are hidden unless you open Archived.",
        ]} />
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            <form className="card flex flex-wrap items-end gap-2 p-3 text-sm">
              <input type="hidden" name="tab" value="notes" />
              <label><span className="label">Search</span><input name="q" defaultValue={sp.q} placeholder="text or tag" className="input" /></label>
              <label><span className="label">Subject</span><select name="subject" defaultValue={sp.subject ?? ""} className="input"><option value="">All</option>{SUBJECTS.map((k) => <option key={k} value={k}>{SUBJECT_SHORT[k]}</option>)}</select></label>
              <label><span className="label">Topic</span><select name="chapter" defaultValue={sp.chapter ?? ""} className="input max-w-[14rem]"><option value="">All</option>{ch.filter((c) => !sp.subject || c.subject === sp.subject).map((c) => <option key={c.id} value={c.id}>{SUBJECT_SHORT[c.subject]} · {c.name}</option>)}</select></label>
              <label><span className="label">Kind</span><select name="kind" defaultValue={sp.kind ?? ""} className="input"><option value="">All</option>{KINDS.map((k) => <option key={k}>{k}</option>)}</select></label>
              {sp.tag && <input type="hidden" name="tag" value={sp.tag} />}
              <label className="flex items-center gap-1 pb-2"><input type="checkbox" name="archived" value="1" defaultChecked={sp.archived === "1"} /> archived ({archivedCount})</label>
              <button className="btn">Filter</button>
              <span className="pb-2 text-xs text-muted">{total} notes</span>
            </form>
            {allTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <Tag className="h-3.5 w-3.5 text-faint" />
                {allTags.map((t) => (
                  <span key={t.tag} className={`chip !py-0 ${sp.tag === t.tag ? "chip-violet" : ""}`}>
                    <Link href={link({ tag: sp.tag === t.tag ? undefined : t.tag })}>#{t.tag} · {Number(t.n)}</Link>
                    {sp.tag === t.tag && <form action={deleteTagEverywhere} className="ml-1 inline"><input type="hidden" name="tag" value={t.tag} /><button title="Remove this tag from all notes" className="text-faint hover:text-bad"><X className="h-3 w-3" /></button></form>}
                  </span>
                ))}
              </div>
            )}
            <form id="bulk" action={bulkNotes} className="card flex flex-wrap items-center gap-2 p-2 text-xs">
              <input type="hidden" name="back" value={back} />
              <span className="font-semibold">With ticked notes:</span>
              <button name="op" value={sp.archived === "1" ? "unarchive" : "archive"} className="btn btn-sm"><Archive className="h-3.5 w-3.5" /> {sp.archived === "1" ? "Unarchive" : "Archive"}</button>
              <button name="op" value="merge" className="btn btn-sm">Merge</button>
              <select name="chapterId" className="input !w-auto !py-1 text-xs" defaultValue=""><option value="">Move to topic…</option>{ch.map((c) => <option key={c.id} value={c.id}>{SUBJECT_SHORT[c.subject]} · {c.name}</option>)}</select>
              <button name="op" value="move" className="btn btn-sm">Move</button>
              <input name="tag" placeholder="tag" className="input !w-24 !py-1 text-xs" />
              <button name="op" value="tag" className="btn btn-sm">Add tag</button>
              <button name="op" value="delete" className="btn btn-sm text-bad">Delete</button>
            </form>
            {notes.length === 0 ? <Empty title="No notes here" /> : notes.map((n) => (
              <div key={n.id} className="card p-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <input type="checkbox" name="ids" value={n.id} form="bulk" aria-label="Select note" />
                  {n.pinned && <Pin className="h-3 w-3 text-violet" />}<span className="chip">{n.kind}</span>
                  {n.subject && <span className="flex items-center gap-1"><SubjectDot code={n.subject} />{SUBJECT_SHORT[n.subject]}{n.chapter ? ` · ${n.chapter.name}` : ""}</span>}
                  {!n.chapterId && <Link href={`/notes?edit=${n.id}`} className="chip chip-yellow">needs a topic</Link>}
                  {n.question && <Link href={`/questions/${n.question.id}`} className="font-mono hover:text-violet">{n.question.code}</Link>}
                  {n.archived && <span className="chip">archived</span>}
                  <span className="ml-auto">{n.updatedAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</span>
                  <Link href={`${link({})}&edit=${n.id}`} className="hover:text-violet">edit</Link>
                  <form action={deleteNoteById}><input type="hidden" name="id" value={n.id} /><button title="Delete note" className="hover:text-bad"><Trash2 className="h-3.5 w-3.5" /></button></form>
                </div>
                {n.title && <div className="mt-1 font-medium">{n.title}</div>}
                <Md className="mt-1 text-sm">{n.body}</Md>
                <div className="mt-2 flex flex-wrap items-center gap-1 text-xs">
                  {n.tags.map((t) => (
                    <span key={t} className="chip !py-0">#{t}<form action={removeNoteTag} className="ml-1 inline"><input type="hidden" name="id" value={n.id} /><input type="hidden" name="tag" value={t} /><button title={`Remove #${t}`} className="text-faint hover:text-bad"><X className="h-3 w-3" /></button></form></span>
                  ))}
                  <form action={addNoteTag} className="inline-flex gap-1"><input type="hidden" name="id" value={n.id} /><input name="tag" placeholder="+ tag" className="input !w-20 !px-1.5 !py-0 text-xs" /></form>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-5">
            <Card title={editing ? "Edit note" : "New note"} action={editing ? <Link href={back} className="text-xs text-violet">cancel</Link> : null}>
              <NoteEditor key={editing?.id ?? "new"} note={editing ?? undefined} chapters={ch} back={back} defaults={{ subject: sp.subject, chapterId: sp.chapter }} />
            </Card>
          </div>
        </div>
      </>}

      {(tab === "bookmarks" || tab === "collections") && <TextFilter />}
      {(tab === "bookmarks" || tab === "collections") && <SetSizeBar tab={tab} what="Practise" />}
      {tab === "bookmarks" && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <HowTo items={["Bookmark a question from the practice screen and pick a reason (e.g. Good Shortcut, Revise Before Exam).", "Each reason below opens a practice set of exactly those questions, or lists them in the question bank."]} />
          <Card title={`All bookmarks · ${bmStates.length}`}>
            <div className="flex gap-2"><StartButton go="mode=custom&status=bookmarked" className="btn btn-primary btn-sm"><Play className="h-3.5 w-3.5" /> Practise</StartButton><Link href="/practice?status=bookmarked#questions" className="btn btn-sm">List</Link></div>
            {untagged > 0 && <p className="mt-2 text-xs text-muted">{untagged} without a reason.</p>}
          </Card>
          {BOOKMARK_TAGS.map((t) => (
            <Card key={t} title={`${t} · ${tagCount(t)}`}>
              <div className="flex gap-2">
                <StartButton go={`mode=custom&btag=${encodeURIComponent(t)}`} disabled={!tagCount(t)} className={`btn btn-sm ${tagCount(t) ? "btn-primary" : ""}`}><Play className="h-3.5 w-3.5" /> Practise</StartButton>
                <Link href={`/practice?btag=${encodeURIComponent(t)}#questions`} className="btn btn-sm">List</Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "collections" && (
        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="space-y-3">
            {collections.length === 0 ? <Empty title="No collections yet">Create one, or add questions from the question bank&apos;s “Launch from this filter” card or a question page.</Empty> : collections.map((c) => (
              <div key={c.id} className="card flex flex-wrap items-center gap-3 p-3 text-sm">
                <div className="min-w-0 flex-1"><div className="font-medium">{c.name}</div><div className="text-xs text-muted">{c._count.items} questions · created {c.createdAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</div></div>
                <StartButton go={`mode=custom&collection=${c.id}`} disabled={!c._count.items} className="btn btn-primary btn-sm"><Play className="h-3.5 w-3.5" /> Practise</StartButton>
                <Link href={`/practice?collection=${c.id}#questions`} className="btn btn-sm">Open</Link>
                <form action={renameCollection} className="flex gap-1"><input type="hidden" name="id" value={c.id} /><input name="name" placeholder="rename" className="input !w-28 !py-1 text-xs" /><button className="btn btn-sm">Rename</button></form>
                <form action={deleteCollection}><input type="hidden" name="id" value={c.id} /><button className="btn btn-sm text-bad" title="Delete the collection (questions and your progress stay)"><Trash2 className="h-3.5 w-3.5" /></button></form>
              </div>
            ))}
          </div>
          <Card title="New collection">
            <form action={createCollection} className="flex gap-2"><input name="name" required placeholder="e.g. Tough geometry" className="input" /><button className="btn btn-primary">Create</button></form>
            <p className="mt-2 text-xs text-muted">Deleting a collection only removes the list. The questions, your attempts and revision schedule are untouched.</p>
          </Card>
        </div>
      )}
    </div>
  );
}
