import clsx from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";

export const cx = clsx;

export function PageHeader({ title, subtitle, actions, kicker }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; kicker?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {kicker && <div className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-violet">{kicker}</div>}
        <h1 className="font-display text-2xl font-bold tracking-tight md:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className, title, action, pad = true }: { children: ReactNode; className?: string; title?: ReactNode; action?: ReactNode; pad?: boolean }) {
  return (
    <section className={cx("card", pad && "p-4", className)}>
      {(title || action) && (
        <div className={cx("mb-3 flex items-center justify-between gap-2", !pad && "px-4 pt-4")}>
          <h2 className="text-sm font-semibold text-text">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "red" | "green" | "yellow" | "violet" }) {
  const color = tone === "red" ? "text-bad" : tone === "green" ? "text-ok" : tone === "yellow" ? "text-warn" : tone === "violet" ? "text-violet" : "text-text";
  return (
    <div className="card-flat px-3.5 py-3">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-faint">{label}</div>
      <div className={cx("mt-1 font-display text-2xl font-bold tabular-nums", color)}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
    </div>
  );
}

export function Bar({ value, max = 1, tone = "brand", className, h = 6 }: { value: number; max?: number; tone?: "brand" | "green" | "red" | "yellow" | "violet"; className?: string; h?: number }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const bg = tone === "brand" ? "brand-bar" : tone === "green" ? "bg-ok" : tone === "red" ? "bg-bad" : tone === "yellow" ? "bg-warn" : "bg-violet";
  return (
    <div className={cx("w-full overflow-hidden rounded-full bg-panel-2", className)} style={{ height: h }}>
      <div className={cx("h-full rounded-full transition-[width] duration-500", bg)} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Three-colour stacked bar: red / yellow / green / untouched */
export function MasteryBar({ red, yellow, green, total }: { red: number; yellow: number; green: number; total: number }) {
  const p = (x: number) => (total ? (x / total) * 100 : 0);
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-panel-2" title={`${green} strong · ${yellow} improving · ${red} needs attention · ${total - red - yellow - green} untouched`}>
      <div className="bg-ok" style={{ width: `${p(green)}%` }} />
      <div className="bg-warn" style={{ width: `${p(yellow)}%` }} />
      <div className="bg-bad" style={{ width: `${p(red)}%` }} />
    </div>
  );
}

export function Ring({ value, size = 84, stroke = 8, label, sub }: { value: number; size?: number; stroke?: number; label?: ReactNode; sub?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  const id = `g${size}${Math.round(v * 1000)}`;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={id} x1="0" x2="1">
            <stop offset="0%" stopColor="var(--crimson)" />
            <stop offset="100%" stopColor="var(--violet)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--panel-2)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={`url(#${id})`} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: "stroke-dashoffset .6s" }} />
      </svg>
      <div className="absolute text-center leading-tight">
        <div className="font-display text-lg font-bold tabular-nums">{label ?? `${Math.round(v * 100)}%`}</div>
        {sub && <div className="text-[10px] text-muted">{sub}</div>}
      </div>
    </div>
  );
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card-flat flex flex-col items-center gap-2 px-6 py-10 text-center">
      <div className="font-semibold">{title}</div>
      {children && <div className="max-w-md text-sm text-muted">{children}</div>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

const SUBJECT_TONE: Record<string, string> = { MATH: "#e11d48", REASONING: "#8b5cf6", ENGLISH: "#60a5fa", GA: "#f5b342", COMPUTER: "#2dd4bf" };
export const SUBJECT_SHORT: Record<string, string> = { MATH: "Maths", REASONING: "Reasoning", ENGLISH: "English", GA: "GA", COMPUTER: "Computer" };

export function SubjectDot({ code, className }: { code: string; className?: string }) {
  return <span className={cx("inline-block h-2 w-2 shrink-0 rounded-full", className)} style={{ background: SUBJECT_TONE[code] ?? "#888" }} />;
}
export const subjectColor = (code: string) => SUBJECT_TONE[code] ?? "#888";

const V_LABEL: Record<string, [string, string]> = {
  MISSING: ["missing", "chip-red"],
  EXTRACTED: ["extracted", "chip-info"],
  VERIFIED_PDF: ["verified vs PDF", "chip-green"],
  EXTERNAL: ["external source", "chip-violet"],
  GENERATED: ["AI-generated", "chip-violet"],
  VERIFIED: ["verified", "chip-green"],
  NEEDS_REVIEW: ["needs review", "chip-yellow"],
  UNRESOLVED: ["unresolved", "chip-red"],
};
export function VChip({ label, status }: { label: string; status: string }) {
  const [t, c] = V_LABEL[status] ?? [status, ""];
  return (
    <span className={cx("chip", c)} title={`${label}: ${t}`}>
      {label}: {t}
    </span>
  );
}

export function ColorChip({ color }: { color?: string | null }) {
  if (!color || color === "none") return <span className="chip">new</span>;
  const map: Record<string, [string, string]> = { red: ["needs attention", "chip-red"], yellow: ["improving", "chip-yellow"], green: ["strong", "chip-green"] };
  const [t, c] = map[color] ?? [color, ""];
  return <span className={cx("chip", c)}>{t}</span>;
}

export function LinkBtn({ href, children, variant = "ghost", size, className }: { href: string; children: ReactNode; variant?: "primary" | "ghost" | "violet"; size?: "sm"; className?: string }) {
  return (
    <Link href={href} prefetch={href.startsWith("/practice/start") ? false : undefined} className={cx("btn", `btn-${variant}`, size === "sm" && "btn-sm", className)}>
      {children}
    </Link>
  );
}

export const pct = (x: number | null | undefined, digits = 0) => (x == null ? "—" : `${(x * 100).toFixed(digits)}%`);
export const fmt = (n: number) => n.toLocaleString("en-IN");

/** "How this works" panel shown at the top of a module: what the features are and how to use them. */
export function HowTo({ title = "How this page works", items }: { title?: string; items: ReactNode[] }) {
  return (
    <details className="card-flat group px-4 py-2.5 text-sm">
      <summary className="cursor-pointer select-none text-xs font-semibold text-violet">ⓘ {title}</summary>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>
    </details>
  );
}

export const hours = (min: number) => `${(Math.round((min / 60) * 10) / 10).toFixed(1)} h`;
