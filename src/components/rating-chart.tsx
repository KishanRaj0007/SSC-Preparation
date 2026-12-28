"use client";
import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { RANKS, rankOf, type Point } from "@/lib/rating";

const short = (d: string) => (d === "start" ? "Start" : new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }));

/** Rating at the end of each study day, over the rank bands (as on a Codeforces profile). */
export function RatingChart({ history }: { history: Point[] }) {
  const data = [{ day: "start", rating: 800, change: 0, answers: 0 }, ...history];
  const lo = Math.max(0, Math.floor((Math.min(...data.map((d) => d.rating)) - 100) / 100) * 100);
  const top = Math.max(...data.map((d) => d.rating));
  const hi = Math.max(top + 100, (RANKS[RANKS.indexOf(rankOf(top)) + 1]?.min ?? 3200) + 100); // always show the next rank
  const bands = RANKS.filter((r) => r.min < hi && (r.max ?? 9999) >= lo);
  return (
    <div className="h-64" role="img" aria-label={`Rating over time, now ${data[data.length - 1].rating}`}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: -8 }}>
          {bands.map((r) => (
            <ReferenceArea key={r.title} y1={Math.max(lo, r.min)} y2={Math.min(hi, (r.max ?? 9999) + 1)} fill={`var(--r-${r.color})`} fillOpacity={0.13} stroke="var(--panel)"
              label={{ value: r.title, position: "insideTopLeft", fill: "var(--muted)", fontSize: 11 }} />
          ))}
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey="day" tickFormatter={short} stroke="var(--faint)" fontSize={11} tickLine={false} axisLine={false} minTickGap={24} />
          <YAxis domain={[lo, hi]} ticks={[lo, ...bands.map((b) => b.min).filter((m) => m > lo && m < hi)]} stroke="var(--faint)" fontSize={11} tickLine={false} axisLine={false} width={48} />
          <Tooltip cursor={{ stroke: "var(--line-2)" }} content={({ payload }) => {
            const d = payload?.[0]?.payload as Point | undefined;
            return d ? <div className="rounded-lg border border-line-2 bg-panel px-2.5 py-1.5 text-xs"><b>{d.rating}</b> · {rankOf(d.rating).title}<br /><span className="text-muted">{short(d.day)}{d.day !== "start" && ` · ${d.change >= 0 ? "+" : ""}${d.change} · ${d.answers} answers`}</span></div> : null;
          }} />
          <Line type="linear" dataKey="rating" stroke="var(--text)" strokeWidth={2} dot={data.length < 60 ? { r: 4, fill: "var(--text)", stroke: "var(--panel)", strokeWidth: 2 } : false} activeDot={{ r: 5, stroke: "var(--panel)", strokeWidth: 2 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
