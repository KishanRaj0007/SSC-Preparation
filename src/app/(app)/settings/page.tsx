import { CalendarClock, Check, CheckCheck, Cloud, Database, Download, HardDrive, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { changePassword } from "@/app/actions/auth";
import { disconnectDrive, saveBackupPrefs, saveSettings, toggleTheme } from "@/app/actions/prefs";
import { AuthForm } from "@/components/auth-form";
import { DriveNow } from "@/components/drive-now";
import { RestorePanel } from "@/components/restore-panel";
import { Card, HowTo, PageHeader, SUBJECT_SHORT } from "@/components/ui";
import { requireUser, settingsOf, SUBJECTS } from "@/lib/auth";
import { backupStaleness } from "@/lib/backup";
import { db } from "@/lib/db";
import { DRIVE_EXPIRED, driveConfigured, isDriveExpired } from "@/lib/drive";
import { localDumps, scheduleStatus } from "@/lib/dump";
import { hasIntegrationKey } from "@/lib/secret-box";

export const metadata = { title: "Settings" };

const TABS = [["study", "Study"], ["backup", "Backup & restore"], ["export", "Exports"], ["account", "Account"]] as const;

function when(d: Date) {
  const ist = (x: Date) => new Date(x.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const t = d.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
  const today = ist(new Date()), y = ist(new Date(Date.now() - 864e5));
  return ist(d) === today ? `Today, ${t}` : ist(d) === y ? `Yesterday, ${t}` : `${d.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" })}, ${t}`;
}
const mb = (b?: number | null) => (b ? `${(b / 1024 / 1024).toFixed(1)} MB` : "");

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ restored?: string; error?: string; tab?: string }> }) {
  const user = await requireUser();
  const s = settingsOf(user);
  const sp = await searchParams;
  const tab = sp.tab ?? (sp.restored || sp.error ? "backup" : "study");
  const owner = user.role === "OWNER";
  const onBackupTab = tab === "backup";
  const [stale, runs, drive, dumps, sched, lastDumpDrive, lastOkDumpDrive] = await Promise.all([
    backupStaleness(user, s),
    db.backupRun.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 }),
    db.integration.findUnique({ where: { userId_provider: { userId: user.id, provider: "google-drive" } }, select: { createdAt: true } }),
    owner && onBackupTab ? localDumps() : Promise.resolve([]),
    owner && onBackupTab ? scheduleStatus() : Promise.resolve(null),
    db.backupRun.findFirst({ where: { userId: user.id, target: "drive", kind: "dump" }, orderBy: { createdAt: "desc" } }),
    db.backupRun.findFirst({ where: { userId: user.id, target: "drive", kind: "dump", ok: true }, orderBy: { createdAt: "desc" } }),
  ]);
  const schedTime = sched?.time ?? "21:00";
  const lastDrive = runs.find((r) => r.target === "drive" && r.kind === "json");
  // the newest Drive run since connecting failed because Google ended the sign-in
  const lastDriveRun = runs.find((r) => r.target === "drive");
  const driveExpired = !!drive && !!lastDriveRun && !lastDriveRun.ok && lastDriveRun.createdAt > drive.createdAt && isDriveExpired(lastDriveRun.message);
  const lastOkDrive = runs.find((r) => r.target === "drive" && r.kind === "json" && r.ok);
  const ladder = s.intervals;

  return (
    <div className="space-y-5">
      <PageHeader kicker="Settings" title="Your setup" subtitle={`${user.email} · ${user.role.toLowerCase()}`} actions={<Link href="/profile" className="btn btn-ghost btn-sm">Profile & heatmap →</Link>} />
      {sp.restored && <div className="card border-ok/40 p-3 text-sm text-ok">{sp.restored}</div>}
      {sp.error && <div className="card border-bad/40 p-3 text-sm text-bad">{sp.error}</div>}
      {stale.stale && (
        <div className="card flex flex-wrap items-center gap-2 border-warn/40 p-3 text-sm text-warn">
          <TriangleAlert className="h-4 w-4" />
          {stale.last ? `Your last backup was ${stale.days} day${stale.days === 1 ? "" : "s"} ago and ${stale.since} attempts behind.` : "You have never taken a backup of your progress."}
          <a href="/api/backup" className="btn btn-sm ml-auto">Download backup now</a>
        </div>
      )}
      <div className="flex flex-wrap gap-2">{TABS.map(([k, l]) => <Link key={k} href={`/settings?tab=${k}`} className={`chip ${tab === k ? "chip-violet" : ""}`}>{l}</Link>)}</div>

      {tab === "study" && (
        <form action={saveSettings} className="grid gap-5 lg:grid-cols-2">
          <Card title="Exam & daily load">
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label><span className="label">Name</span><input name="name" defaultValue={user.name ?? ""} className="input" /></label>
                <label><span className="label">Exam date</span><input type="date" name="examDate" defaultValue={s.examDate ?? ""} className="input" /></label>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <label><span className="label">Study hours / day</span><input type="number" step="0.25" name="dailyHours" defaultValue={s.dailyMinutes / 60} className="input" /></label>
                <label><span className="label">Revision cap / day</span><input type="number" name="dailyRevisionCap" defaultValue={s.dailyRevisionCap} className="input" /></label>
                <label><span className="label">Tier-II target (/390)</span><input type="number" name="targetScore" defaultValue={s.targetScore} className="input" /></label>
              </div>
              <div><span className="label">New PYQs per day, by subject (used by Add today&apos;s mission in the Planner; total {s.dailyNewTarget})</span>
                <div className="grid grid-cols-5 gap-2">{SUBJECTS.map((k) => <label key={k} className="text-xs text-muted">{SUBJECT_SHORT[k]}<input type="number" min={0} name={`q_${k}`} defaultValue={s.quotas[k]} className="input" /></label>)}</div>
              </div>
            </div>
          </Card>
          <Card title="Speed targets (seconds per question)">
            <p className="mb-2 text-xs text-muted">Tier-I pace is used for Tier-I PYQs and mocks, Tier-II pace for Tier-II ones (unknown tier → Tier-I). Slower than 1.5× target = “slow” (repeats the rung); over 2× = ego trap.</p>
            <table className="w-full text-sm"><thead className="text-left text-xs text-muted"><tr><th />{SUBJECTS.map((k) => <th key={k}>{SUBJECT_SHORT[k]}</th>)}</tr></thead>
              <tbody>
                <tr><td className="pr-2 text-xs text-muted">Tier-I</td>{SUBJECTS.map((k) => <td key={k} className="pr-1"><input type="number" name={`t1_${k}`} defaultValue={s.targetSeconds[k]} className="input !px-1.5" /></td>)}</tr>
                <tr><td className="pr-2 text-xs text-muted">Tier-II</td>{SUBJECTS.map((k) => <td key={k} className="pr-1 pt-1"><input type="number" name={`t2_${k}`} defaultValue={s.targetSecondsT2[k]} className="input !px-1.5" /></td>)}</tr>
              </tbody></table>
            <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" name="silentTimer" defaultChecked={s.silentTimer} /> Silent timer (hide the running clock while practising; time is still recorded)</label>
          </Card>
          <Card title="Revision ladder">
            <label className="block"><span className="label">Rungs in days (increasing)</span><input name="intervals" defaultValue={ladder.join(", ")} className="input font-mono" /></label>
            <p className="mt-2 text-xs text-muted">Current: {ladder.join(" → ")} days. After the last rung, every correct review repeats every {ladder[ladder.length - 1]} days (it loops; covered by an automated test). A miss drops the question back to {ladder[0]} day.</p>
          </Card>
          <Card title="Study day & streak">
            <div className="grid gap-3 sm:grid-cols-2">
              <label><span className="label">New day starts at (IST hour)</span><input type="number" min={0} max={12} name="dayStartHour" defaultValue={s.dayStartHour} className="input" /></label>
              <label><span className="label">Minutes that count as a study day</span><input type="number" min={1} name="streakMinutes" defaultValue={s.streakMinutes} className="input" /></label>
            </div>
            <p className="mt-2 text-xs text-muted">With 4, studying at 1 am still counts for the previous day. Mark revision-only, mock-only or rest days in the <Link href="/planner" className="text-violet">Planner</Link>: revision/mock days keep the streak with any activity, rest days are skipped.</p>
          </Card>
          <div className="lg:col-span-2"><button className="btn btn-primary">Save settings</button></div>
        </form>
      )}

      {tab === "backup" && (
        <div className="grid gap-5 lg:grid-cols-2">
          {owner && (
            <Card title={<span className="flex items-center gap-2"><HardDrive className="h-4 w-4" /> Full database backup (.dump)</span>}>
              <div className="space-y-3 text-sm">
                <p className="text-muted">One file with everything: the question bank, all progress, settings and accounts. Restore it with <code>scripts\db.ps1 restore &lt;file&gt;</code> (GUIDE.md section 3). Picture files are separate (<code>.localdb\storage</code>).</p>
                <div className="flex flex-wrap items-center gap-2">
                  <a href="/api/backup/dump" className="btn btn-violet btn-sm"><Download className="h-4 w-4" /> Make & download a dump now</a>
                  <span className="text-xs text-muted">Takes a few seconds. It goes to your browser&apos;s Downloads; the app keeps no other copy on this PC.</span>
                </div>
                {dumps.length > 0 && (
                  <div>
                    <div className="label">Older dumps still on this PC ({dumps.length}, in <code>backups\</code>)</div>
                    <ul className="space-y-1">
                      {dumps.slice(0, 5).map((d) => (
                        <li key={d.name} className="flex items-center gap-2 text-xs">
                          <span className="font-mono">{d.name}</span><span className="text-muted">{when(d.at)} · {mb(d.bytes)}</span>
                          <a href={`/api/backup/dump?file=${d.name}`} className="ml-auto text-violet hover:underline">download</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="border-t border-line pt-3">
                  <div className="mb-1 flex items-center gap-1.5 font-semibold"><CalendarClock className="h-4 w-4" /> Automatic daily backup</div>
                  {!sched?.supported ? (
                    <p className="text-xs text-muted">Scheduling from here works on the Windows PC that runs the app.</p>
                  ) : sched.exists ? (
                    <p className="text-xs"><span className="text-ok">On: every day at {sched.time}.</span> <span className="text-muted">Next run {sched.nextRun ? when(new Date(sched.nextRun)) : "—"}{sched.lastRun ? ` · last run ${when(new Date(sched.lastRun))} (${sched.lastResult === "0" ? "OK" : `code ${sched.lastResult}`})` : ""}. If the PC is off then, it runs as soon as it is on. {s.backup.driveEnabled && s.backup.driveDump && drive ? "Uploads straight to Google Drive; nothing is saved on this PC." : "Google Drive database backup is off, so it saves the dump in backups\\ on this PC (newest 14)."}</span></p>
                  ) : (
                    <p className="text-xs text-warn">Not scheduled yet: choose a time and press Turn on.</p>
                  )}
                  {sched?.supported && (
                    <form action="/api/backup/schedule" method="post" className="mt-2 flex items-end gap-2">
                      <label className="text-xs">Time<input type="time" name="at" defaultValue={schedTime} className="input !w-28" /></label>
                      <button className="btn btn-sm">{sched.exists ? "Change time" : "Turn on"}</button>
                    </form>
                  )}
                </div>
              </div>
            </Card>
          )}
          <Card title={<span className="flex items-center gap-2"><Cloud className="h-4 w-4" /> Google Drive daily backup</span>}>
            <div className="mb-3 space-y-1.5 rounded-lg bg-panel-2 px-3 py-2 text-sm">
              {owner && (lastDumpDrive ? (
                <span className="flex flex-wrap items-center gap-1.5">
                  {lastDumpDrive.ok ? <CheckCheck className="h-4 w-4 text-info" /> : <TriangleAlert className="h-4 w-4 text-bad" />}
                  <b>Last database backup:</b> {lastOkDumpDrive ? <>{when(lastOkDumpDrive.createdAt)} <span className="text-muted">· {mb(lastOkDumpDrive.bytes)} · Google Drive</span></> : "never succeeded"}
                  {!lastDumpDrive.ok && <span className="w-full text-xs text-bad">Last attempt {when(lastDumpDrive.createdAt)} failed: {isDriveExpired(lastDumpDrive.message) ? DRIVE_EXPIRED : lastDumpDrive.message}</span>}
                </span>
              ) : <span className="block text-muted">No database dump in Drive yet.</span>)}
              {(!owner || s.backup.driveJson) && (lastDrive ? (
                <span className="flex flex-wrap items-center gap-1.5">
                  {lastDrive.ok ? <CheckCheck className="h-4 w-4 text-info" /> : <TriangleAlert className="h-4 w-4 text-bad" />}
                  <b>Last JSON backup:</b> {when(lastOkDrive?.createdAt ?? lastDrive.createdAt)} {lastOkDrive && <span className="text-muted">· {mb(lastOkDrive.bytes)} · Google Drive</span>}
                  {!lastDrive.ok && <span className="w-full text-xs text-bad">Last attempt {when(lastDrive.createdAt)} failed: {isDriveExpired(lastDrive.message) ? DRIVE_EXPIRED : lastDrive.message}</span>}
                </span>
              ) : <span className="block text-muted">No JSON backup in Drive yet.</span>)}
            </div>
            {!driveConfigured() || !hasIntegrationKey() ? (
              <div className="space-y-1 text-sm">
                <p className="text-warn">Not set up yet. Google Drive is free (your own account&apos;s 15 GB), but you need to create your own Google OAuth client once (about 10 minutes):</p>
                <ol className="list-decimal space-y-0.5 pl-5 text-xs text-muted">
                  <li>console.cloud.google.com → new project → APIs & Services → enable <b>Google Drive API</b>.</li>
                  <li>Google Auth Platform (OAuth consent screen): External, scope drive.file, then <b>Audience → Publish app</b>. In “Testing” Google blocks you with Error 403 access_denied unless you are a test user, and expires access every 7 days.</li>
                  <li>Credentials → Create OAuth client ID → Web application → redirect URI <code>{(process.env.APP_URL ?? "http://localhost:3000") + "/api/drive/callback"}</code>.</li>
                  <li>Put <code>GOOGLE_CLIENT_ID</code>, <code>GOOGLE_CLIENT_SECRET</code> and a long random <code>INTEGRATION_KEY</code> in <code>.env</code>, restart, then come back here and press Connect.</li>
                </ol>
                <p className="text-xs text-muted">Full steps: GUIDE.md → “Google Drive backup”. {!hasIntegrationKey() && "INTEGRATION_KEY is missing."}</p>
              </div>
            ) : !drive ? (
              <div className="space-y-2 text-sm">
                <a href="/api/drive/connect" className="btn btn-primary">Connect Google Drive</a>
                <p className="text-xs text-muted"><b className="text-warn">Google says “Access blocked … has not completed the Google verification process” (Error 403: access_denied)?</b> Your OAuth app is still in <i>Testing</i> and this Gmail is not a test user. In Google Cloud Console open <b>Google Auth Platform → Audience</b> and click <b>Publish app</b> (best: in Testing, access expires every 7 days), or add your Gmail under <b>Test users</b>. Then press Connect again. If Google then shows “Google hasn&apos;t verified this app”, it is your own app: click <i>Advanced → Go to … (unsafe)</i>.</p>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                {driveExpired ? (
                  <div className="space-y-2">
                    <p className="flex items-center gap-1.5 text-bad"><TriangleAlert className="h-4 w-4 shrink-0" /> Google ended this sign-in, so uploads to Drive have stopped.</p>
                    <a href="/api/drive/connect" className="btn btn-primary">Reconnect Google Drive</a>
                    <p className="text-xs text-muted">Happens every 7 days? Your OAuth app is still in <i>Testing</i>. First open Google Cloud Console → <b>Google Auth Platform → Audience</b> and click <b>Publish app</b>, then reconnect. Your settings and Drive folder are kept.</p>
                  </div>
                ) : <p className="flex items-center gap-1.5 text-ok"><Check className="h-4 w-4" /> Connected since {drive.createdAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}. Files go to the Drive folder “CGL Prep OS backups” (only the newest backup is kept; the one before it goes to Drive&apos;s bin for 30 days).</p>}
                <form action={saveBackupPrefs} className="space-y-2">
                  <label className="flex items-center gap-2"><input type="checkbox" name="driveEnabled" defaultChecked={s.backup.driveEnabled} /> Daily upload on (runs with the {schedTime} “SSC Prep daily backup” task)</label>
                  {owner && <label className="flex items-center gap-2"><input type="checkbox" name="driveDump" defaultChecked={s.backup.driveDump} /> Upload the full database dump (everything: question bank, progress, accounts)</label>}
                  {owner ? <label className="flex items-center gap-2"><input type="checkbox" name="driveJson" defaultChecked={s.backup.driveJson} /> Also upload the small JSON progress backup</label> : <input type="hidden" name="driveJson" value="on" />}
                  <button className="btn btn-sm">Save</button>
                </form>
                <div className="flex flex-wrap gap-2"><DriveNow />{!driveExpired && <a href="/api/drive/connect" className="btn btn-sm">Reconnect</a>}<form action={disconnectDrive}><button className="btn btn-sm text-bad">Disconnect</button></form></div>
              </div>
            )}
          </Card>

          <Card title={<span className="flex items-center gap-2"><Database className="h-4 w-4" /> Download & restore</span>}>
            <a href="/api/backup" className="btn btn-violet btn-sm"><Download className="h-4 w-4" /> Download backup (JSON)</a>
            <p className="mt-1 text-xs text-muted">{stale.last ? `Last backup ${when(stale.last)} · ${stale.since} attempts since.` : "No backup taken yet."}</p>
            <div className="mt-4 border-t border-line pt-3"><div className="mb-2 font-semibold">Restore</div><RestorePanel owner={owner} /></div>
            <form action={saveSettings} className="mt-4 flex flex-wrap items-end gap-2 border-t border-line pt-3 text-sm">
              <input type="hidden" name="dailyHours" value={s.dailyMinutes / 60} /><input type="hidden" name="intervals" value={ladder.join(",")} /><input type="hidden" name="examDate" value={s.examDate ?? ""} />
              {s.silentTimer && <input type="hidden" name="silentTimer" value="on" />}
              <span className="w-full text-xs text-muted">Warn me when the last backup is older than</span>
              <label className="text-xs">days<input type="number" name="staleDays" defaultValue={s.backup.staleDays} className="input !w-20" /></label>
              <label className="text-xs">or attempts behind<input type="number" name="staleAttempts" defaultValue={s.backup.staleAttempts} className="input !w-24" /></label>
              <button className="btn btn-sm">Save</button>
            </form>
          </Card>

          <Card title="JSON backup vs database dump: what is the difference?">
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div><div className="font-semibold">JSON backup (this page / Google Drive)</div><p className="text-muted">Your personal progress: attempts, revision schedule, Error Notebook, notes, flashcards, plans, mocks, typing results, settings{owner ? ", and your edits to the question bank (verifications, corrections, solutions, custom theory)" : ""}. Small, portable, restorable into a fresh install that has the same question bank. It does <b>not</b> contain the 29k imported questions, PDFs or page pictures.</p></div>
              <div><div className="font-semibold">Database dump (ssc-*.dump)</div><p className="text-muted">The whole PostgreSQL database: the full question bank and everybody&apos;s progress. Made daily by the Windows task and sent straight to Google Drive (only the newest is kept). To restore, download it from Drive and use <code>scripts\db.ps1 restore</code>. Picture files live in <code>.localdb\storage</code>; they are not in the Drive backup; copy them with <code>db.ps1 backup -CopyTo &lt;folder&gt;</code>.</p></div>
            </div>
          </Card>

          <Card title="Recent backup runs">
            {runs.length === 0 ? <p className="text-sm text-muted">None yet.</p> : (
              <ul className="space-y-1 text-xs">{runs.map((r) => <li key={r.id} className="flex gap-2"><span className={r.ok ? "text-ok" : "text-bad"}>{r.ok ? "✓" : "✗"}</span><span className="w-32 shrink-0">{when(r.createdAt)}</span><span className="text-muted">{r.target} · {r.kind} {mb(r.bytes)}</span>{r.message && <span className="truncate text-bad">{r.message}</span>}</li>)}</ul>
            )}
          </Card>
        </div>
      )}

      {tab === "export" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <HowTo items={["CSV files open in Excel or Google Sheets. Anki files: in Anki choose File → Import and pick the .txt; Front, Back and Tags are mapped automatically.", "Printable pages open in the browser: use Print → Save as PDF."]} />
          <Card title="Spreadsheets (CSV)">
            <div className="flex flex-wrap gap-2">
              <a href="/api/export?what=attempts&format=csv" className="btn btn-ghost btn-sm">Attempts</a>
              <a href="/api/export?what=progress&format=csv" className="btn btn-ghost btn-sm">Question progress</a>
              <a href="/api/errors/export" className="btn btn-ghost btn-sm">Error notebook</a>
              <a href="/api/analytics/export" className="btn btn-ghost btn-sm">Analytics summary</a>
              <a href="/api/export?what=questions&format=csv" className="btn btn-ghost btn-sm">Question bank</a>
              <a href="/api/export?what=questions&format=json" className="btn btn-ghost btn-sm">Question bank (JSON)</a>
            </div>
            <p className="mt-2 text-xs text-muted">The question-bank JSON is also the format for drafting solutions with an external AI tool: import them back via Restore (they are marked AI-generated and unverified).</p>
          </Card>
          <Card title="Anki">
            <div className="flex flex-wrap gap-2">
              <a href="/api/export/anki?what=flashcards" className="btn btn-ghost btn-sm">Flashcards (TSV)</a>
              <a href="/api/export/anki?what=errors" className="btn btn-ghost btn-sm">Open mistakes (TSV)</a>
              <a href="/api/export/anki?what=theory" className="btn btn-ghost btn-sm">Theory (TSV)</a>
              <a href="/api/export/anki?what=flashcards&format=csv" className="btn btn-ghost btn-sm">Flashcards (CSV)</a>
            </div>
            <p className="mt-2 text-xs text-muted">Pictures are not embedded; image cards are marked [image].</p>
          </Card>
          <Card title="Printable">
            <div className="flex flex-wrap gap-2">
              <Link href="/theory/sheet" className="btn btn-ghost btn-sm">Formula sheet</Link>
              <Link href="/notes/booklet" className="btn btn-ghost btn-sm">Notes booklet</Link>
              <Link href="/errors/print" className="btn btn-ghost btn-sm">Error notebook</Link>
              <a href="/api/theory/sheet" className="btn btn-ghost btn-sm">Formula sheet (Markdown)</a>
              <a href="/api/notes/export" className="btn btn-ghost btn-sm">Notes (Markdown)</a>
            </div>
          </Card>
        </div>
      )}

      {tab === "account" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title="Appearance"><form action={toggleTheme}><button className="btn btn-ghost">Switch light / dark theme</button></form></Card>
          <Card title="Change password">
            <AuthForm action={changePassword} submit="Change password" fields={[{ name: "current", label: "Current password", type: "password", autoComplete: "current-password" }, { name: "next", label: "New password (8+ characters)", type: "password", autoComplete: "new-password" }]} />
          </Card>
        </div>
      )}
    </div>
  );
}
