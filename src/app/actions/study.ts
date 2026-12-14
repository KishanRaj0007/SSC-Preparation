"use server";
import { ErrorCategory, SubjectCode } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { dayKey } from "@/lib/practice";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

// ── flashcards ──
export async function createCard(fd: FormData) {
  const u = await requireUser();
  const imageKey = str(fd, "imageKey");
  const img = imageKey && imageKey.startsWith(`user/${u.id}/`) ? imageKey : null;
  let occlusions: { x: number; y: number; w: number; h: number }[] = [];
  try {
    const raw = JSON.parse(str(fd, "occlusions") || "[]");
    if (Array.isArray(raw)) occlusions = raw.filter((b) => [b?.x, b?.y, b?.w, b?.h].every((v) => typeof v === "number" && v >= 0 && v <= 100)).slice(0, 40);
  } catch { /* ignore malformed masks */ }
  const front = str(fd, "front") || (img && occlusions.length ? "What is hidden under the masks?" : "");
  const back = str(fd, "back") || (img ? "(see picture)" : "");
  if (!front || !back) return;
  const subject = str(fd, "subject");
  const chapterId = str(fd, "chapterId");
  const chapter = chapterId ? await db.chapter.findUnique({ where: { id: chapterId }, select: { id: true } }) : null;
  await db.flashcard.create({
    data: {
      userId: u.id, deck: str(fd, "deck") || "General", front, back, imageKey: img, occlusions: img ? occlusions : [],
      subject: subject && subject in SubjectCode ? (subject as SubjectCode) : null, chapterId: chapter?.id ?? null,
    },
  });
  revalidatePath("/flashcards");
}
export async function deleteCard(fd: FormData) {
  const u = await requireUser();
  await db.flashcard.deleteMany({ where: { id: str(fd, "id"), userId: u.id } });
  revalidatePath("/flashcards");
}
/** Turns a theory item into a personal flashcard. */
export async function cardFromTheory(fd: FormData) {
  const u = await requireUser();
  const t = await db.theoryItem.findUniqueOrThrow({ where: { id: str(fd, "id") }, include: { subject: true } });
  const exists = await db.flashcard.findFirst({ where: { userId: u.id, theoryId: t.id } });
  if (!exists) await db.flashcard.create({ data: { userId: u.id, theoryId: t.id, deck: t.kind === "VOCAB" ? "Vocabulary" : t.kind === "FORMULA" ? "Formulas" : t.subject.code === "GA" ? "GA facts" : "Rules", front: t.recallPrompt || t.title, back: t.body } });
  revalidatePath("/flashcards");
}

// ── notes ──
export async function saveNote(fd: FormData) {
  const u = await requireUser();
  const id = str(fd, "id");
  const body = str(fd, "body");
  if (!body) return;
  const data = { title: str(fd, "title"), body, kind: str(fd, "kind") || "general", pinned: fd.get("pinned") === "on" };
  if (id) await db.note.updateMany({ where: { id, userId: u.id }, data });
  else await db.note.create({ data: { ...data, userId: u.id } });
  revalidatePath("/notes");
}
export async function deleteNote(fd: FormData) {
  const u = await requireUser();
  await db.note.deleteMany({ where: { id: str(fd, "id"), userId: u.id } });
  revalidatePath("/notes");
}

// ── error notebook ──
export async function updateError(fd: FormData) {
  const u = await requireUser();
  const id = str(fd, "id");
  const cat = str(fd, "category");
  await db.errorEntry.updateMany({
    where: { id, userId: u.id },
    data: {
      ...(fd.has("remember") ? { remember: str(fd, "remember") } : {}),
      ...(cat && cat in ErrorCategory ? { category: cat as ErrorCategory } : {}),
      ...(fd.has("resolved") ? { resolved: fd.get("resolved") === "1" } : {}),
    },
  });
  revalidatePath("/errors");
}

