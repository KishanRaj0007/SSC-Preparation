"use server";
import { Prisma, SubjectCode } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireUser, type DayType } from "@/lib/auth";
import { db } from "@/lib/db";
import { dayKey } from "@/lib/practice";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const subj = (v: string) => (v && v in SubjectCode ? (v as SubjectCode) : null);

async function patchSettings(userId: string, prev: unknown, patch: Record<string, unknown>) {
  await db.user.update({ where: { id: userId }, data: { settings: { ...((prev ?? {}) as object), ...patch } as Prisma.InputJsonValue } });
}

/** Logs offline study in hours (decimals allowed: 1.5 = 90 minutes). */
export async function logHours(fd: FormData) {
  const u = await requireUser();
  const hours = Number(str(fd, "hours"));
  if (!(hours > 0 && hours <= 16)) return;
  await db.studyLog.create({ data: { userId: u.id, day: str(fd, "day") ? new Date(str(fd, "day")) : dayKey(), minutes: Math.round(hours * 60 * 10) / 10, source: "manual", subject: subj(str(fd, "subject")) } });
  revalidatePath("/planner");
  revalidatePath("/");
}
export async function deleteLog(fd: FormData) {
  const u = await requireUser();
  await db.studyLog.deleteMany({ where: { id: str(fd, "id"), userId: u.id } });
  revalidatePath("/planner");
  revalidatePath("/");
}

/** Normal / revision-only / mock-only / rest day. Revision and mock days keep the streak with any activity; rest days are skipped. */
export async function setDayType(fd: FormData) {
  const u = await requireUser();
  const day = str(fd, "day"), type = str(fd, "type");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
  const prev = (u.settings ?? {}) as { dayTypes?: Record<string, DayType> };
  const dayTypes = { ...(prev.dayTypes ?? {}) };
  if (type === "revision" || type === "mock" || type === "rest") dayTypes[day] = type;
  else delete dayTypes[day];
  // keep only the last ~400 days
  const cutoff = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
  for (const k of Object.keys(dayTypes)) if (k < cutoff) delete dayTypes[k];
  await patchSettings(u.id, u.settings, { dayTypes });
  revalidatePath("/planner");
  revalidatePath("/");
}

export async function savePlanHours(fd: FormData) {
  const u = await requireUser();
  const subjectHours: Record<string, number> = {};
  for (const k of ["MATH", "REASONING", "ENGLISH", "GA", "COMPUTER"]) {
    const v = Number(fd.get(`h_${k}`));
    if (Number.isFinite(v) && v >= 0 && v <= 12) subjectHours[k] = Math.round(v * 4) / 4;
  }
  const dailyMinutes = Math.round(Object.values(subjectHours).reduce((a, b) => a + b, 0) * 60);
  const buffer = Number(fd.get("bufferDays"));
  await patchSettings(u.id, u.settings, { subjectHours, dailyMinutes, ...(Number.isFinite(buffer) && buffer >= 0 && buffer <= 120 ? { bufferDays: buffer } : {}) });
  revalidatePath("/planner");
  revalidatePath("/");
}

// ── routines ──
export async function addRoutine(fd: FormData) {
  const u = await requireUser();
  const title = str(fd, "title");
  const weekdays = fd.getAll("wd").map(Number).filter((n) => n >= 0 && n <= 6);
  if (!title || !weekdays.length) return;
  await db.planRoutine.create({
    data: {
      userId: u.id, title, weekdays, kind: str(fd, "kind") || "custom", subject: subj(str(fd, "subject")),
      target: Number(str(fd, "target")) || null, link: str(fd, "link") || null, metric: str(fd, "metric") || null,
    },
  });
  revalidatePath("/planner");
}
export async function toggleRoutine(fd: FormData) {
  const u = await requireUser();
  const r = await db.planRoutine.findFirst({ where: { id: str(fd, "id"), userId: u.id } });
  if (r) await db.planRoutine.update({ where: { id: r.id }, data: { active: !r.active } });
  revalidatePath("/planner");
}
export async function deleteRoutine(fd: FormData) {
  const u = await requireUser();
  await db.planRoutine.deleteMany({ where: { id: str(fd, "id"), userId: u.id } });
  revalidatePath("/planner");
}
/** Creates the next 7 days of tasks from active routines (never duplicates a routine on the same day). */
export async function autoFillWeek() {
  const u = await requireUser();
  const today = dayKey();
  const routines = await db.planRoutine.findMany({ where: { userId: u.id, active: true } });
  const existing = await db.planTask.findMany({ where: { userId: u.id, day: { gte: today, lt: new Date(today.getTime() + 7 * 864e5) }, routineId: { not: null } }, select: { routineId: true, day: true } });
  const have = new Set(existing.map((e) => `${e.routineId}|${e.day.toISOString().slice(0, 10)}`));
  const data: Prisma.PlanTaskCreateManyInput[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today.getTime() + i * 864e5);
    for (const r of routines) {
      if (!r.weekdays.includes(d.getUTCDay()) || have.has(`${r.id}|${d.toISOString().slice(0, 10)}`)) continue;
      data.push({ userId: u.id, day: d, title: r.title, kind: r.kind, subject: r.subject, target: r.target, link: r.link, metric: r.metric, routineId: r.id });
    }
  }
  if (data.length) await db.planTask.createMany({ data });
  revalidatePath("/planner");
}

/** Adds an auto-tracking task (progress is read from your attempts; no manual ticking needed). */
export async function addTrackedTask(fd: FormData) {
  const u = await requireUser();
  const metric = str(fd, "metric");
  const day = str(fd, "day") ? new Date(str(fd, "day")) : dayKey();
  let title = str(fd, "title"), link = str(fd, "link") || null, target = Number(str(fd, "target")) || null;
  if (metric.startsWith("chapter:")) {
    const ch = await db.chapter.findUnique({ where: { id: metric.slice(8) } });
    if (!ch) return;
    const total = await db.question.count({ where: { chapterId: ch.id, duplicateOfId: null, correctKey: { not: null }, textStatus: { not: "UNRESOLVED" } } });
    title ||= `Finish ${ch.name}`;
    target ||= total;
    link ||= `/practice/start?mode=chapter&chapter=${ch.id}&status=unattempted`;
  }
  if (!title) return;
  await db.planTask.create({ data: { userId: u.id, day, title, kind: str(fd, "kind") || "practice", subject: subj(str(fd, "subject")), target, link, metric: metric || null } });
  revalidatePath("/planner");
}
