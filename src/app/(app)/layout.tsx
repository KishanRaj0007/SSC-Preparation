import { Moon } from "lucide-react";
import { toggleTheme } from "@/app/actions/prefs";
import { Shell } from "@/components/shell";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { endOfToday } from "@/lib/questions";
import { rankOf } from "@/lib/rating";
import { userRating } from "@/lib/rating-data";
import { studyTime } from "@/lib/stats";
import { textOk } from "@/lib/text-status";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const s = settingsOf(user);
  const [due, cards, theory, time, rating] = await Promise.all([
    db.questionState.count({ where: { userId: user.id, suspended: false, dueAt: { lte: endOfToday() }, question: textOk(settingsOf(user).skipUnverified) } }),
    db.flashcard.count({ where: { userId: user.id, dueAt: { lte: endOfToday() } } }),
    db.theoryState.count({ where: { userId: user.id, dueAt: { lte: endOfToday() } } }),
    studyTime(user.id),
    userRating(user.id),
  ]);
  const rank = rankOf(rating.rating);
  return (
    <div data-app-root data-rank={s.rankTheme ? rank.color : undefined}>
    <Shell
      user={{ handle: s.handle || user.name || "Aspirant", email: user.email, rating: rating.rating, title: rank.title, color: rank.color }}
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
    </div>
  );
}
