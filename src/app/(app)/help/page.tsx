import Link from "next/link";
import { Card, PageHeader } from "@/components/ui";
import { requireUser, settingsOf } from "@/lib/auth";

export const metadata = { title: "Help: all features" };

type F = [string, string, string?]; // feature, how, link

const MODULES: { title: string; href: string; features: F[] }[] = [
  { title: "Command Centre", href: "/", features: [
    ["Revise now · Goal Tracker · Practice · Mock · Resume", "Quick buttons. Resume reopens your last unfinished practice session or a running mock."],
    ["Where you're losing marks", "Only real leaks: negative marks, weak patterns, slow chapters, the most common mistake type."],
    ["Not started / gone cold", "Big chapters you have not begun, and ones untouched for 14+ days."],
    ["Recent mistakes", "Open Error Notebook entries with Re-attempt, Review and Tag reason buttons."],
    ["Attempted today (except GS)", "New 2018 to 2026 problems you did today in Maths, Reasoning and English, with GS and problems done again beside it. Turns green when you reach Needed / day."],
    ["Needed / day (except GS)", "Problems left from 2018 to 2026, except GS ÷ days left before the revision time. Worked out again every day; the GS number is beside it."],
    ["ASO readiness*", "An estimate from your accuracy, speed, coverage, mocks and consistency. Open it (Profile) to see each part.", "/profile#readiness"],
    ["Integrity tiles", "Missing solution / Needs review / Unresolved open the matching verification queue. Unresolved and keyless questions are never served."],
  ]},
  { title: "Revision", href: "/revision", features: [
    ["Due today vs overdue", "Shown separately, per subject and severity (red / yellow)."],
    ["Launcher", "Pick scope (due, today only, overdue only, pull ahead), severity (all, red, red + yellow), subjects, topics (several at once; none = all mixed) and an exact count or all."],
    ["Smooth backlog", "Spreads overdue reviews over 5–7 days, red first, within your daily cap."],
    ["Pull ahead", "Brings reviews from the next 14 days forward when you have spare time."],
    ["Retire / mastered", "From the practice screen: Retire takes a question out of revision for good (undo any time)."],
    ["Daily sweep", "Theory recall → flashcards → due PYQs, one after another.", "/revision/sweep"],
    ["Speed drill", "Questions you got right but slowly (or by the long method), with a live count."],
  ]},
  { title: "Practice & Question Bank", href: "/practice", features: [
    ["One filter for both", "Subjects, chapters, patterns, years (range or several), tier, status, bookmark reason, mistake type, verification. A live count shows how many answerable questions match."],
    ["Start practice", "Launches a set straight from the filter: order (sequential, newest, random, slowest, most-missed), any number of questions you type (empty = all) with a Next batch button that never repeats a question."],
    ["Show questions (the bank)", "Lists every matching question with code, chapter, source, tier, verification and your colour; click one to open, correct or verify it.", "/practice#questions"],
    ["More from this filter", "Timed custom mock, add all matches to a collection, or push them into today's revision."],
    ["Hard cap & silent timer", "Hard cap auto-submits at the target time; silent timer hides the clock (time is still recorded)."],
    ["Hide unverified questions", "One switch, shown in every tab that serves questions and on the practice screen itself (there it also works on the set you are solving). On: questions whose text or options still need checking are left out of practice, revision, papers, mocks and error drills. Verification → Unverified by chapter shows how many each chapter has.", "/review?tab=chapters"],
    ["After a miss", "Test me on 2 similar PYQs (same pattern, else same chapter), Error Notebook panel with fix and trap notes."],
    ["Flags", "Retire and Add to Up-solve are the coloured buttons beside every question, before and after answering (press again to undo). Below the solution: Bookmark with a reason, Solved via long method, Make flashcard."],
    ["Sessions", "Resume or delete a session, or clear finished ones; attempts and progress are kept."],
  ]},
  { title: "Goal Tracker", href: "/goal", features: [
    ["What counts", "CGL problems from 2018 to 2026 in Maths, Reasoning, English and GS. Older ones are in Bonus Problems and never change these numbers."],
    ["My winning method", "Five steps for every day. Revision ticks itself when today's due questions are finished (up to your daily cap), and new problems when you reach Needed / day (except GS). You tick notes, notes revision and GS yourself. It starts fresh every day at the hour your study day starts (Settings)."],
    ["Chapters", "Open a subject: chapters asked most in CGL since 2022 come first. Each has a battery, problems done and left, accuracy, average time and a Start button. The first unfinished one says Do this now."],
    ["Start", "Opens the chapter's own page. Choose the number of questions, unsolved or solved, patterns, years and order; tier, your marks, a keyword and the timer are under More filters. A live count shows how many match, and the test begins only when you press Start there."],
    ["Completed", "When no problem is left, the chapter turns green, is struck through and stays in its place."],
    ["Patterns", "Under each chapter. Open one for its approach, shortcuts, traps and practice filters: new, bonus, solved ones to re-attempt, wrong last time, red or open mistakes."],
    ["Ideal pace", "A weekly and monthly target for each subject, and the chapters to finish by each month end. It follows what you really solve."],
  ]},
  { title: "Bonus Problems", href: "/bonus", features: [
    ["What is here", "Problems from before 2018: 2016 and 2017 for every subject, and for GS also older ones and those without a year."],
    ["Practise or browse", "The Practice filters and any number of questions, newest exams first."],
  ]},
  { title: "Up-solve Problems", href: "/upsolve", features: [
    ["Your own list", "Every problem you marked with Add to Up-solve on the practice screen. Marking or removing one never changes its revision date."],
    ["Least revised first", "A set starts with the problems you have solved again the fewest times; among equals, the one you have not seen for longest."],
    ["Filters and counts", "All the Practice filters, any number of questions, and Revised at most. Shows how many problems you have and how often each was revised (every solve after the first, in any tab)."],
  ]},
  { title: "CGL Papers", href: "/papers", features: [
    ["Per shift", "Status, your practice score per section, hide completed, Untimed practice or Timed simulation (recorded in Mock History)."],
  ]},
  { title: "Pattern Coverage", href: "/coverage", features: [
    ["Five subjects", "Every PYQ of Maths, Reasoning, English, GA and Computer sits in one detailed sub-pattern. Each row shows unique Tier-I, Tier-II and total PYQs, the latest year, how many you have attempted and your accuracy."],
    ["Gap / Thin / Good", "On Tier-II: under 5 is a gap, 5–9 thin, 10+ good. On Tier-I or all exams: under 10, 10–29, 30+. Reasoning and GA are judged on all exams, the rest on Tier-II; “Judge on” changes it."],
    ["Filters", "Search, chapter, status, your progress, exam-year range and sorting work together."],
    ["Practise", "Starts that sub-pattern's not-yet-attempted questions, newest first, within the chosen tier and years."],
  ]},
  { title: "Theory Studio", href: "/theory", features: [
    ["Formula sheet", "Per subject or chapter: print / Save as PDF, or download Markdown.", "/theory/sheet"],
    ["Custom kind, Computer, chapter, photo", "Add your own items with your own label, link them to a chapter, attach a photo of your notes (choose or paste)."],
    ["Recall drill", "Grade yourself; items are rescheduled on the revision ladder.", "/theory/review"],
  ]},
  { title: "Flashcards", href: "/flashcards", features: [
    ["Image occlusion", "Add or paste a picture and drag masks over what to hide."],
    ["Subject / topic filters", "Tag cards with subject and chapter; filter and search."],
    ["Rapid-fire test", "Any cards matching your filters, due or not, shuffled, with a count you choose."],
  ]},
  { title: "Mock Tests & DEST", href: "/mocks", features: [
    ["Full Tier-I / Tier-II mocks", "Unlimited, numbered, with no repeats across full mocks while unused questions remain. 2026 sectional lock: Tier-I 15 min per section; Tier-II module times editable in the template."],
    ["Computer section and DEST", "Computer module (20 Q, +3/−1, qualifying) and a 15-minute typing test after a Tier-II mock.", "/typing"],
    ["Templates, speed presets, custom mocks", "Edit section counts and timings, build mocks from your mistakes or any filter."],
    ["Analysis, two-pass re-attempt, compare", "Section analysis, ego traps, negative marks; re-attempt wrong ones without the timer; compare any two mocks.", "/mocks/compare"],
  ]},
  { title: "Error Notebook", href: "/errors", features: [
    ["Automatic capture", "Every wrong answer, guess, or ego trap is captured with a severity (red / yellow)."],
    ["Proof-based resolution", "An entry resolves after 2 clean answers in a row (3 if red); a later miss reopens it as red."],
    ["Pattern clusters", "Mistakes grouped by pattern, worst first."],
    ["Bulk actions", "Drill, mini-mock, push to revision, CSV, print; fix and trap notes; convert to flashcard; post-mock triage; pre-exam sweep."],
  ]},
  { title: "Analytics", href: "/analytics", features: [
    ["Subject table", "Accuracy, time on right vs wrong answers, ego-trap time, net marks per question under Tier-I (+2/−0.5) and Tier-II (+3/−1), and the gap to your target."],
    ["Red / orange / green topics and chapter table", "Verified, usable, attempted and mastered PYQs per chapter with data-quality flags.", "/analytics?tab=chapters"],
    ["Speed vs accuracy quadrant", "One dot per chapter."],
    ["14 days vs previous 14", "And an exportable CSV summary."],
    ["Mock analytics", "By type and section (Computer included), negative marks lost, DEST pace.", "/analytics?tab=mocks"],
  ]},
  { title: "Planner", href: "/planner", features: [
    ["Add today's mission", "Creates today's tasks in priority order, with counters that fill in as you practise."],
    ["Auto-tracking tasks", "Tasks count themselves from your activity (e.g. 12/15 Maths PYQs, or 48/200 for a chapter)."],
    ["Routines + Auto-fill week", "Recurring tasks on chosen weekdays; one click creates the next 7 days."],
    ["Day types", "Revision-only, mock-only or rest days: change the mission and keep your streak."],
    ["Planned vs actual, pacing, revision load", "Hours per subject (decimals), run-rate status, 14-day revision forecast against your cap. Delete wrong log entries."],
  ]},
  { title: "Notes", href: "/notes", features: [
    ["Subject + topic required, tags", "Add or remove tags per note, delete a tag everywhere."],
    ["Images", "Paste a screenshot into the note text or use Insert image."],
    ["Active recall, booklet", "Recall notes from their titles; print a booklet or download Markdown."],
    ["Search, merge, move, archive, delete", "Tick notes and apply."],
    ["Bookmarks by reason, collections", "Practise each bookmark reason; practise, rename or delete collections.", "/notes?tab=bookmarks"],
  ]},
  { title: "Settings, backup & profile", href: "/settings", features: [
    ["Study", "Subject quotas, Tier-I and Tier-II target seconds, new-day hour, streak minutes, silent timer, ladder, target score."],
    ["Google Drive daily backup", "Connect once, switch on, and the 21:00 task uploads your backup (the database dump for the owner) straight to Drive. Only the newest is kept there and nothing is saved on this PC. The status line shows the last backup.", "/settings?tab=backup"],
    ["Restore with dry run", "See what would change, pick sections, and protect verified records."],
    ["Exports", "CSV, Anki (TSV/CSV), printable sheets.", "/settings?tab=export"],
    ["Profile", "Your CGL rating and title, rating graph, subject ratings, year heatmap, streaks, readiness breakdown.", "/profile"],
    ["CGL rating", "A Codeforces-style number from your own answers and mocks. Its colour is the colour of the site; switch that off, or preview other ranks, on the Profile page.", "/profile#rating-method"],
  ]},
];

