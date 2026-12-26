import { PrintButton } from "@/components/print-button";
import { requireUser, settingsOf } from "@/lib/auth";
import { ERROR_LABEL } from "@/lib/constants";
import { db } from "@/lib/db";
import { errorWhere, ESP } from "@/lib/error-query";
import { plain } from "@/lib/plain";

export const metadata = { title: "Error notebook (print)" };

/** Printable notebook: use the browser's Print → Save as PDF. */
export default async function PrintErrors({ searchParams }: { searchParams: Promise<ESP> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const rows = await db.errorEntry.findMany({ where: errorWhere(user.id, sp, settingsOf(user).skipUnverified), orderBy: [{ severity: "asc" }, { wrongCount: "desc" }], take: 500, include: { question: { select: { code: true, text: true, options: true, correctKey: true, subject: { select: { name: true } }, chapter: { select: { name: true } } } } } });
  return (
    <div className="printable mx-auto max-w-3xl space-y-3 text-sm">
      <div className="flex items-center justify-between print:hidden"><h1 className="font-display text-xl">Error notebook: {rows.length} entries</h1><PrintButton /></div>
      {rows.map((e, i) => {
        const opts = e.question.options as { key: string; text: string }[];
        return (
          <div key={e.id} className="break-inside-avoid border-b border-line pb-2">
            <div className="text-xs text-muted">{i + 1}. {e.question.subject.name} · {e.question.chapter?.name} · {e.severity} · {ERROR_LABEL[e.category]} · missed {e.wrongCount}×</div>
            <p>{plain(e.question.text)}</p>
            <p className="text-xs">Answer: ({e.question.correctKey}) {plain(opts.find((o) => o.key === e.question.correctKey)?.text)}{e.lastWrongKey ? ` · I chose (${e.lastWrongKey})` : ""}</p>
            {e.remember && <p className="text-xs"><b>Fix:</b> {e.remember}</p>}
            {e.trap && <p className="text-xs"><b>Trap:</b> {e.trap}</p>}
          </div>
        );
      })}
    </div>
  );
}
