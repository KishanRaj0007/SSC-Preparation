import { cx } from "./ui";

/** The look of an on/off switch, with the state spelled out. Put it inside a role="switch" button. */
export function SwitchFace({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (<>
    <span className={cx("relative h-5 w-9 shrink-0 rounded-full transition-colors", on ? "bg-ok" : "bg-line-2")}><span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all", on ? "left-[18px]" : "left-0.5")} /></span>
    {children} <b className={on ? "text-ok" : "text-muted"}>{on ? "ON" : "OFF"}</b>
  </>);
}
