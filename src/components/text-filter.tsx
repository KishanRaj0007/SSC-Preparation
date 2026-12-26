import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { setSkipUnverified } from "@/app/actions/prefs";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { usableWhere } from "@/lib/questions";
import { TEXT_UNVERIFIED } from "@/lib/text-status";
import { cx, fmt } from "./ui";

/** The one "Skip unverified text" switch, shown in every tab that serves questions. `n` is the number on this page; without it, the whole bank. */
export async function TextFilter({ n, where = "in practice" }: { n?: number; where?: string }) {
  const skip = settingsOf(await requireUser()).skipUnverified;
  const count = n ?? await db.question.count({ where: { AND: [usableWhere(), TEXT_UNVERIFIED, { duplicateOfId: null }] } });
  return (
    <div className="card-flat flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 text-sm">
      <form action={setSkipUnverified}>
        <input type="hidden" name="on" value={skip ? "0" : "1"} />
        <button role="switch" aria-checked={skip} className="flex items-center gap-2 font-medium">
          <span className={cx("relative h-5 w-9 shrink-0 rounded-full transition-colors", skip ? "bg-ok" : "bg-line-2")}><span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all", skip ? "left-[18px]" : "left-0.5")} /></span>
          Skip unverified text
        </button>
      </form>
      <span className={cx("chip", count > 0 && "chip-yellow")}><ShieldAlert size={12} /> {fmt(count)} unverified {where}{skip && count > 0 ? " · skipped" : ""}</span>
      <span className="text-xs text-muted">{skip ? "On in every tab: these questions are not served or counted as due." : "Applies to every tab."}</span>
      <Link href="/review?tab=chapters" className="ml-auto text-xs text-violet hover:underline">Chapter-wise count →</Link>
    </div>
  );
}
