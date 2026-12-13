"use client";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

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
