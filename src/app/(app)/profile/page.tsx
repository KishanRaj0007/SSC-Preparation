import { RatingHero, RatingMethod } from "@/components/rating-profile";
import { Card, fmt, HowTo, pct, Stat, SUBJECT_SHORT } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { studyDate } from "@/lib/questions";
import { readiness } from "@/lib/readiness";
import { userRating } from "@/lib/rating-data";
import { studyTime, userProgress } from "@/lib/stats";

export const metadata = { title: "Profile" };

const LEVELS = [0, 30, 90, 180, 300]; // minutes
const level = (m: number) => (m <= 0 ? 0 : m < LEVELS[1] ? 1 : m < LEVELS[2] ? 2 : m < LEVELS[3] ? 3 : 4);
const SHADE = ["bg-panel-2", "bg-violet/25", "bg-violet/50", "bg-violet/75", "bg-violet"];

export default async function ProfilePage() {
  const user = await requireUser();
  const s = settingsOf(user);
  const [time, prog, mocks, solvedDays, attemptsTotal, rating] = await Promise.all([
    studyTime(user.id, s), userProgress(user.id, s.skipUnverified),
    db.mockAttempt.findMany({ where: { userId: user.id, submittedAt: { not: null }, kind: "tier2" }, select: { score: true, maxScore: true } }),
    db.$queryRaw<{ d: string; n: bigint }[]>`SELECT to_char(("createdAt" AT TIME ZONE 'Asia/Kolkata')::date, 'YYYY-MM-DD') d, count(*) n FROM "Attempt" WHERE "userId" = ${user.id} AND "createdAt" > now() - interval '372 days' GROUP BY 1`,
    db.attempt.count({ where: { userId: user.id } }),
    userRating(user.id),
  ]);
  const qByDay = new Map(solvedDays.map((r) => [r.d, Number(r.n)]));
  // 53 columns (weeks) × 7 rows (Sun..Sat), ending today
  const heat = time.heat;
  const firstDow = new Date(heat[0].day).getUTCDay();
  const cells = [...Array(firstDow).fill(null), ...heat];
  const weeks: (typeof heat[number] | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const activeDays = heat.filter((h) => h.minutes > 0).length;
  const ready = readiness({
    subjects: prog.subjects.map((x) => ({ code: x.code, attempts: x.attempts, correct: x.correct, avgSec: x.avgSec, targetSec: s.targetSecondsT2[x.code as keyof typeof s.targetSecondsT2] ?? 45, coverage: x.unique ? x.attempted / x.unique : 0 })),
    mockAvgPct: mocks.length ? mocks.reduce((a, m) => a + (m.score ?? 0) / (m.maxScore || 1), 0) / mocks.length : null,
    mockCount: mocks.length, studyDays14: time.days14, target: s.targetScore,
  });
  const months = weeks.map((w, i) => {
    const d = w.find(Boolean);
    const prev = weeks[i - 1]?.find(Boolean);
    return d && (!prev || d.day.slice(5, 7) !== prev.day.slice(5, 7)) ? new Date(d.day).toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" }) : "";
  });

  return (
    <div className="space-y-5">
      <RatingHero rating={rating} handle={s.handle || user.name || "Aspirant"} hasHandle={!!s.handle} rankTheme={s.rankTheme} today={studyDate()}
        about={`${user.name ? `${user.name} · ` : ""}joined ${user.createdAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", month: "long", year: "numeric" })}`} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
        <Stat label="Current streak" value={`${time.streak} d`} />
        <Stat label="Best streak" value={`${time.best} d`} />
        <Stat label="Active days (1 yr)" value={fmt(activeDays)} />
        <Stat label="Hours studied" value={(time.totalMin / 60).toFixed(1)} />
        <Stat label="Answers given" value={fmt(attemptsTotal)} />
        <Stat label="Questions done" value={fmt(prog.subjects.reduce((a, x) => a + x.attempted, 0))} />
      </div>
      <Card title="Study heatmap, last 12 months" action={<span className="text-xs text-muted">hover a day for details</span>}>
        <div className="scroll-thin overflow-x-auto pb-1">
          <div className="inline-flex flex-col gap-1">
            <div className="flex gap-[3px] pl-7 text-[10px] text-faint">{months.map((m, i) => <span key={i} className="w-[11px] overflow-visible whitespace-nowrap">{m}</span>)}</div>
            <div className="flex gap-1">
              <div className="flex flex-col gap-[3px] pr-1 text-[9px] leading-[11px] text-faint">{["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => <span key={i} className="h-[11px]">{d}</span>)}</div>
              <div className="flex gap-[3px]">
                {weeks.map((w, i) => (
                  <div key={i} className="flex flex-col gap-[3px]">
                    {[...Array(7)].map((_, k) => {
                      const c = w[k];
                      if (!c) return <span key={k} className="h-[11px] w-[11px]" />;
                      const q = qByDay.get(c.day) ?? 0;
                      return <span key={k} title={`${c.day}: ${(c.minutes / 60).toFixed(1)} h, ${q} answers${c.type ? ` · ${c.type} day` : ""}`}
                        className={`h-[11px] w-[11px] rounded-[2px] ${SHADE[level(c.minutes)]} ${c.type === "rest" ? "ring-1 ring-line-2" : c.type ? "ring-1 ring-info" : ""}`} />;
                    })}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-1 flex items-center gap-1 self-end text-[10px] text-faint">Less {SHADE.map((c, i) => <span key={i} className={`h-[11px] w-[11px] rounded-[2px] ${c}`} />)} More <span className="ml-2">(0, &lt;30 min, &lt;1.5 h, &lt;3 h, 3 h+; outlined = revision / mock / rest day)</span></div>
          </div>
        </div>
      </Card>

      <Card title="ASO readiness estimate" action={<span className="chip chip-violet">{ready.pct}%</span>}>
        <div id="readiness" className="space-y-3 text-sm">
          <p className="text-muted">An <b>estimate</b> from your own practice data, not an official probability. SSC normalisation, cut-offs, vacancies and post preferences are not modelled.{!ready.enoughData && " You have fewer than 200 graded answers, so treat it as rough."}</p>
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted"><tr><th className="py-1">Section (Tier-II Paper-I)</th><th>Questions</th><th>Your accuracy</th><th>Adjusted accuracy</th><th>Attempt rate (speed)</th><th>Expected marks</th></tr></thead>
            <tbody>{ready.parts.map((p) => (
              <tr key={p.code} className="border-t border-line"><td className="py-1.5">{SUBJECT_SHORT[p.code]}</td><td>{p.questions}</td><td>{pct(p.accuracy)}</td><td>{pct(p.effectiveAccuracy)}</td><td>{pct(p.attemptRate)}</td><td>{p.projected} / {p.max}</td></tr>
            ))}</tbody>
          </table>
          <ol className="list-decimal space-y-1 pl-5 text-xs text-muted">
            <li>Accuracy per subject is pulled towards 50% while you have few answers (as if you had 5 extra right and 5 extra wrong), then reduced slightly for material you have not seen: × (0.9 + 0.1 × coverage).</li>
            <li>Speed sets how much of a section you reach: attempt rate = target time ÷ your average time (max 100%).</li>
            <li>Expected marks = questions × attempt rate × (3 × accuracy − 1 × (1 − accuracy)), i.e. +3 / −1 marking.</li>
            <li>Model total {ready.model}/390{ready.model !== ready.projected ? `, blended 50/50 with your Tier-II mock average → ${ready.projected}/390` : ""}. Target {s.targetScore}.</li>
            <li>Readiness = chance a normal curve around the projection (spread ±{ready.sd} marks) clears the target, scaled slightly by consistency (you studied {time.days14} of the last 14 days).</li>
          </ol>
        </div>
      </Card>
      <RatingMethod rating={rating} themed={s.rankTheme} />
      <HowTo items={["Every day you study at least the streak minutes (Settings → Study) shows on the heatmap. Practice, revision, mock and theory time is logged automatically; add offline study in the Planner.", "Revision-only and mock-only days (set in the Planner) keep your streak with any activity; rest days do not break it."]} />
    </div>
  );
}