export default async function HelpPage() {
  const user = await requireUser();
  const s = settingsOf(user);
  return (
    <div className="space-y-5">
      <PageHeader kicker="Help" title="Every feature, and how to use it" subtitle="Each page also has a “How to use this page” panel at the top." />
      <Card title="How the revision ladder works">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Rungs: <b>{s.intervals.join(" → ")}</b> days (Settings → Study).</li>
          <li><b>Wrong, skipped or guessed</b> → back to rung 1: due tomorrow. A lucky guess is not counted as known.</li>
          <li><b>Correct but slow</b> (over 1.5× target), unsure, or with a hint → the <b>same rung</b> again.</li>
          <li><b>Correct, in time and confident</b> → <b>one rung up</b>.</li>
          <li>After the top rung it <b>loops every {s.intervals[s.intervals.length - 1]} days</b> for as long as you keep it.</li>
          <li>Gaps of 7+ days are nudged by up to ±10% onto lighter days so one day doesn&apos;t pile up past your cap.</li>
          <li><b>Mastered</b> = 3 clean answers in a row, at one of the top two rungs, colour green.</li>
        </ul>
      </Card>
      <Card title="How the Planner builds today&apos;s mission">
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          <li>Due revisions (red first, then oldest), up to your daily cap.</li>
          <li>Red mistakes in the Error Notebook (when 5+ are open).</li>
          <li>Speed drill (when 10+ questions were right but slow).</li>
          <li>Up to 3 weak patterns (under 60% with 5+ attempts): read the approach, then 10 questions.</li>
          <li>Due flashcards and theory recall.</li>
          <li>Up to 2 frequent patterns you started but have not mastered.</li>
          <li>New PYQs per subject from your quotas, starting with the chapter that has the most unattempted questions (untouched chapters first).</li>
          <li>A timed mock if you have not taken one in 7 days.</li>
        </ol>
        <p className="mt-2 text-xs text-muted">Revision-only days drop items 6–8, rest days keep only revisions and recall, mock days put the mock first. Unresolved or keyless questions are never served.</p>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        {MODULES.map((m) => (
          <Card key={m.title} title={<Link href={m.href} className="hover:text-violet">{m.title} →</Link>}>
            <ul className="space-y-1.5 text-sm">
              {m.features.map(([f, how, href]) => (
                <li key={f}><b>{href ? <Link href={href} className="hover:text-violet">{f}</Link> : f}</b>: <span className="text-muted">{how}</span></li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
