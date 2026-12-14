import { Download } from "lucide-react";
import Link from "next/link";
import { Md } from "@/components/markdown";
import { PrintButton } from "@/components/print-button";
import { Card, Empty, HowTo, PageHeader, SUBJECT_SHORT } from "@/components/ui";
import { requireUser, SUBJECTS } from "@/lib/auth";
import { db } from "@/lib/db";
import { SHEET_KINDS, sheetData } from "@/lib/sheet";

export const metadata = { title: "Formula sheet" };

export default async function SheetPage({ searchParams }: { searchParams: Promise<{ subject?: string; chapter?: string; kind?: string | string[]; verified?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const kinds = sp.kind ? (Array.isArray(sp.kind) ? sp.kind : [sp.kind]) : [];
  const [{ groups, count, kinds: used }, chapters] = await Promise.all([
    sheetData({ subject: sp.subject, chapter: sp.chapter, kinds, verified: sp.verified }),
    db.chapter.findMany({ where: sp.subject ? { subject: { code: sp.subject as never } } : {}, orderBy: [{ subject: { order: "asc" } }, { order: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } }),
  ]);
  const qs = new URLSearchParams();
  if (sp.subject) qs.set("subject", sp.subject);
  if (sp.chapter) qs.set("chapter", sp.chapter);
  for (const k of kinds) qs.append("kind", k);
  if (sp.verified) qs.set("verified", sp.verified);
  return (
    <div className="space-y-5">
      <div className="print:hidden space-y-5">
        <PageHeader kicker="Theory Studio" title="Formula & rule sheet" subtitle={`${count} items. Print it, or save as PDF from the print dialog.`}
          actions={<div className="flex gap-2"><PrintButton label="Print / Save PDF" /><a href={`/api/theory/sheet?${qs}`} className="btn btn-ghost"><Download className="h-4 w-4" /> Markdown</a></div>} />
        <HowTo items={["Choose a subject and, optionally, one chapter. Default kinds are formulas, rules, shortcuts and exceptions; tick others to include them.", "Print / Save PDF opens the browser print dialog: pick 'Save as PDF'. Navigation is hidden in print.", "Markdown downloads the same sheet as a .md file you can open in any notes app."]} />
        <Card>
          <form className="flex flex-wrap items-end gap-3 text-sm">
            <label><span className="label">Subject</span><select name="subject" defaultValue={sp.subject ?? ""} className="input"><option value="">All</option>{SUBJECTS.map((k) => <option key={k} value={k}>{SUBJECT_SHORT[k]}</option>)}</select></label>
            <label><span className="label">Chapter</span><select name="chapter" defaultValue={sp.chapter ?? ""} className="input max-w-xs"><option value="">All chapters</option>{chapters.map((c) => <option key={c.id} value={c.id}>{SUBJECT_SHORT[c.subject.code]} · {c.name}</option>)}</select></label>
            <div><span className="label">Kinds</span><div className="flex flex-wrap gap-1.5">{SHEET_KINDS.map((k) => <label key={k} className="chip cursor-pointer"><input type="checkbox" name="kind" value={k} defaultChecked={used.includes(k)} className="mr-1" />{k.toLowerCase()}</label>)}</div></div>
            <label className="flex items-center gap-1.5"><input type="checkbox" name="verified" value="1" defaultChecked={sp.verified === "1"} /> verified only</label>
            <button className="btn btn-primary">Build sheet</button>
            <Link href="/theory" className="text-xs text-violet">← Theory</Link>
          </form>
        </Card>
      </div>
      {count === 0 ? <Empty title="Nothing to print">No theory items match. Add some in the Theory Studio.</Empty> : (
        <div className="printable space-y-6">
          <h1 className="hidden font-display text-2xl font-bold print:block">Formula & rule sheet{sp.subject ? ` · ${SUBJECT_SHORT[sp.subject]}` : ""}</h1>
          {groups.map((g) => (
            <section key={g.title} className="break-inside-avoid-page">
              <h2 className="mb-2 border-b border-line pb-1 font-display text-lg font-semibold">{g.title}</h2>
              <div className="grid gap-3 md:grid-cols-2 print:grid-cols-2">
                {g.items.map((t) => (
                  <div key={t.id} className="break-inside-avoid rounded-lg border border-line p-3 text-sm">
                    <div className="mb-1 flex items-center gap-2 font-semibold">{t.title}<span className="text-[10px] font-normal uppercase text-faint">{t.kind === "CUSTOM" ? t.customKind : t.kind.toLowerCase()}</span>{!t.verified && <span className="text-[10px] font-normal text-warn">unverified</span>}</div>
                    <Md>{t.body}</Md>
                    {t.example && <div className="mt-1 border-t border-line pt-1 text-xs text-muted"><Md>{t.example}</Md></div>}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
