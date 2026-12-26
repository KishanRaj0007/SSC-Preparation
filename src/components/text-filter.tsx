import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { setSkipUnverified } from "@/app/actions/prefs";
import { requireUser, settingsOf } from "@/lib/auth";
import { db } from "@/lib/db";
import { usableWhere } from "@/lib/questions";
import { TEXT_UNVERIFIED } from "@/lib/text-status";
import { SwitchFace } from "./switch";
import { cx, fmt } from "./ui";

/** The one "Hide unverified questions" switch, shown in every tab that serves questions. `n` is the number on this page; without it, the whole bank. */
export async function TextFilter({ n, where = "in practice" }: { n?: number; where?: string }) {
  const skip = settingsOf(await requireUser()).skipUnverified;
  const count = n ?? await db.question.count({ where: { AND: [usableWhere(), TEXT_UNVERIFIED, { duplicateOfId: null }] } });
  return (
    <div className="card-flat flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 text-sm">
      <form action={setSkipUnverified}>
        <input type="hidden" name="on" value={skip ? "0" : "1"} />
        <button role="switch" aria-checked={skip} className={cx("btn btn-sm", skip && "!border-ok/60")}>
          <SwitchFace on={skip}>Hide unverified questions</SwitchFace>
        </button>
      </form>
      <span className={cx("chip", count > 0 && "chip-yellow")}><ShieldAlert size={12} /> {fmt(count)} unverified {where}{skip && count > 0 ? " · hidden" : ""}</span>
      <span className="text-xs text-muted">{skip ? "They will not appear when you practise, in any tab." : "Turn on to practise without them, in every tab."}</span>
      <Link href="/review?tab=chapters" className="ml-auto text-xs text-violet hover:underline">Chapter-wise count →</Link>
    </div>
  );
}
