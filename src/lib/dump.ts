import "server-only";
import { execFile } from "child_process";
import { existsSync, readdirSync } from "fs";
import { mkdir, readdir, rm, stat } from "fs/promises";
import path from "path";
import { promisify } from "util";

const run = promisify(execFile);

/** Same folder and naming as `scripts\db.ps1 backup`, so the daily task's "keep newest 14" also covers these. */
export const BACKUP_DIR = path.join(process.cwd(), "backups");
export const KEEP_DUMPS = 14;
export const TASK_NAME = "SSC Prep daily backup";

/** pg_dump binary: PG_DUMP env, else the newest C:\Program Files\PostgreSQL\<v>\bin, else whatever is on PATH. */
export function pgDumpPath(): string {
  if (process.env.PG_DUMP) return process.env.PG_DUMP;
  if (process.platform === "win32") {
    const base = "C:\\Program Files\\PostgreSQL";
    if (existsSync(base)) {
      const v = readdirSync(base).filter((d) => existsSync(path.join(base, d, "bin", "pg_dump.exe")))
        .sort((a, b) => Number(b) - Number(a) || b.localeCompare(a));
      if (v[0]) return path.join(base, v[0], "bin", "pg_dump.exe");
    }
  }
  return "pg_dump";
}

/** The database URL in a form pg_dump accepts: Prisma-only query parameters removed. */
export function dumpUrl(raw = process.env.DIRECT_URL || process.env.DATABASE_URL || ""): string {
  if (!raw) throw new Error("DATABASE_URL is not set.");
  const u = new URL(raw);
  for (const k of ["schema", "connection_limit", "pool_timeout", "pgbouncer", "socket_timeout", "statement_cache_size"]) u.searchParams.delete(k);
  return u.toString();
}

export const dumpName = (d = new Date()) => {
  const ist = new Date(d.getTime() + 5.5 * 3600e3).toISOString(); // file names in Indian time, like the Windows task
  return `ssc-${ist.slice(0, 10).replace(/-/g, "")}-${ist.slice(11, 16).replace(":", "")}.dump`;
};

/** Writes a full custom-format dump (same as the daily task) into backups\ and returns its path and size. */
export async function makeDump(): Promise<{ file: string; name: string; bytes: number }> {
  await mkdir(BACKUP_DIR, { recursive: true });
  const name = dumpName();
  const file = path.join(BACKUP_DIR, name);
  try {
    await run(pgDumpPath(), ["-Fc", "-f", file, "--dbname", dumpUrl()], { timeout: 10 * 60_000, windowsHide: true });
  } catch (e) {
    await rm(file, { force: true });
    const err = e as { code?: string; stderr?: string; message: string };
    throw new Error(err.code === "ENOENT" ? "pg_dump was not found. Install PostgreSQL or set PG_DUMP in .env." : (err.stderr || err.message).trim().slice(0, 300));
  }
  await prune();
  return { file, name, bytes: (await stat(file)).size };
}

/** Keep only the newest KEEP_DUMPS files in backups\. */
async function prune() {
  const files = (await readdir(BACKUP_DIR)).filter((f) => /^ssc-\d{8}-\d{4}\.dump$/.test(f)).sort().reverse();
  for (const f of files.slice(KEEP_DUMPS)) await rm(path.join(BACKUP_DIR, f), { force: true });
}

/** Dumps already on this PC, newest first. */
export async function localDumps() {
  if (!existsSync(BACKUP_DIR)) return [];
  const files = (await readdir(BACKUP_DIR)).filter((f) => /^ssc-\d{8}-\d{4}\.dump$/.test(f)).sort().reverse();
  return Promise.all(files.map(async (name) => {
    const s = await stat(path.join(BACKUP_DIR, name));
    return { name, bytes: s.size, at: s.mtime };
  }));
}

/** The Windows scheduled task, if this server runs on the PC that has it. */
export async function scheduleStatus(): Promise<{ supported: boolean; exists: boolean; nextRun?: string; lastRun?: string; lastResult?: string; time?: string }> {
  if (process.platform !== "win32") return { supported: false, exists: false };
  try {
    const { stdout } = await run("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command",
      `$t = Get-ScheduledTask -TaskName '${TASK_NAME}' -ErrorAction Stop; $i = $t | Get-ScheduledTaskInfo; ` +
      `[pscustomobject]@{ next = if ($i.NextRunTime) { $i.NextRunTime.ToString('s') } else { '' }; last = if ($i.LastRunTime -and $i.LastRunTime.Year -gt 2000) { $i.LastRunTime.ToString('s') } else { '' }; ` +
      `result = [string]$i.LastTaskResult; time = ([datetime]$t.Triggers[0].StartBoundary).ToString('HH:mm') } | ConvertTo-Json -Compress`],
      { timeout: 20_000, windowsHide: true });
    const j = JSON.parse(stdout.trim()) as { next: string; last: string; result: string; time: string };
    return { supported: true, exists: true, nextRun: j.next || undefined, lastRun: j.last || undefined, lastResult: j.result, time: j.time };
  } catch {
    return { supported: true, exists: false };
  }
}

/** Creates or changes the daily task (runs `scripts\db.ps1 schedule`). HH:MM, 24-hour. */
export async function setSchedule(at: string) {
  if (process.platform !== "win32") throw new Error("Scheduling from the website works only on the Windows PC that runs the app.");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(at)) throw new Error("Use a time like 21:00.");
  await run("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", path.join(process.cwd(), "scripts", "db.ps1"), "schedule", "-At", at],
    { timeout: 60_000, windowsHide: true, cwd: process.cwd() });
}
