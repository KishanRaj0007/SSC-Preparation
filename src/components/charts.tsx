"use client";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from "recharts";

type Row = Record<string, string | number | null>;
const axis = { stroke: "var(--faint)", fontSize: 11, tickLine: false, axisLine: false } as const;
const tip = { contentStyle: { background: "var(--panel)", border: "1px solid var(--line-2)", borderRadius: 8, fontSize: 12, color: "var(--text)" }, labelStyle: { color: "var(--muted)" }, cursor: { stroke: "var(--line-2)", fill: "var(--panel-2)" } };

/** One measure over time — one axis, 2px line, crosshair tooltip. */
export function TrendLine({ data, x, y, label, unit = "", domain }: { data: Row[]; x: string; y: string; label: string; unit?: string; domain?: [number, number] }) {
  if (!data.some((d) => d[y] != null)) return <p className="flex h-52 items-center justify-center text-sm text-muted">No data yet.</p>;
  return (
    <div className="h-52" role="img" aria-label={`${label} over time`}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey={x} {...axis} minTickGap={24} />
          <YAxis {...axis} domain={domain ?? ["auto", "auto"]} unit={unit} width={44} />
          <Tooltip {...tip} formatter={(v) => [`${v}${unit}`, label]} />
          <Line type="monotone" dataKey={y} name={label} stroke="var(--violet)" strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--panel)" }} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CountBars({ data, x, y, label }: { data: Row[]; x: string; y: string; label: string }) {
  return (
    <div className="h-52" role="img" aria-label={label}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }} barCategoryGap={2}>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey={x} {...axis} minTickGap={24} />
          <YAxis {...axis} width={44} allowDecimals={false} />
          <Tooltip {...tip} formatter={(v) => [v, label]} />
          <Bar dataKey={y} name={label} fill="var(--crimson)" radius={[4, 4, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Speed vs accuracy quadrant, one dot per chapter. x = your average time ÷ target (1 = on target),
 * y = accuracy %. Quadrants: fast & accurate (keep), slow & accurate (speed drills),
 * fast & inaccurate (slow down / careless), slow & inaccurate (relearn).
 */
export function Quadrant({ data }: { data: { name: string; ratio: number; accuracy: number; attempts: number }[] }) {
  if (!data.length) return <p className="flex h-72 items-center justify-center text-sm text-muted">Needs 10+ graded attempts in a chapter.</p>;
  const maxX = Math.max(2, ...data.map((d) => d.ratio));
  return (
    <div className="h-72" role="img" aria-label="Speed versus accuracy by chapter">
      <ResponsiveContainer>
        <ScatterChart margin={{ top: 10, right: 16, bottom: 18, left: -8 }}>
          <CartesianGrid stroke="var(--line)" />
          <ReferenceArea x1={0} x2={1} y1={75} y2={100} fill="var(--ok)" fillOpacity={0.06} />
          <ReferenceArea x1={1} x2={maxX} y1={0} y2={75} fill="var(--bad)" fillOpacity={0.06} />
          <XAxis type="number" dataKey="ratio" name="Time ÷ target" domain={[0, Math.ceil(maxX * 10) / 10]} {...axis} label={{ value: "time ÷ target (left = faster)", position: "insideBottom", offset: -10, fill: "var(--faint)", fontSize: 11 }} />
          <YAxis type="number" dataKey="accuracy" name="Accuracy" unit="%" domain={[0, 100]} {...axis} width={48} />
          <ZAxis type="number" dataKey="attempts" range={[40, 220]} name="Attempts" />
          <ReferenceLine x={1} stroke="var(--line-2)" strokeDasharray="4 4" />
          <ReferenceLine y={75} stroke="var(--line-2)" strokeDasharray="4 4" />
          <Tooltip {...tip} content={({ payload }) => {
            const d = payload?.[0]?.payload as { name: string; ratio: number; accuracy: number; attempts: number } | undefined;
            return d ? <div className="rounded-lg border border-line-2 bg-panel px-2.5 py-1.5 text-xs"><b>{d.name}</b><br />{d.accuracy}% · {d.ratio}× target · {d.attempts} attempts</div> : null;
          }} />
          <Scatter data={data} fill="var(--violet)" stroke="var(--panel)" strokeWidth={2} />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
