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
    const m = (e as Error).message;
    const msg = /invalid_grant/.test(m) ? "Google access expired or was revoked: reconnect Google Drive in Settings." : m;
    await db.backupRun.create({ data: { userId, target: "drive", kind: "dump", ok: false, fileName, message: msg.slice(0, 300) } });
    return false;
  }
}

/** "Back up now": a fresh database dump (owner, if "upload the dump" is on) and/or the JSON backup (if on). */
export async function runDriveNow(user: { id: string; email: string; name: string | null; role: string; settings: unknown }) {
  const s = settingsOf(user);
  const parts: string[] = [];
  let ok = true;
  if (user.role === "OWNER" && s.backup.driveDump) {
    try {
      const { makeDump } = await import("./dump");
      const d = await makeDump();
      const { readFile } = await import("fs/promises");
      const up = await runDriveDump(user.id, d.name, await readFile(d.file));
      parts.push(up ? `Database dump ${d.name} (${(d.bytes / 1024 / 1024).toFixed(1)} MB) uploaded` : "Database dump upload failed: see Recent backup runs");
      ok &&= up;
    } catch (e) {
      const msg = (e as Error).message;
      await db.backupRun.create({ data: { userId: user.id, target: "drive", kind: "dump", ok: false, message: msg.slice(0, 300) } });
      parts.push(`Database dump failed: ${msg}`);
      ok = false;
    }
  }
  if (s.backup.driveJson || user.role !== "OWNER") {
    const r = await runDriveBackup(user);
    parts.push(r.ok ? `JSON: ${r.message}` : `JSON failed: ${r.message}`);
    ok &&= r.ok;
  }
  if (!parts.length) return { ok: false, message: "Nothing to upload: tick the database dump or the JSON backup and save." };
  return { ok, message: parts.join(" · ") };
}

/** All users who switched daily Drive backup on and have a connection. */
export async function driveUsers() {
  const users = await db.user.findMany({ where: { integrations: { some: { provider: "google-drive" } } } });
  return users.filter((u) => settingsOf(u).backup.driveEnabled);
}