// ── planner ──
export async function addTask(fd: FormData) {
  const u = await requireUser();
  const title = str(fd, "title");
  if (!title) return;
  const subject = str(fd, "subject");
  await db.planTask.create({
    data: {
      userId: u.id, title, day: str(fd, "day") ? new Date(str(fd, "day")) : dayKey(), kind: str(fd, "kind") || "custom",
      subject: subject && subject in SubjectCode ? (subject as SubjectCode) : null, target: Number(str(fd, "target")) || null, link: str(fd, "link") || null,
    },
  });
  revalidatePath("/planner");
}
export async function toggleTask(fd: FormData) {
  const u = await requireUser();
  const t = await db.planTask.findFirst({ where: { id: str(fd, "id"), userId: u.id } });
  if (t) await db.planTask.update({ where: { id: t.id }, data: { done: !t.done } });
  revalidatePath("/planner");
  revalidatePath("/");
}
export async function deleteTask(fd: FormData) {
  const u = await requireUser();
  await db.planTask.deleteMany({ where: { id: str(fd, "id"), userId: u.id } });
  revalidatePath("/planner");
}
/** Moves unfinished tasks from earlier days to today (keeps where they came from). */
export async function carryOver() {
  const u = await requireUser();
  const today = dayKey();
  const old = await db.planTask.findMany({ where: { userId: u.id, done: false, day: { lt: today } } });
  for (const t of old) await db.planTask.update({ where: { id: t.id }, data: { day: today, carriedFrom: t.carriedFrom ?? t.day } });
  revalidatePath("/planner");
}
export async function logMinutes(fd: FormData) {
  const u = await requireUser();
  const minutes = Number(str(fd, "minutes"));
  const subject = str(fd, "subject");
  if (!(minutes > 0 && minutes <= 720)) return;
  await db.studyLog.create({ data: { userId: u.id, day: str(fd, "day") ? new Date(str(fd, "day")) : dayKey(), minutes, source: "manual", subject: subject && subject in SubjectCode ? (subject as SubjectCode) : null } });
  revalidatePath("/planner");
}

// ── collections ──
export async function createCollection(fd: FormData) {
  const u = await requireUser();
  const name = str(fd, "name");
  if (name) await db.collection.create({ data: { userId: u.id, name } });
  revalidatePath("/notes");
}
export async function addToCollection(fd: FormData) {
  const u = await requireUser();
  const c = await db.collection.findFirst({ where: { id: str(fd, "collectionId"), userId: u.id } });
  if (!c) return;
  const questionId = str(fd, "questionId");
  await db.collectionItem.upsert({ where: { collectionId_questionId: { collectionId: c.id, questionId } }, create: { collectionId: c.id, questionId }, update: {} });
  revalidatePath(`/questions/${questionId}`);
}

/** Copies today's Daily Mission items into the planner as tasks (skips ones already there). */
export async function missionToPlan() {
  const u = await requireUser();
  const { dailyMission } = await import("@/lib/insights");
  const items = await dailyMission(u);
  const today = dayKey();
  const existing = new Set((await db.planTask.findMany({ where: { userId: u.id, day: today }, select: { title: true } })).map((t) => t.title));
  for (const m of items) {
    if (existing.has(m.title)) continue;
    const metric = m.key === "rev" ? "revisions" : m.key.startsWith("new-") ? `new:${m.key.slice(4)}` : m.key === "cards" ? "cards" : m.key === "mock" ? "mock" : m.key === "speed" ? "speed"
      : m.key.startsWith("weak-") ? `pattern:${m.key.slice(5)}` : m.key.startsWith("pat-") ? `pattern:${m.key.slice(4)}` : m.key === "errors" ? "errors" : null;
    await db.planTask.create({ data: { userId: u.id, day: today, title: m.title, kind: m.kind === "cards" ? "revision" : m.kind === "new" ? "practice" : m.kind, link: m.href, target: m.target || null, metric } });
  }
  revalidatePath("/planner");
}
