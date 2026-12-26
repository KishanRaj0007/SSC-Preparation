import { requireUser, settingsOf } from "@/lib/auth";
import { countFor, MAX_SET } from "@/lib/set-size";
import { ListOrdered } from "lucide-react";

/** A box for any number of questions. `tab` is where the number is remembered once a set is started. */
export async function CountInput({ tab, def = null, value, className = "input !w-24 !py-1.5 text-sm", label = "How many questions" }: { tab: string; def?: number | null; value?: string; className?: string; label?: string }) {
  const saved = countFor(settingsOf(await requireUser()), tab, def);
  return (<>
    <input type="hidden" name="tab" value={tab} />
    <input type="number" name="limit" min={1} max={MAX_SET} step={1} inputMode="numeric" placeholder="All" defaultValue={value ?? saved ?? ""} className={className} aria-label={label} title={`Type any number from 1 to ${MAX_SET}. Empty = all.`} />
  </>);
}

/** One number box for a tab with many start buttons: every <StartButton> on the page submits this form. */
export function SetSizeBar({ tab, what }: { tab: string; what: string }) {
  return (
    <form id="set-size" action="/practice/start" className="card-flat flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 text-sm">
      {/* Enter in the box must not start the first set on the page: a disabled default button stops that */}
      <button disabled hidden aria-hidden="true" />
      <label className="flex items-center gap-2 font-medium"><ListOrdered size={16} className="text-violet" /> Questions per set <CountInput tab={tab} /></label>
      <span className="text-xs text-muted">Type any number, then press {what}. Empty = all.</span>
    </form>
  );
}

/** Starts a set with the number typed in this page's SetSizeBar. `go` is the /practice/start query without a limit. */
export function StartButton({ go, className, title, disabled, children }: { go: string; className?: string; title?: string; disabled?: boolean; children: React.ReactNode }) {
  return <button form="set-size" name="go" value={go} className={className} title={title} disabled={disabled}>{children}</button>;
}
