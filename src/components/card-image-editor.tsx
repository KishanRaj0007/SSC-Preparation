"use client";
import { Eraser, ImagePlus, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { fileUrl } from "@/lib/constants";
import { uploadImage } from "./image-input";
import type { Box } from "./recall-deck";

/**
 * Flashcard picture + image-occlusion masks. Upload or paste an image, then drag rectangles over the parts
 * to hide (labels on a diagram, a formula, a map). On review the masks cover them until you reveal.
 */
export function CardImageEditor() {
  const [key, setKey] = useState("");
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [draft, setDraft] = useState<Box | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const area = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  const take = async (f?: File | null) => {
    if (!f) return;
    setBusy(true); setErr("");
    try { setKey((await uploadImage(f)).key); setBoxes([]); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if ((e.target as HTMLElement)?.closest("textarea,input")) return;
      const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith("image/"));
      if (f) { e.preventDefault(); take(f); }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);
  const pt = (e: React.PointerEvent) => {
    const r = area.current!.getBoundingClientRect();
    return { x: Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)), y: Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)) };
  };
  const box = (a: { x: number; y: number }, b: { x: number; y: number }): Box => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) });
  const r1 = (b: Box) => ({ x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, w: Math.round(b.w * 10) / 10, h: Math.round(b.h * 10) / 10 });

  return (
    <div className="space-y-2 rounded-lg border border-dashed border-line-2 p-2">
      <input type="hidden" name="imageKey" value={key} />
      <input type="hidden" name="occlusions" value={JSON.stringify(boxes)} />
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <label className="btn btn-sm cursor-pointer"><ImagePlus className="h-3.5 w-3.5" /> {key ? "Replace image" : "Add image"}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => take(e.target.files?.[0])} /></label>
        <span className="text-faint">or paste (Ctrl+V)</span>
        {busy && <span className="text-muted">Uploading…</span>}
        {err && <span className="text-bad">{err}</span>}
        {key && <>
          <button type="button" className="btn btn-sm" disabled={!boxes.length} onClick={() => setBoxes((b) => b.slice(0, -1))}><Undo2 className="h-3.5 w-3.5" /> Undo mask</button>
          <button type="button" className="btn btn-sm" onClick={() => { setKey(""); setBoxes([]); }}><Eraser className="h-3.5 w-3.5" /> Remove</button>
        </>}
      </div>
      {key && <>
        <p className="text-xs text-muted">Drag on the picture to hide a part (image occlusion). {boxes.length} mask{boxes.length === 1 ? "" : "s"}.</p>
        <div ref={area} className="relative inline-block max-w-full cursor-crosshair touch-none select-none"
          onPointerDown={(e) => { start.current = pt(e); (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (start.current) setDraft(box(start.current, pt(e))); }}
          onPointerUp={(e) => { if (start.current) { const b = box(start.current, pt(e)); if (b.w > 1 && b.h > 1) setBoxes((x) => [...x, r1(b)]); } start.current = null; setDraft(null); }}>
          <img src={fileUrl(key)} alt="" draggable={false} className="block max-h-80 max-w-full rounded border border-line" />
          {[...boxes, ...(draft ? [draft] : [])].map((b, k) => (
            <div key={k} className="pointer-events-none absolute rounded-sm border-2 border-violet bg-violet/60" style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }} />
          ))}
        </div>
      </>}
    </div>
  );
}
