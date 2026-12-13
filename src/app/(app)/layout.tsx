import { Moon } from "lucide-react";
import { toggleTheme } from "@/app/actions/prefs";
import { Shell } from "@/components/shell";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday } from "@/lib/questions";
import { studyTime } from "@/lib/stats";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [due, cards, theory, time] = await Promise.all([
    db.questionState.count({ where: { userId: user.id, suspended: false, dueAt: { lte: endOfToday() } } }),
    db.flashcard.count({ where: { userId: user.id, dueAt: { lte: endOfToday() } } }),
    db.theoryState.count({ where: { userId: user.id, dueAt: { lte: endOfToday() } } }),
    studyTime(user.id),
  ]);
  return (
    <Shell
      user={{ name: user.name, email: user.email }}
      counts={{ due, cards: cards + theory }}
      streak={time.streak}
      themeToggle={
        <form action={toggleTheme}>
          <button className="btn btn-ghost btn-sm" title="Toggle light/dark theme" aria-label="Toggle theme"><Moon size={14} /></button>
        </form>
      }
    >
      {children}
    </Shell>
  );
}
