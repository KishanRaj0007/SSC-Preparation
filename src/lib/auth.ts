import "server-only";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { setDayStartHour } from "./questions";

const COOKIE = "ssc_session";
const SESSION_DAYS = 30;

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 12);
}
export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

/** Creates a DB session; only the SHA-256 of the token is stored. */
export async function createSession(userId: string, userAgent?: string | null) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  await db.session.create({ data: { id: sha256(token), userId, expiresAt, userAgent: userAgent?.slice(0, 200) } });
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { id: sha256(token) } });
  jar.delete(COOKIE);
}

export const getUser = cache(async () => {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const s = await db.session.findUnique({ where: { id: sha256(token) }, include: { user: true } });
  if (!s || s.expiresAt < new Date()) return null;
  // sliding expiry: extend when less than half the lifetime remains
  if (s.expiresAt.getTime() - Date.now() < (SESSION_DAYS / 2) * 864e5) {
    await db.session.update({ where: { id: s.id }, data: { expiresAt: new Date(Date.now() + SESSION_DAYS * 864e5) } });
  }
  setDayStartHour(settingsOf(s.user).dayStartHour);
  return s.user;
});

export async function requireUser() {
  const u = await getUser();
  if (!u) redirect("/login");
  return u;
}

/** For route handlers: returns the user or null (caller responds 401). */
export async function apiUser() {
  return getUser();
}

export async function createResetToken(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await db.passwordResetToken.create({
    data: { id: sha256(token), userId, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
  });
  return token;
}

export type Subj = "MATH" | "ENGLISH" | "GA" | "REASONING" | "COMPUTER";
export const SUBJECTS: Subj[] = ["MATH", "REASONING", "ENGLISH", "GA", "COMPUTER"];
export type DayType = "revision" | "mock" | "rest";

export type UserSettings = {
  intervals?: number[];
  dailyNewTarget?: number;
  dailyRevisionCap?: number;
  dailyMinutes?: number;
  /** Tier-I target seconds per question (older saves used this name for one shared set). */
  targetSeconds?: Partial<Record<Subj, number>>;
  targetSecondsT2?: Partial<Record<Subj, number>>;
  quotas?: Partial<Record<Subj, number>>; // new PYQs per day per subject
  subjectHours?: Partial<Record<Subj, number>>; // planned study hours per day per subject
  examDate?: string;
  theme?: "dark" | "light";
  dayStartHour?: number; // the study day begins at this hour (IST)
  streakMinutes?: number;
  dayTypes?: Record<string, DayType>; // "2027-01-05": "revision"
  silentTimer?: boolean;
  counts?: Record<string, number | null>; // questions per set last used in each tab; null = all
  skipUnverified?: boolean; // never serve questions whose text or options are marked "needs review"
  targetScore?: number; // Tier-II Paper-I target (out of 390)
  handle?: string; // public-style id shown with the rating, e.g. on the profile
  rankTheme?: boolean; // colour the whole site by rating (default on)
  bufferDays?: number; // days before the exam kept free for pure revision (pacing)
  backup?: { driveEnabled?: boolean; driveDump?: boolean; driveJson?: boolean; includePictures?: boolean; staleDays?: number; staleAttempts?: number; driveHour?: number };
  lastJsonBackupAt?: string;
  lastJsonBackupAttempts?: number;
};

const T1: Record<Subj, number> = { MATH: 36, REASONING: 30, ENGLISH: 25, GA: 15, COMPUTER: 30 };
const T2: Record<Subj, number> = { MATH: 60, REASONING: 45, ENGLISH: 40, GA: 25, COMPUTER: 40 };

export const DEFAULT_SETTINGS = {
  intervals: [1, 3, 7, 15, 30, 60],
  dailyNewTarget: 75,
  dailyRevisionCap: 100,
  dailyMinutes: 360,
  targetSeconds: T1,
  targetSecondsT2: T2,
  quotas: { MATH: 15, REASONING: 15, ENGLISH: 15, GA: 25, COMPUTER: 5 } as Record<Subj, number>,
  subjectHours: { MATH: 2, REASONING: 1, ENGLISH: 1.5, GA: 1, COMPUTER: 0.5 } as Record<Subj, number>,
  bufferDays: 30,
  dayStartHour: 4,
  streakMinutes: 5,
  dayTypes: {} as Record<string, DayType>,
  silentTimer: false,
  skipUnverified: false,
  handle: "",
  rankTheme: true,
  targetScore: 340,
  backup: { driveEnabled: false, driveDump: true, driveJson: true, includePictures: false, staleDays: 7, staleAttempts: 300, driveHour: 21 },
};

export type Settings = ReturnType<typeof settingsOf>;

export function settingsOf(u: { settings: unknown }) {
  const s = (u.settings ?? {}) as UserSettings;
  // Saves made before Tier-I / Tier-II targets existed held Tier-II pacing in `targetSeconds`.
  const legacy = s.targetSeconds && !s.targetSecondsT2;
  const quotas = { ...DEFAULT_SETTINGS.quotas, ...(s.quotas ?? {}) };
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    targetSeconds: { ...T1, ...(legacy ? {} : s.targetSeconds ?? {}) } as Record<Subj, number>,
    targetSecondsT2: { ...T2, ...(legacy ? s.targetSeconds : s.targetSecondsT2 ?? {}) } as Record<Subj, number>,
    quotas,
    subjectHours: { ...DEFAULT_SETTINGS.subjectHours, ...(s.subjectHours ?? {}) } as Record<Subj, number>,
    dailyNewTarget: Object.values(quotas).reduce((a, b) => a + (b || 0), 0),
    dayTypes: s.dayTypes ?? {},
    backup: { ...DEFAULT_SETTINGS.backup, ...(s.backup ?? {}) },
  };
}

/** Target seconds for a question of this subject and tier (unknown tier → Tier-I pace). */
export function targetSec(s: Pick<Settings, "targetSeconds" | "targetSecondsT2">, subject: string, tier?: number | null) {
  const t = tier === 2 ? s.targetSecondsT2 : s.targetSeconds;
  return t[subject as Subj] ?? 45;
}
