/**
 * Google Drive backup (run by the "SSC Prep daily backup" Windows task via scripts/db.ps1 backup).
 *   npx tsx --env-file=.env -r ./scripts/server-only-stub.cjs scripts/drive-backup.ts
 * Does what each opted-in user ticked in Settings → Backup: the full database dump (owner) and/or the JSON backup.
 * Files go straight to Drive, never to this PC's disk, and only the newest of each kind is kept there.
 * Exit code: 0 uploaded, 1 failed, 2 nobody has a Drive database backup switched on.
 */
import { settingsOf } from "../src/lib/auth";
import { db } from "../src/lib/db";
import { driveUsers, runDriveNow } from "../src/lib/drive-backup";

async function main() {
  let failed = false, dumped = false;
  for (const u of await driveUsers()) {
    const { driveDump, driveJson } = settingsOf(u).backup;
    const dump = u.role === "OWNER" && driveDump;
    if (!dump && !driveJson && u.role === "OWNER") continue; // connected, but nothing ticked to upload
    const r = await runDriveNow(u);
    console.log(`${u.email}: ${r.message}`);
    failed ||= !r.ok;
    dumped ||= dump;
  }
  await db.$disconnect();
  process.exit(failed ? 1 : dumped ? 0 : 2);
}
main().catch(async (e) => { console.error(e); await db.$disconnect(); process.exit(1); });
