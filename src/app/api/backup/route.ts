import { NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { backupJson, backupName, buildBackup, markBackedUp } from "@/lib/backup";

/** Full personal backup as JSON (plus the owner's edits to shared bank content). */
export async function GET() {
  const user = await apiUser();
  if (!user) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const body = backupJson(await buildBackup(user));
  const name = backupName();
  await markBackedUp(user, "download", Buffer.byteLength(body), name);
  return new NextResponse(body, { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="${name}"` } });
}
