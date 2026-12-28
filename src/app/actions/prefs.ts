"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";

export async function toggleTheme() {
  await requireUser();
  const jar = await cookies();
  const next = jar.get("theme")?.value === "light" ? "dark" : "light";
  jar.set("theme", next, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/", "layout");
}

/** Saves study settings. Intervals must be strictly increasing day counts. Unknown fields are kept as they are. */
export async function saveSettings(fd: FormData) {
  const user = await requireUser();
  const { db } = await import("@/lib/db");
  const { SUBJECTS, settingsOf } = await import("@/lib/auth");
  const cur = settingsOf(user);
  const num = (k: string, min: number, max: number) => {
    const v = Number(fd.get(k));
    return fd.get(k) !== null && fd.get(k) !== "" && Number.isFinite(v) && v >= min && v <= max ? v : undefined;
  };
  const per = (prefix: string, min: number, max: number, base: Record<string, number>) =>
    Object.fromEntries(SUBJECTS.map((k) => [k, num(`${prefix}_${k}`, min, max) ?? base[k]]));
  const intervals = String(fd.get("intervals") ?? "").split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0);
  const okIntervals = intervals.length >= 3 && intervals.every((n, i) => i === 0 || n > intervals[i - 1]);
  const prev = (user.settings ?? {}) as Record<string, unknown>;
  const hours = num("dailyHours", 0.25, 16);
  const settings = {
    ...prev,
    ...(okIntervals ? { intervals } : {}),
    examDate: String(fd.get("examDate") ?? "") || undefined,
    dailyRevisionCap: num("dailyRevisionCap", 10, 2000) ?? cur.dailyRevisionCap,
    dailyMinutes: hours != null ? Math.round(hours * 60) : cur.dailyMinutes,
    targetSeconds: per("t1", 5, 600, cur.targetSeconds),
    targetSecondsT2: per("t2", 5, 600, cur.targetSecondsT2),
    quotas: per("q", 0, 300, cur.quotas),
    dayStartHour: num("dayStartHour", 0, 12) ?? cur.dayStartHour,
    streakMinutes: num("streakMinutes", 1, 240) ?? cur.streakMinutes,
    silentTimer: fd.get("silentTimer") === "on",
    targetScore: num("targetScore", 50, 390) ?? cur.targetScore,
    backup: { ...cur.backup, staleDays: num("staleDays", 1, 60) ?? cur.backup.staleDays, staleAttempts: num("staleAttempts", 10, 5000) ?? cur.backup.staleAttempts },
  };
  await db.user.update({ where: { id: user.id }, data: { settings: JSON.parse(JSON.stringify(settings)), name: String(fd.get("name") ?? "") || user.name } });
  revalidatePath("/", "layout");
}

/** "Hide unverified questions": one switch for every tab that serves questions. */
export async function setSkipUnverified(fd: FormData) {
  const user = await requireUser();
  const { db } = await import("@/lib/db");
  await db.user.update({ where: { id: user.id }, data: { settings: { ...((user.settings ?? {}) as object), skipUnverified: fd.get("on") === "1" } } });
  revalidatePath("/", "layout");
}

/** The id shown with the rating: 3–24 letters, digits, "_", "." or "-". */
export async function saveHandle(fd: FormData) {
  const user = await requireUser();
  const handle = String(fd.get("handle") ?? "").trim();
  if (!/^[A-Za-z0-9_.-]{3,24}$/.test(handle)) return;
  const { db } = await import("@/lib/db");
  await db.user.update({ where: { id: user.id }, data: { settings: { ...((user.settings ?? {}) as object), handle } } });
  revalidatePath("/", "layout");
}

/** Colour the whole site by rating, or keep the original crimson and violet. */
export async function setRankTheme(fd: FormData) {
  const user = await requireUser();
  const { db } = await import("@/lib/db");
  await db.user.update({ where: { id: user.id }, data: { settings: { ...((user.settings ?? {}) as object), rankTheme: fd.get("on") === "1" } } });
  revalidatePath("/", "layout");
}

/** Backup switches: daily Google Drive backup on/off, include the database dump (owner). */
export async function saveBackupPrefs(fd: FormData) {
  const user = await requireUser();
  const { db } = await import("@/lib/db");
  const { settingsOf } = await import("@/lib/auth");
  const cur = settingsOf(user);
  const prev = (user.settings ?? {}) as Record<string, unknown>;
  await db.user.update({ where: { id: user.id }, data: { settings: { ...prev, backup: { ...cur.backup, driveEnabled: fd.get("driveEnabled") === "on", driveDump: fd.get("driveDump") === "on", driveJson: fd.get("driveJson") === "on" } } } });
  revalidatePath("/settings");
}

export async function disconnectDrive() {
  const user = await requireUser();
  const { db } = await import("@/lib/db");
  const { driveDisconnect } = await import("@/lib/drive");
  await driveDisconnect(user.id);
  const prev = (user.settings ?? {}) as { backup?: object };
  await db.user.update({ where: { id: user.id }, data: { settings: { ...prev, backup: { ...(prev.backup ?? {}), driveEnabled: false } } } });
  revalidatePath("/settings");
}
