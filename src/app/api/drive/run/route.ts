import { NextRequest, NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { driveUsers, runDriveBackup } from "@/lib/drive-backup";

/**
 * POST (signed in): back up now.
 * GET with "Authorization: Bearer <CRON_SECRET>": daily run for every user with Drive backup on
 * (for a hosted deployment's cron, e.g. Vercel Cron; locally the Windows task runs scripts/drive-backup.ts).
 */
export async function POST() {
  const user = await apiUser();
  if (!user) return NextResponse.json({ ok: false, message: "unauthorised" }, { status: 401 });
  return NextResponse.json(await runDriveBackup(user));
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const out = [];
  for (const u of await driveUsers()) out.push({ user: u.email, ...(await runDriveBackup(u)) });
  return NextResponse.json({ ran: out.length, out });
}
