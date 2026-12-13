"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createResetToken, createSession, destroySession, hashPassword, requireUser, sha256, verifyPassword } from "@/lib/auth";
import { db } from "@/lib/db";

export type FormState = { error?: string; ok?: string } | undefined;

const creds = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = creds.extend({ name: z.string().trim().max(80).optional() }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const users = await db.user.count();
  if (users > 0 && process.env.ALLOW_SIGNUP !== "true") return { error: "Sign-ups are closed on this deployment." };
  if (await db.user.findUnique({ where: { email: parsed.data.email } })) return { error: "An account with this email already exists." };
  const user = await db.user.create({
    data: { email: parsed.data.email, name: parsed.data.name || null, passwordHash: await hashPassword(parsed.data.password), role: users === 0 ? "OWNER" : "MEMBER" },
  });
  await createSession(user.id, (await headers()).get("user-agent"));
  redirect("/");
}

let dummyHash: string | undefined;

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = creds.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Invalid email or password." };
  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  // compare against a dummy hash for unknown emails so timing does not reveal which accounts exist
  dummyHash ??= await hashPassword("timing-equaliser");
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? dummyHash);
  if (!user || !ok) {
    await new Promise((r) => setTimeout(r, 400));
    return { error: "Invalid email or password." };
  }
  await createSession(user.id, (await headers()).get("user-agent"));
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

/** Sends a reset link by email when RESEND_API_KEY is configured. */
export async function requestReset(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const user = await db.user.findUnique({ where: { email } });
  const generic = { ok: "If that account exists, a reset link has been sent." };
  if (!user) return generic;
  if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM) {
    return { error: "Email is not configured on this deployment. Run `npm run reset-link -- you@example.com` on a machine with DATABASE_URL to get a reset link." };
  }
  const token = await createResetToken(user.id);
  const url = `${process.env.APP_URL ?? ""}/reset/${token}`;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.MAIL_FROM, to: email, subject: "Reset your CGL Prep OS password", text: `Reset link (valid 1 hour): ${url}` }),
  });
  return generic;
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const token = String(fd.get("token") ?? "");
  const pw = String(fd.get("password") ?? "");
  if (pw.length < 8) return { error: "Password must be at least 8 characters." };
  const t = await db.passwordResetToken.findUnique({ where: { id: sha256(token) } });
  if (!t || t.usedAt || t.expiresAt < new Date()) return { error: "This reset link is invalid or has expired." };
  await db.$transaction([
    db.user.update({ where: { id: t.userId }, data: { passwordHash: await hashPassword(pw) } }),
    db.passwordResetToken.update({ where: { id: t.id }, data: { usedAt: new Date() } }),
    db.session.deleteMany({ where: { userId: t.userId } }),
  ]);
  redirect("/login?reset=1");
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const cur = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (!(await verifyPassword(cur, user.passwordHash))) return { error: "Current password is incorrect." };
  if (next.length < 8) return { error: "New password must be at least 8 characters." };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  return { ok: "Password changed." };
}
