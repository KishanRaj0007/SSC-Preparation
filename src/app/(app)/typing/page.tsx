import { HowTo, PageHeader, pct } from "@/components/ui";
import { TypingTest } from "@/components/typing-test";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { plain } from "@/lib/plain";

export const metadata = { title: "DEST typing test" };

/** DEST practice: the passage is assembled from real English passages already in the question bank (nothing generated). */
export default async function TypingPage({ searchParams }: { searchParams: Promise<{ mock?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const rows = await db.$queryRaw<{ text: string }[]>`
    SELECT q.text FROM "Question" q JOIN "Subject" s ON s.id = q."subjectId"
    WHERE s.code = 'ENGLISH' AND length(q.text) BETWEEN 700 AND 3500 AND q."duplicateOfId" IS NULL AND q.text NOT LIKE '%![%'
    ORDER BY random() LIMIT 6`;
  const passage = rows.map((r) => plain(r.text).replace(/\s+/g, " ").replace(/_{2,}|\(\s*\d+\s*\)/g, "").trim()).join(" ").slice(0, 4200);
  const history = await db.typingResult.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 10 });
  return (
    <div className="space-y-4">
      <PageHeader kicker="Tier-II · Module II of Section III" title="DEST typing test" subtitle="Data Entry Speed Test: 15 minutes on a computer. It is qualifying." />
      <HowTo items={[
        "Commonly reported DEST standard: about 2,000 key depressions in 15 minutes (≈ 8,000 per hour). Confirm in the official notice for your exam.",
        "Pasting is blocked. Backspace works, as it does in the exam.",
        "The passage is joined from real English comprehension passages in your question bank, so it is different each time.",
        "Accuracy is word by word against the passage. Errors are wrong, extra or missing words.",
      ]} />
      {passage.length < 500 ? <div className="card p-4 text-sm text-warn">Not enough English passages in the bank to build a typing passage.</div> : <TypingTest passage={passage} mockId={sp.mock ?? null} />}
      <div className="card p-4">
        <div className="mb-2 text-sm font-medium">Your last attempts</div>
        {history.length === 0 ? <p className="text-sm text-muted">None yet.</p> : (
          <table className="w-full text-sm"><thead className="text-left text-xs text-muted"><tr><th>Date</th><th>Minutes</th><th>Key depressions</th><th>Words</th><th>Errors</th><th>Accuracy</th><th>Pace (per 15 min)</th></tr></thead>
            <tbody>{history.map((h) => <tr key={h.id} className="border-t border-line"><td className="py-1">{h.createdAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</td><td>{Math.round(h.seconds / 60)}</td><td>{h.keystrokes}</td><td>{h.words}</td><td>{h.errors}</td><td>{pct(h.accuracy)}</td>
              <td className={h.keystrokes / Math.max(1, h.seconds) * 900 >= 2000 ? "text-ok" : "text-bad"}>{Math.round(h.keystrokes / Math.max(1, h.seconds) * 900)}</td></tr>)}</tbody></table>
        )}
      </div>
    </div>
  );
}
