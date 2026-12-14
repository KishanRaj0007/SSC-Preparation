import "server-only";
import { settingsOf } from "./auth";
import { backupJson, backupName, buildBackup, markBackedUp } from "./backup";
import { db } from "./db";
import { driveUpload } from "./drive";

/** Builds the personal JSON backup and uploads it to Google Drive. Records the outcome for the status line. */
export async function runDriveBackup(user: { id: string; email: string; name: string | null; role: string; settings: unknown }) {
  const name = backupName();
  try {
    const body = Buffer.from(backupJson(await buildBackup(user)));
    await driveUpload(user.id, name, "application/json", body, "ssc-backup-");
    await markBackedUp(user, "drive", body.length, name);
    return { ok: true, message: `Uploaded ${name} (${(body.length / 1024 / 1024).toFixed(1)} MB)` };
  } catch (e) {
    const msg = (e as Error).message;
    const hint = /invalid_grant/.test(msg) ? "Google access expired or was revoked: reconnect Google Drive in Settings." : msg;
    await markBackedUp(user, "drive", 0, name, false, hint.slice(0, 300));
    return { ok: false, message: hint };
  }
}

/** Optional: upload a pg_dump file (full database incl. the question bank) for the owner. */
export async function runDriveDump(userId: string, fileName: string, body: Buffer) {
  try {
    await driveUpload(userId, fileName, "application/octet-stream", body, "ssc-");
    await db.backupRun.create({ data: { userId, target: "drive", kind: "dump", ok: true, bytes: body.length, fileName } });
    return true;
  } catch (e) {
    await db.backupRun.create({ data: { userId, target: "drive", kind: "dump", ok: false, fileName, message: (e as Error).message.slice(0, 300) } });
    return false;
  }
}

/** All users who switched daily Drive backup on and have a connection. */
export async function driveUsers() {
  const users = await db.user.findMany({ where: { integrations: { some: { provider: "google-drive" } } } });
  return users.filter((u) => settingsOf(u).backup.driveEnabled);
}
