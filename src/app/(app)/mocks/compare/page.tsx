import Link from "next/link";
import { Card, PageHeader, pct } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { KIND_LABEL, MockResult } from "@/lib/mock";

export const metadata = { title: "Compare mocks" };

export default async function Compare({ searchParams }: { searchParams: Promise<{ ids?: string | string[] }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const ids = ([] as string[]).concat(sp.ids ?? []).slice(0, 6);
  const [all, picked] = await Promise.all([
    db.mockAttempt.findMany({ where: { userId: user.id, submittedAt: { not: null } }, orderBy: { startedAt: "desc" }, take: 60, select: { id: true, title: true, kind: true, score: true, maxScore: true, startedAt: true } }),
    db.mockAttempt.findMany({ where: { userId: user.id, id: { in: ids }, submittedAt: { not: null } }, orderBy: { startedAt: "asc" } }),
  ]);
  const res = picked.map((m) => ({ m, r: m.result as unknown as MockResult }));
  const secNames = [...new Set(res.flatMap(({ r }) => r.sections.map((s) => s.name)))];
  const acc = (r: MockResult) => { const c = r.sections.reduce((a, s) => a + s.correct, 0), w = r.sections.reduce((a, s) => a + s.wrong, 0); return c + w ? c / (c + w) : null; };
  const rows: [string, (x: (typeof res)[number]) => React.ReactNode][] = [
    ["Raw score", ({ m }) => `${m.score} / ${m.maxScore}`],
    ["Score %", ({ m }) => pct((m.score ?? 0) / Math.max(1, m.maxScore ?? 1))],
    ["Accuracy", ({ r }) => pct(acc(r))],
    ["Lost to negative", ({ r }) => <span className="text-bad">−{r.negativeLoss}</span>],
    ["Ego traps", ({ r }) => r.egoCount ?? "—"],
    ["Skipped", ({ r }) => r.sections.reduce((a, s) => a + s.unattempted, 0)],
    ["Time used", ({ r }) => `${Math.round(r.sections.reduce((a, s) => a + s.timeSec, 0) / 60)} min`],
    ...secNames.map((n) => [n, ({ r }: (typeof res)[number]) => { const s = r.sections.find((x) => x.name === n); return s ? `${s.score}/${s.max} · ${pct(s.accuracy)}` : "—"; }] as [string, (x: (typeof res)[number]) => React.ReactNode]),
  ];
  return (
    <div className="space-y-5">
      <PageHeader kicker="Mocks" title="Compare mocks side by side" subtitle="Tick two or more submitted mocks." />
      <Card title="Choose mocks">
        <form className="space-y-2">
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {all.map((m) => <label key={m.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="ids" value={m.id} defaultChecked={ids.includes(m.id)} /> <span className="truncate">{m.title}</span> <span className="text-xs text-muted">{m.score}/{m.maxScore} · {KIND_LABEL[m.kind] ?? m.kind}</span></label>)}
          </div>
          <button className="btn btn-primary btn-sm">Compare</button>
        </form>
      </Card>
      {res.length >= 2 ? (
        <Card title="Comparison">
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead className="text-left text-xs text-muted"><tr><th className="py-1">Metric</th>{res.map(({ m }) => <th key={m.id}><Link href={`/mocks/${m.id}/result`} className="hover:text-violet">{m.title}</Link><div className="font-normal">{m.startedAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</div></th>)}</tr></thead>
            <tbody>{rows.map(([label, f]) => <tr key={label} className="border-t border-line"><td className="py-1.5 text-muted">{label}</td>{res.map((x) => <td key={x.m.id}>{f(x)}</td>)}</tr>)}</tbody>
          </table></div>
        </Card>
      ) : <p className="text-sm text-muted">Pick at least two mocks.</p>}
    </div>
  );
}
