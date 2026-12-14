/**
 * Daily Google Drive backup (run by the "SSC Prep daily backup" Windows task via scripts/db.ps1 backup).
 *   npx tsx --env-file=.env -r ./scripts/server-only-stub.cjs scripts/drive-backup.ts [--dump <file.dump>]
 * Uploads each opted-in user's JSON backup; with --dump also uploads the database dump for the owner
 * (Settings → Backup → "Also upload the full database dump"). Keeps the newest 14 of each in Drive.
 */
import { readFile } from "fs/promises";
import path from "path";
import { settingsOf } from "../src/lib/auth";
import { db } from "../src/lib/db";
import { driveUsers, runDriveBackup, runDriveDump } from "../src/lib/drive-backup";

async function main() {
  const i = process.argv.indexOf("--dump");
  const dump = i > 0 ? process.argv[i + 1] : undefined;
  const users = await driveUsers();
  if (!users.length) console.log("No user has Google Drive backup switched on.");
  let failed = false;
  for (const u of users) {
    const s = settingsOf(u);
    if (s.backup.driveJson || u.role !== "OWNER") {
      const r = await runDriveBackup(u);
      console.log(`${u.email}: ${r.message}`);
      failed ||= !r.ok;
    }
    if (dump && u.role === "OWNER" && s.backup.driveDump) {
      const ok = await runDriveDump(u.id, path.basename(dump), await readFile(dump));
      console.log(`${u.email}: database dump ${ok ? "uploaded" : "FAILED"}`);
      failed ||= !ok;
    }
  }
  await db.$disconnect();
  process.exit(failed ? 1 : 0);
}
main().catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
