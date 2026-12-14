"use server";
import { SubjectCode } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const subj = (v: string) => (v && v in SubjectCode ? (v as SubjectCode) : null);
const parseTags = (v: string) => [...new Set(v.split(",").map((t) => t.trim().toLowerCase().replace(/\s+/g, "-")).filter((t) => t && t.length <= 30))].slice(0, 12);
const ids = (fd: FormData) => fd.getAll("ids").map(String).filter(Boolean);
const back = (fd: FormData) => {
  const r = str(fd, "back");
  return r.startsWith("/notes") ? r : "/notes";
};

/** Create / update a note. Subject and topic (chapter) are required so every note can be found and exported by topic. */
export async function saveNoteFull(fd: FormData) {
  const u = await requireUser();
  const id = str(fd, "id");
  const body = str(fd, "body");
  const subject = subj(str(fd, "subject"));
  const chapterId = str(fd, "chapterId");
  if (!body || !subject || !chapterId) return;
  const chapter = await db.chapter.findFirst({ where: { id: chapterId, subject: { code: subject } }, select: { id: true } });
  if (!chapter) return;
  const data = { title: str(fd, "title"), body, kind: str(fd, "kind") || "general", pinned: fd.get("pinned") === "on", subject, chapterId: chapter.id, tags: parseTags(str(fd, "tags")) };
  if (id) await db.note.updateMany({ where: { id, userId: u.id }, data });
  else await db.note.create({ data: { ...data, userId: u.id } });
  revalidatePath("/notes");
  redirect(back(fd));
}

export async function addNoteTag(fd: FormData) {
  const u = await requireUser();
  const n = await db.note.findFirst({ where: { id: str(fd, "id"), userId: u.id } });
  const add = parseTags(str(fd, "tag"));
  if (n && add.length) await db.note.update({ where: { id: n.id }, data: { tags: [...new Set([...n.tags, ...add])] } });
  revalidatePath("/notes");
}
export async function removeNoteTag(fd: FormData) {
  const u = await requireUser();
  const n = await db.note.findFirst({ where: { id: str(fd, "id"), userId: u.id } });
  if (n) await db.note.update({ where: { id: n.id }, data: { tags: n.tags.filter((t) => t !== str(fd, "tag")) } });
  revalidatePath("/notes");
}
/** Removes a tag from every note. */
export async function deleteTagEverywhere(fd: FormData) {
  const u = await requireUser();
  const tag = str(fd, "tag");
  const notes = await db.note.findMany({ where: { userId: u.id, tags: { has: tag } }, select: { id: true, tags: true } });
  for (const n of notes) await db.note.update({ where: { id: n.id }, data: { tags: n.tags.filter((t) => t !== tag) } });
  revalidatePath("/notes");
  redirect("/notes");
}

export async function deleteNoteById(fd: FormData) {
  const u = await requireUser();
  await db.note.deleteMany({ where: { id: str(fd, "id"), userId: u.id } });
  revalidatePath("/notes");
}

// ── bulk: archive / unarchive / move / merge / delete ──
export async function bulkNotes(fd: FormData) {
  const u = await requireUser();
  const list = ids(fd);
  const op = str(fd, "op");
  if (!list.length) redirect(back(fd));
  const where = { id: { in: list }, userId: u.id };
  if (op === "archive" || op === "unarchive") await db.note.updateMany({ where, data: { archived: op === "archive" } });
  else if (op === "delete") await db.note.deleteMany({ where });
  else if (op === "move") {
    const subject = subj(str(fd, "subject"));
    const ch = str(fd, "chapterId") ? await db.chapter.findFirst({ where: { id: str(fd, "chapterId"), ...(subject ? { subject: { code: subject } } : {}) }, select: { id: true, subject: { select: { code: true } } } }) : null;
    if (ch) await db.note.updateMany({ where, data: { chapterId: ch.id, subject: ch.subject.code } });
    else if (subject) await db.note.updateMany({ where, data: { subject } });
  } else if (op === "tag") {
    const add = parseTags(str(fd, "tag"));
    for (const n of await db.note.findMany({ where, select: { id: true, tags: true } })) await db.note.update({ where: { id: n.id }, data: { tags: [...new Set([...n.tags, ...add])] } });
  } else if (op === "merge" && list.length >= 2) {
    // merged into the oldest note; bodies kept in order with their titles as headings
    const notes = await db.note.findMany({ where, orderBy: { createdAt: "asc" } });
    const [first, ...rest] = notes;
    const body = notes.map((n) => `${n.title ? `### ${n.title}\n\n` : ""}${n.body}`).join("\n\n---\n\n");
    await db.note.update({ where: { id: first.id }, data: { body, title: first.title || rest.find((r) => r.title)?.title || "Merged note", tags: [...new Set(notes.flatMap((n) => n.tags))], pinned: notes.some((n) => n.pinned) } });
    await db.note.deleteMany({ where: { id: { in: rest.map((r) => r.id) }, userId: u.id } });
  }
  revalidatePath("/notes");
  redirect(back(fd));
}

// ── collections ──
export async function renameCollection(fd: FormData) {
  const u = await requireUser();
  const name = str(fd, "name");
  if (name) await db.collection.updateMany({ where: { id: str(fd, "id"), userId: u.id }, data: { name } });
  revalidatePath("/notes");
}
/** Deletes the collection only; its questions stay in the bank and keep your progress. */
export async function deleteCollection(fd: FormData) {
  const u = await requireUser();
  await db.collection.deleteMany({ where: { id: str(fd, "id"), userId: u.id } });
  revalidatePath("/notes");
}
