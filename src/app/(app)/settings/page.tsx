import { Database, Download, Upload } from "lucide-react";
import { changePassword } from "@/app/actions/auth";
import { saveSettings, toggleTheme } from "@/app/actions/prefs";
import { AuthForm } from "@/components/auth-form";
import { Card, PageHeader } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";

export const metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ restored?: string; error?: string }> }) {
  const user = await requireUser();
  const s = settingsOf(user);
  const sp = await searchParams;
  return (
    <div className="space-y-5">
      <PageHeader kicker="Settings" title="Your setup" subtitle={`${user.email} · ${user.role.toLowerCase()}`} />
      {sp.restored && <div className="card border-ok/40 p-3 text-sm text-ok">Restore finished: {sp.restored}</div>}
      {sp.error && <div className="card border-bad/40 p-3 text-sm text-bad">{sp.error}</div>}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Study & revision">
          <form action={saveSettings} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label><span className="label">Name</span><input name="name" defaultValue={user.name ?? ""} className="input" /></label>
              <label><span className="label">Exam date</span><input type="date" name="examDate" defaultValue={s.examDate ?? ""} className="input" /></label>
            </div>
            <label className="block"><span className="label">Revision ladder (days, increasing)</span><input name="intervals" defaultValue={s.intervals.join(", ")} className="input font-mono" /></label>
            <div className="grid gap-3 sm:grid-cols-3">
              <label><span className="label">New questions / day</span><input type="number" name="dailyNewTarget" defaultValue={s.dailyNewTarget} className="input" /></label>
              <label><span className="label">Revision cap / day</span><input type="number" name="dailyRevisionCap" defaultValue={s.dailyRevisionCap} className="input" /></label>
              <label><span className="label">Study minutes / day</span><input type="number" name="dailyMinutes" defaultValue={s.dailyMinutes} className="input" /></label>
            </div>
            <div><span className="label">Target seconds per question (drives “too slow” flags)</span>
              <div className="grid grid-cols-4 gap-2">{(["MATH", "REASONING", "ENGLISH", "GA"] as const).map((k) => <label key={k} className="text-xs text-muted">{k}<input type="number" name={`t_${k}`} defaultValue={s.targetSeconds[k]} className="input" /></label>)}</div>
            </div>
            <button className="btn btn-primary">Save settings</button>
          </form>
        </Card>
        <div className="space-y-5">
          <Card title="Appearance"><form action={toggleTheme}><button className="btn btn-ghost">Switch light / dark theme</button></form></Card>
          <Card title="Change password">
            <AuthForm action={changePassword} submit="Change password" fields={[{ name: "current", label: "Current password", type: "password", autoComplete: "current-password" }, { name: "next", label: "New password (8+ characters)", type: "password", autoComplete: "new-password" }]} />
          </Card>
          <Card title={<span className="flex items-center gap-2"><Download className="h-4 w-4" /> Export</span>}>
            <div className="flex flex-wrap gap-2">
              <a href="/api/export?what=attempts&format=csv" className="btn btn-ghost btn-sm">Attempts (CSV)</a>
              <a href="/api/export?what=progress&format=csv" className="btn btn-ghost btn-sm">Question progress (CSV)</a>
              <a href="/api/export?what=errors&format=csv" className="btn btn-ghost btn-sm">Error notebook (CSV)</a>
              <a href="/api/export?what=questions&format=json" className="btn btn-ghost btn-sm">Question bank (JSON)</a>
              <a href="/api/export?what=questions&format=csv" className="btn btn-ghost btn-sm">Question bank (CSV)</a>
            </div>
            <p className="mt-2 text-xs text-muted">The question-bank JSON is also the format for working with external AI tools: export unsolved questions, draft solutions elsewhere, then import them back via Restore → “solutions” (they are marked AI-generated and unverified).</p>
          </Card>
          <Card title={<span className="flex items-center gap-2"><Database className="h-4 w-4" /> Backup &amp; restore</span>}>
            <a href="/api/backup" className="btn btn-violet btn-sm"><Download className="h-4 w-4" /> Download full backup (JSON)</a>
            <p className="mt-2 text-xs text-muted">Contains your attempts, progress, notes, flashcards, errors, plans, mocks, settings{user.role === "OWNER" ? ", plus your edits to the question bank (corrections, verification, solutions) and custom theory" : ""}. Restoring merges by id and never deletes anything.</p>
            <form action="/api/restore" method="post" encType="multipart/form-data" className="mt-3 flex flex-wrap items-center gap-2">
              <input type="file" name="file" accept="application/json" required className="input !w-auto text-sm" />
              <button className="btn btn-ghost btn-sm"><Upload className="h-4 w-4" /> Restore</button>
            </form>
            <p className="mt-2 text-xs text-muted">Database-level backups: see README (pg_dump / Neon point-in-time restore).</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
