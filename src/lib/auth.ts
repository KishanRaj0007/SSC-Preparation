import "server-only";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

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

export type UserSettings = {
  intervals?: number[];
  dailyNewTarget?: number;
  dailyRevisionCap?: number;
  dailyMinutes?: number;
  targetSeconds?: Partial<Record<"MATH" | "ENGLISH" | "GA" | "REASONING", number>>;
  examDate?: string;
  theme?: "dark" | "light";
};

export const DEFAULT_SETTINGS: Required<Omit<UserSettings, "examDate" | "theme">> = {
  intervals: [1, 3, 7, 15, 30, 60],
  dailyNewTarget: 40,
  dailyRevisionCap: 150,
  dailyMinutes: 360,
  // Tier-II: Section I = 60 Q in 60 min (Maths+Reasoning), Section II = 70 Q in 60 min (English+GA)
  targetSeconds: { MATH: 75, REASONING: 45, ENGLISH: 40, GA: 20 },
};

export function settingsOf(u: { settings: unknown }) {
  const s = (u.settings ?? {}) as UserSettings;
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    targetSeconds: { ...DEFAULT_SETTINGS.targetSeconds, ...(s.targetSeconds ?? {}) },
  };
}
