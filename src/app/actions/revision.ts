"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { startOfToday } from "@/lib/questions";
import { smoothBacklog } from "@/lib/srs";

/**
 * Smooth backlog: spreads overdue reviews over today + the next N days so no day goes over the daily
 * revision cap. Red questions keep the earliest slots; nothing is dropped.
 */
export async function smoothOverdue(fd: FormData) {
  const u = await requireUser();
  const s = settingsOf(u);
  const days = Math.min(7, Math.max(5, Number(fd.get("days") ?? 6) || 6));
  const today = startOfToday();
  const overdue = await db.questionState.findMany({
    where: { userId: u.id, suspended: false, retiredAt: null, dueAt: { lt: today } },
    orderBy: [{ dueAt: "asc" }], select: { questionId: true, color: true },
  });
  if (!overdue.length) redirect("/revision");
  const rank: Record<string, number> = { red: 0, yellow: 1, none: 2, green: 3 };
  overdue.sort((a, b) => (rank[a.color] ?? 2) - (rank[b.color] ?? 2));
  const existing: number[] = [];
  for (let d = 0; d <= days; d++) {
    const from = new Date(today.getTime() + d * 864e5);
    existing.push(await db.questionState.count({ where: { userId: u.id, suspended: false, dueAt: { gte: from, lt: new Date(from.getTime() + 864e5) } } }));
  }
  const plan = smoothBacklog(overdue.length, existing, s.dailyRevisionCap);
  for (let i = 0; i < overdue.length; i++) {
    // keep it inside the day, at the day start + 1h so it counts as "due today" on that day
    const dueAt = new Date(today.getTime() + plan[i] * 864e5 + 3600e3);
    await db.questionState.update({ where: { userId_questionId: { userId: u.id, questionId: overdue[i].questionId } }, data: { dueAt } });
  }
  revalidatePath("/revision");
  redirect(`/revision?smoothed=${overdue.length}&days=${days}`);
}

/** Pull ahead: bring the next N upcoming reviews (within 14 days) into today. */
export async function pullAhead(fd: FormData) {
  const u = await requireUser();
  const n = Math.min(300, Math.max(1, Number(fd.get("count") ?? 20) || 20));
  redirect(`/practice/start?mode=revision&scope=ahead&limit=${n}`);
}
