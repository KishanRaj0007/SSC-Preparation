"use client";
import {
  BarChart3, BookOpen, Goal, Brain, CalendarDays, Flame, Gauge, GraduationCap, LayoutDashboard, Library, ListChecks,
  Gift, Menu, NotebookPen, Repeat, Search, Settings, ShieldCheck, Sparkles, Target, Timer, TriangleAlert, X, ScrollText, Keyboard, CircleHelp, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { RankColor } from "@/lib/rating";
import { Avatar, Handle } from "./rank";
import { cx } from "./ui";

type ShellUser = { handle: string; email: string; rating: number; title: string; color: RankColor };

const NAV = [
  { group: "Today", items: [
    { href: "/", label: "Command Centre", icon: LayoutDashboard },
    { href: "/goal", label: "Goal Tracker", icon: Goal },
    { href: "/revision", label: "Revision", icon: Repeat, badge: "due" as const },
    { href: "/upsolve", label: "Up-solve Problems", icon: ListChecks },
    { href: "/planner", label: "Planner", icon: CalendarDays },
  ]},
  { group: "Learn", items: [
    { href: "/papers", label: "CGL Papers", icon: ScrollText },
    { href: "/practice", label: "Practice & Question Bank", icon: Target },
    { href: "/bonus", label: "Bonus Problems", icon: Gift },
    { href: "/coverage", label: "Pattern Coverage", icon: Gauge },
    { href: "/theory", label: "Theory Studio", icon: BookOpen },
    { href: "/flashcards", label: "Flashcards", icon: Brain, badge: "cards" as const },
  ]},
  { group: "Improve", items: [
    { href: "/mocks", label: "Mock Tests", icon: Timer },
    { href: "/typing", label: "DEST Typing", icon: Keyboard },
    { href: "/errors", label: "Error Notebook", icon: TriangleAlert },
    { href: "/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/notes", label: "Notes", icon: NotebookPen },
  ]},
  { group: "Data", items: [
    { href: "/library", label: "PDF Library", icon: Library },
    { href: "/review", label: "Verification", icon: ShieldCheck },
    { href: "/settings", label: "Settings & Backup", icon: Settings },
    { href: "/profile", label: "Profile", icon: UserRound },
    { href: "/help", label: "Help: all features", icon: CircleHelp },
  ]},
];

export function Shell({
  children, user, counts, streak, themeToggle,
}: {
  children: React.ReactNode;
  user: ShellUser;
  counts: { due: number; cards: number };
  streak: number;
  themeToggle: React.ReactNode;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/practice" && path.startsWith("/questions")) || (href === "/goal" && path.startsWith("/patterns")));

  const nav = (
    <nav className="flex flex-col gap-4 px-3 pb-4">
      {NAV.map((g) => (
        <div key={g.group}>
          <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-faint">{g.group}</div>
          {g.items.map((it) => {
            const Icon = it.icon;
            const n = it.badge === "due" ? counts.due : it.badge === "cards" ? counts.cards : 0;
            return (
              <Link key={it.href} href={it.href} onClick={() => setOpen(false)}
                className={cx("group relative flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13.5px] font-medium transition-colors",
                  active(it.href) ? "bg-panel-2 text-text" : "text-muted hover:bg-panel-2/60 hover:text-text")}>
                {active(it.href) && <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full brand-bar" />}
                <Icon size={16} className={active(it.href) ? "text-violet" : ""} />
                <span className="flex-1">{it.label}</span>
                {n > 0 && <span className="rounded-full bg-crimson px-1.5 text-[10.5px] font-bold leading-[18px] text-white">{n > 999 ? "999+" : n}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="ambient min-h-screen">
      {/* sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[232px] flex-col border-r hairline bg-bg-2/80 backdrop-blur lg:flex">
        <Brand />
        <div className="scroll-thin flex-1 overflow-y-auto">{nav}</div>
        <UserBox user={user} themeToggle={themeToggle} />
      </aside>
      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[260px] flex-col border-r hairline bg-bg-2">
            <div className="flex items-center justify-between pr-3"><Brand /><button onClick={() => setOpen(false)} className="btn btn-ghost btn-sm" aria-label="Close menu"><X size={16} /></button></div>
            <div className="scroll-thin flex-1 overflow-y-auto">{nav}</div>
            <UserBox user={user} themeToggle={themeToggle} />
          </aside>
        </div>
      )}
      <div className="lg:pl-[232px]">
        <header className="sticky top-0 z-20 border-b hairline bg-bg/80 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-3 px-4 md:px-6">
            <button className="btn btn-ghost btn-sm lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={16} /></button>
            <form action="/search" className="relative max-w-md flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
              <input name="q" placeholder="Search questions, patterns, formulas, facts…" className="input h-9 !pl-9 text-sm" />
            </form>
            <div className="ml-auto flex items-center gap-2">
              <span className="chip chip-violet max-sm:!hidden" title="Days in a row with ≥5 minutes of study"><Flame size={12} /> {streak}-day streak</span>
              <Link href="/practice/start?mode=revision" prefetch={false} className="btn btn-primary btn-sm max-sm:!hidden"><Sparkles size={14} /> Revise {counts.due > 0 ? counts.due : ""}</Link>
              <Link href="/profile" title={`${user.handle} · ${user.title}, rating ${user.rating}. Open your profile`} aria-label={`Profile: ${user.handle}, ${user.title}, rating ${user.rating}`} className="flex items-center gap-2 rounded-full border hairline p-0.5 hover:bg-panel-2 md:pr-3">
                <Avatar name={user.handle} color={user.color} size={32} />
                <span className="hidden leading-tight md:block">
                  <Handle name={user.handle} color={user.color} legendary={user.rating >= 3000} className="block text-[13px]" />
                  <span className="block text-[10.5px] text-muted">{user.title} · <b className="tabular-nums text-text">{user.rating}</b></span>
                </span>
              </Link>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1400px] px-4 pb-24 pt-5 md:px-6">{children}</main>
      </div>
      {/* mobile bottom bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t hairline bg-bg-2/95 backdrop-blur lg:hidden">
        {[
          { href: "/", icon: LayoutDashboard, l: "Home" },
          { href: "/revision", icon: Repeat, l: "Revise" },
          { href: "/practice", icon: Target, l: "Practice" },
          { href: "/mocks", icon: Timer, l: "Mocks" },
          { href: "/analytics", icon: GraduationCap, l: "Progress" },
        ].map((t) => (
          <Link key={t.href} href={t.href} className={cx("flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-medium", active(t.href) ? "text-violet" : "text-muted")}>
            <t.icon size={18} />{t.l}
          </Link>
        ))}
      </nav>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2.5 px-5 py-4">
      <span className="grid h-8 w-8 place-items-center rounded-lg brand-bar font-display text-sm font-black text-white">C</span>
      <span className="leading-tight">
        <span className="block font-display text-[15px] font-bold">CGL Prep OS</span>
        <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-faint">2027 · ASO</span>
      </span>
    </Link>
  );
}

function UserBox({ user, themeToggle }: { user: ShellUser; themeToggle: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 border-t hairline px-4 py-3">
      <Avatar name={user.handle} color={user.color} size={32} />
      <div className="min-w-0 flex-1">
        <Handle name={user.handle} color={user.color} legendary={user.rating >= 3000} className="block truncate text-[13px]" />
        <div className="truncate text-[11px] text-faint">{user.email}</div>
      </div>
      {themeToggle}
    </div>
  );
}
