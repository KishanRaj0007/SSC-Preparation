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

/** Saves revision/targets settings. Intervals must be strictly increasing day counts. */
export async function saveSettings(fd: FormData) {
  const user = await requireUser();
  const { db } = await import("@/lib/db");
  const num = (k: string, min: number, max: number) => {
    const v = Number(fd.get(k));
    return Number.isFinite(v) && v >= min && v <= max ? v : undefined;
  };
  const intervals = String(fd.get("intervals") ?? "").split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0);
  const okIntervals = intervals.length >= 3 && intervals.every((n, i) => i === 0 || n > intervals[i - 1]);
  const prev = (user.settings ?? {}) as Record<string, unknown>;
  const settings = {
    ...prev,
    ...(okIntervals ? { intervals } : {}),
    examDate: String(fd.get("examDate") ?? "") || undefined,
    dailyNewTarget: num("dailyNewTarget", 0, 500),
    dailyRevisionCap: num("dailyRevisionCap", 10, 2000),
    dailyMinutes: num("dailyMinutes", 10, 960),
    targetSeconds: { MATH: num("t_MATH", 5, 600), REASONING: num("t_REASONING", 5, 600), ENGLISH: num("t_ENGLISH", 5, 600), GA: num("t_GA", 5, 600) },
  };
  await db.user.update({ where: { id: user.id }, data: { settings: JSON.parse(JSON.stringify(settings)), name: String(fd.get("name") ?? "") || user.name } });
  revalidatePath("/", "layout");
}
