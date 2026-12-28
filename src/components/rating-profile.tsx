import { ArrowUpRight, Trophy } from "lucide-react";
import Link from "next/link";
import { saveHandle, setRankTheme } from "@/app/actions/prefs";
import { BASE, CHAPTER_FULL, MARKS, MOCKS, PACE, SPAN, WINDOW, W_MOCKS, W_PRACTICE, nextRank, rankOf, type Rating } from "@/lib/rating";
import { Avatar, Handle, rankColor } from "./rank";
import { RankTable } from "./rank-table";
import { RatingChart } from "./rating-chart";
import { SwitchFace } from "./switch";
import { Bar, Card, SUBJECT_SHORT } from "./ui";

const p = (x: number) => (x > 0 && x < 0.01 ? "<1%" : `${Math.round(x * 100)}%`);

export function RatingHero({ rating: r, handle, hasHandle, about, rankTheme, today }: { rating: Rating; handle: string; hasHandle: boolean; about: string; rankTheme: boolean; today: string }) {
  const rank = rankOf(r.rating), next = nextRank(r.rating), best = rankOf(r.best);
  const last = r.history[r.history.length - 1];
  const change = last?.day === today ? last.change : 0;
  const from = Math.max(BASE, rank.min); // everyone starts at 800, so the first bar starts there too
  return (
    <>
      <section className="card overflow-hidden" style={{ background: `linear-gradient(120deg, color-mix(in srgb, ${rankColor(rank.color)} 16%, var(--panel)), var(--panel) 60%)` }}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 p-5 md:p-6">
          <Avatar name={handle} color={rank.color} size={84} />
          <div className="min-w-0 flex-1 basis-56">
            <div className="text-sm font-bold" style={{ color: rankColor(rank.color) }}>{rank.title}</div>
            <h1 className="truncate font-display text-3xl md:text-4xl"><Handle name={handle} color={rank.color} legendary={r.rating >= 3000} /></h1>
            <p className="mt-1 text-sm text-muted">{about}</p>
          </div>
          <div className="text-left md:text-right">
            <div className="text-xs font-semibold text-muted">CGL rating</div>
            <div className="font-display text-5xl font-bold tabular-nums leading-none" style={{ color: rankColor(rank.color) }}>{r.rating}</div>
            <div className="mt-1.5 text-xs text-muted">{change !== 0 && <><b className={change > 0 ? "text-ok" : "text-bad"}>{change > 0 ? "+" : ""}{change} today</b> · </>}<Trophy size={12} className="inline" /> best <b style={{ color: rankColor(best.color) }}>{r.best}</b>, {best.title}</div>
          </div>
        </div>
        <div className="px-5 pb-5 md:px-6">
          {next ? <>
            <div className="mb-1.5 flex flex-wrap justify-between gap-2 text-sm"><span><b className="tabular-nums">{next.min - r.rating}</b> points to <b style={{ color: rankColor(next.color) }}>{next.title}</b></span><span className="tabular-nums text-muted">{r.rating} / {next.min}</span></div>
            <Bar value={r.rating - from} max={next.min - from} h={10} />
          </> : <p className="text-sm">You hold the highest title.</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t hairline px-5 py-3 text-sm md:px-6">
          <form action={setRankTheme}><input type="hidden" name="on" value={rankTheme ? "0" : "1"} /><button role="switch" aria-checked={rankTheme} className="btn btn-ghost btn-sm"><SwitchFace on={rankTheme}>Colour the website by my rating</SwitchFace></button></form>
          <a href="#rating-method" className="text-violet hover:underline">How is this worked out?</a>
          <details className="ml-auto" open={!hasHandle}>
            <summary className="cursor-pointer text-muted">Change id</summary>
            <form action={saveHandle} className="mt-2 flex gap-2"><input name="handle" defaultValue={hasHandle ? handle : ""} required minLength={3} maxLength={24} pattern="[A-Za-z0-9_.\-]+" title="3 to 24 letters, digits, dots, hyphens or underscores" aria-label="Your id" className="input !w-44 !py-1" /><button className="btn btn-violet btn-sm">Save</button></form>
          </details>
          <Link href="/settings" className="text-muted hover:text-text">Settings</Link>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card title="Rating graph"><RatingChart history={r.history} /></Card>
        <Card title="What raises your rating most">
          <p className="mb-2 text-xs text-muted">Points you would gain from 50 new questions, all correct and in time, spread over the main chapters.</p>
          <ul className="divide-y divide-line text-sm">
            {r.gains.map((g) => (
              <li key={g.code} className="flex items-center gap-3 py-2"><span className="flex-1 font-medium">{SUBJECT_SHORT[g.code]}</span><b className="tabular-nums text-ok">+{g.gain}</b>
                <Link href={`/practice?subject=${g.code}`} className="btn btn-ghost btn-sm">Practise <ArrowUpRight size={13} /></Link></li>
            ))}
            <li className="flex items-center gap-3 py-2"><span className="flex-1 font-medium">One full mock at 60%</span><b className={`tabular-nums ${r.mockGain >= 0 ? "text-ok" : "text-bad"}`}>{r.mockGain >= 0 ? "+" : ""}{r.mockGain}</b><Link href="/mocks" className="btn btn-ghost btn-sm">Mocks <ArrowUpRight size={13} /></Link></li>
          </ul>
        </Card>
      </div>

      <Card title="Rating by subject">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {r.subjects.map((s) => {
            const k = rankOf(s.rating);
            return (
              <div key={s.code} className="rounded-xl border p-3.5" style={{ borderColor: `color-mix(in srgb, ${rankColor(k.color)} 40%, var(--line))` }}>
                <div className="flex items-baseline justify-between"><span className="font-semibold">{SUBJECT_SHORT[s.code]}</span><span className="text-xs font-bold" style={{ color: rankColor(k.color) }}>{s.questions ? k.title : "Not started"}</span></div>
                <div className="my-1 font-display text-3xl font-bold tabular-nums" style={{ color: rankColor(k.color) }}>{s.rating}</div>
                {([["Skill", s.skill, `${s.counted} of ${WINDOW} questions`], ["Breadth", s.breadth, "of the chapters"]] as const).map(([l, v, sub]) => (
                  <div key={l} className="mt-2"><div className="mb-1 flex justify-between text-xs"><span className="text-muted">{l} · {sub}</span><b className="tabular-nums">{p(v)}</b></div><Bar value={v} tone="violet" /></div>
                ))}
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}

/** How the rating is decided, worked through with the user's own numbers, and the rating table. */
export function RatingMethod({ rating: r, themed }: { rating: Rating; themed: boolean }) {
  const total = Object.values(MARKS).reduce((a, b) => a + b, 0);
  const paceNote = Object.entries(PACE).map(([k, [a, b]]) => `${SUBJECT_SHORT[k]} ${a}/${b}s`).join(", ");
  return (
    <Card title="How your rating is decided">
      <div id="rating-method" className="scroll-mt-28 space-y-4 text-sm">
        <p className="text-muted">Codeforces rates you against other people. Here there is only you, so the rating measures how close your answers are to a perfect Tier-II candidate. Everyone starts at {BASE}; the highest possible is {BASE + SPAN}. It is worked out again from your whole history after every answer, so it can fall too.</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li><b>Each question earns credit.</b> Correct within exam time: 1, falling to 0.5 at three times that time. With a hint: half. A guess: 0.25. Unsolved: 0. Wrong: −⅓, like the exam’s +3 / −1 marking. <span className="text-muted">Exam time, Tier-I/Tier-II: {paceNote}.</span></li>
          <li><b>First try and latest try count half each,</b> so both skill and memory matter. Repeating a question on the same day changes nothing.</li>
          <li><b>Skill</b> is your credit over the last {WINDOW} questions of a subject. Until you have done {WINDOW}, the missing ones count as 0, so a few lucky answers cannot give a high rating.</li>
          <li><b>Breadth</b> is how many chapters you have covered. A chapter is full at {CHAPTER_FULL} correct questions, and chapters asked more often in past papers count more.</li>
          <li><b>Subject strength</b> = skill × (0.4 + 0.6 × breadth). Being brilliant in one chapter is not enough.</li>
          <li><b>Practice</b> is the average of the four subjects, weighted by Tier-II marks: {Object.entries(MARKS).map(([k, m]) => `${SUBJECT_SHORT[k]} ${m}`).join(", ")}. Computer is only qualifying, so it is left out.</li>
          <li><b>Mocks</b> use your last {MOCKS} full mocks. 40% of the marks or less earns 0, rising to 1 at 100%. Missing mocks count as 0 and retakes do not count. Without mocks you cannot reach Grandmaster.</li>
        </ol>
        <div className="scroll-thin overflow-x-auto rounded-xl border hairline bg-panel-2/40 p-3">
          <div className="mb-2 font-semibold">Your rating, step by step</div>
          <table className="w-full min-w-[520px] tabular-nums">
            <thead className="text-left text-xs text-muted"><tr><th className="py-1">Subject</th><th>Skill</th><th>Breadth</th><th>Strength</th><th>Marks</th><th>Share of practice</th></tr></thead>
            <tbody>
              {r.subjects.map((s) => <tr key={s.code} className="border-t border-line"><td className="py-1.5">{SUBJECT_SHORT[s.code]}</td><td>{s.skill.toFixed(3)}</td><td>{s.breadth.toFixed(3)}</td><td>{s.strength.toFixed(3)}</td><td>{MARKS[s.code]} / {total}</td><td>{((s.strength * MARKS[s.code]) / total).toFixed(4)}</td></tr>)}
              <tr className="border-t border-line font-semibold"><td className="py-1.5" colSpan={5}>Practice</td><td>{r.practice.toFixed(4)}</td></tr>
              <tr className="border-t border-line font-semibold"><td className="py-1.5" colSpan={5}>Mocks ({r.mockCount} of {MOCKS} done)</td><td>{r.mocks.toFixed(4)}</td></tr>
            </tbody>
          </table>
          <p className="mt-3 font-mono text-[13px]">{BASE} + {SPAN} × ({W_PRACTICE} × {r.practice.toFixed(4)} + {W_MOCKS} × {r.mocks.toFixed(4)}) = <b style={{ color: rankColor(rankOf(r.rating).color) }}>{r.rating}</b></p>
        </div>
        <h3 className="pt-1 font-semibold">Rating table</h3>
        <RankTable rating={r.rating} themed={themed} />
      </div>
    </Card>
  );
}
