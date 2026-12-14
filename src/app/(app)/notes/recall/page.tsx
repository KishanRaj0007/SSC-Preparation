import { NoteRecall } from "@/components/note-recall";
import { Empty, PageHeader, SUBJECT_SHORT } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { noteWhere, type NoteSP } from "@/lib/notes";

export const metadata = { title: "Note recall" };

export default async function NoteRecallPage({ searchParams }: { searchParams: Promise<NoteSP & { shuffle?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  let notes = await db.note.findMany({ where: noteWhere(user.id, sp), orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }], take: 200, include: { chapter: { select: { name: true } } } });
  if (sp.shuffle !== "0") notes = notes.sort(() => Math.random() - 0.5);
  const items = notes.map((n) => ({
    id: n.id,
    prompt: n.title || `${n.chapter?.name ?? "Note"}: ${n.body.split("\n")[0].replace(/[#*`$]/g, "").slice(0, 60)}…`,
    meta: [n.subject ? SUBJECT_SHORT[n.subject] : "", n.chapter?.name, n.kind].filter(Boolean).join(" · "),
    body: n.body,
  }));
  return (
    <div className="space-y-5">
      <PageHeader kicker="Notes" title="Active recall" subtitle={`${items.length} notes, shuffled. Titled notes make the best prompts.`} />
      {items.length ? <NoteRecall items={items} /> : <Empty title="No notes match">Change the filter on the Notes page.</Empty>}
    </div>
  );
}
