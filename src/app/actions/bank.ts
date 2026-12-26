"use server";
import { Prisma, SubjectCode } from "@prisma/client";
import { redirect } from "next/navigation";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildMock } from "@/lib/mock";
import { buildWhere, parseFilter, usableWhere } from "@/lib/questions";

const NAMES: Record<string, string> = { MATH: "Mathematics", REASONING: "Reasoning", ENGLISH: "English", GA: "General Awareness", COMPUTER: "Computer Knowledge" };

async function matching(u: { id: string; settings: unknown }, fd: FormData, take: number, usable = false) {
  const sp = new URLSearchParams(String(fd.get("query") ?? ""));
  const where: Prisma.QuestionWhereInput = { AND: [await buildWhere(u.id, { ...parseFilter(sp), skipUnverified: settingsOf(u).skipUnverified }), usableWhere(!usable)] };
  return db.question.findMany({ where, select: { id: true, subject: { select: { code: true } } }, take, orderBy: [{ examDate: { sort: "desc", nulls: "last" } }, { code: "asc" }] });
}

/** Adds every filtered question (up to 500) to today's revision queue. */
export async function bankToRevision(fd: FormData) {
  const u = await requireUser();
  const rows = await matching(u, fd, 500, true);
  const now = new Date();
  for (const r of rows) {
    await db.questionState.upsert({
      where: { userId_questionId: { userId: u.id, questionId: r.id } },
      create: { userId: u.id, questionId: r.id, dueAt: now, manualDue: true },
      update: { dueAt: now, manualDue: true, suspended: false, retiredAt: null },
    });
  }
  redirect(`/revision?pushed=${rows.length}`);
}

/** Back to Practice with the same filter applied and an error message. */
function backWithError(fd: FormData, msg: string): never {
  const q = new URLSearchParams(String(fd.get("query") ?? ""));
  q.set("error", msg);
  redirect(`/practice?${q}#questions`);
}

/** Adds the filtered questions (up to 500) to a collection, creating it when a new name is given. */
export async function bankToCollection(fd: FormData) {
  const u = await requireUser();
  let cid = String(fd.get("collection") ?? "");
  const name = String(fd.get("newName") ?? "").trim();
  if (name) cid = (await db.collection.create({ data: { userId: u.id, name } })).id;
  if (!cid || !(await db.collection.count({ where: { id: cid, userId: u.id } }))) backWithError(fd, "Pick or name a collection");
  const rows = await matching(u, fd, 500);
  await db.collectionItem.createMany({ data: rows.map((r) => ({ collectionId: cid, questionId: r.id })), skipDuplicates: true });
  redirect(`/notes?tab=collections&added=${rows.length}`);
}

/** Timed custom mock straight from the bank filter (answerable questions only, random sample). */
export async function bankMock(fd: FormData) {
  const u = await requireUser();
  const n = Math.min(200, Math.max(1, Number(fd.get("count") ?? 25) || 25));
  const marks = Number(fd.get("marks") ?? 2) || 2;
  const negative = Number(fd.get("negative") ?? 0.5);
  const all = await matching(u, fd, 4000, true);
  const pick = all.sort(() => Math.random() - 0.5).slice(0, n);
  if (!pick.length) backWithError(fd, "No answerable questions match");
  const bySubj = new Map<string, string[]>();
  for (const r of pick) bySubj.set(r.subject.code, [...(bySubj.get(r.subject.code) ?? []), r.id]);
  const layout = [...bySubj.entries()].map(([s, ids]) => ({ key: s.toLowerCase(), ids }));
  const sections = [...bySubj.entries()].map(([s, ids]) => ({ key: s.toLowerCase(), name: NAMES[s], subject: s as SubjectCode, count: ids.length, marks, negative: Number.isFinite(negative) ? negative : 0.5 }));
  const minutes = Math.max(1, Number(fd.get("minutes") ?? Math.ceil(pick.length * 0.6)) || 15);
  const m = await buildMock(u.id, String(fd.get("name") || `Question-bank mock (${pick.length} Q)`), { durationMin: minutes, sections, layout, noPause: fd.get("noPause") === "on" }, { kind: "custom", questionIds: layout.flatMap((l) => l.ids), layout });
  redirect(`/mocks/${m.id}`);
}
