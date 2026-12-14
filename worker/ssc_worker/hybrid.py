"""Hybrid per-page extraction (EXPERIMENTAL: written but not yet tested on a real book).

For each page it picks the cheapest method that should work:
  1. PDF text layer (PyMuPDF) when the page has real, readable text;
  2. Tesseract OCR when it is a scanned / photographed page;
  3. math OCR (pix2tex, optional and free, `pip install pix2tex`) for OCR lines that look like formulas
     or that Tesseract read badly, written back as $...$ LaTeX;
  4. figure crops: embedded images and vector diagrams on text-layer pages are cut out and stored as PNGs,
     and a [[figure:<key>]] marker is added to the page text so the reviewer can attach them.
Pages that used math OCR or produced figures are marked NEEDS_REVIEW: a human checks them before questions
are trusted. Choose it per document in the PDF Library ("Hybrid (experimental)").
"""
from __future__ import annotations

import re

MATH_CHARS = set("=+−-×÷/^√∫∑πθ°%<>≤≥≠²³¹⁰½¼¾∠△□∴∵")
GARBAGE = re.compile(r"\(cid:\d+\)|�")


def math_density(text: str) -> float:
    """Share of non-space characters that are math symbols or digits next to operators."""
    s = "".join(text.split())
    if not s:
        return 0.0
    hits = sum(1 for ch in s if ch in MATH_CHARS)
    return hits / len(s)


def text_layer_ok(text: str, min_chars: int = 80) -> bool:
    """A usable text layer: enough characters, mostly printable, not font-garbage like (cid:12)."""
    t = text.strip()
    if len(t) < min_chars:
        return False
    bad = len(GARBAGE.findall(t))
    printable = sum(1 for ch in t if ch.isprintable() or ch in "\n\t")
    return bad < 3 and printable / len(t) > 0.97


def route_page(text_layer: str, image_cover: float) -> str:
    """Decide the method for a page.
    text_layer: what PyMuPDF's get_text() returned; image_cover: share of the page covered by images (0..1).
    Returns "text" or "ocr"."""
    if text_layer_ok(text_layer) and image_cover < 0.85:
        return "text"
    return "ocr"


def needs_math_ocr(line: str, conf: float) -> bool:
    """OCR lines worth re-reading with the math model."""
    return len(line.strip()) >= 3 and (math_density(line) >= 0.25 or (conf < 50 and any(c.isdigit() for c in line)))


def figure_boxes(page, min_share: float = 0.02):
    """Bounding boxes (pymupdf.Rect) of embedded images and clusters of vector drawings worth cropping."""
    import pymupdf

    area = page.rect.width * page.rect.height
    boxes = []
    for info in page.get_image_info():
        r = pymupdf.Rect(info["bbox"])
        if r.width * r.height >= min_share * area:
            boxes.append(r)
    paths = [d["rect"] for d in page.get_drawings() if d["rect"].width * d["rect"].height > 4]
    if len(paths) >= 8:  # many strokes together = a diagram, not a single rule line
        u = pymupdf.Rect(paths[0])
        for p in paths[1:]:
            u |= p
        if u.width * u.height >= min_share * area and u.width * u.height < 0.9 * area:
            boxes.append(u)
    merged: list = []
    for b in sorted(boxes, key=lambda r: (r.y0, r.x0)):
        for m in merged:
            if m.intersects(b):
                m |= b
                break
        else:
            merged.append(pymupdf.Rect(b))
    return merged


_latex = None


def _math_model():
    global _latex
    if _latex is None:
        try:
            from pix2tex.cli import LatexOCR  # optional dependency

            _latex = LatexOCR()
        except Exception:  # noqa: BLE001 — not installed or failed to load: skip math OCR
            _latex = False
    return _latex or None


def extract_page(page, lang: str, storage, key_prefix: str) -> tuple[str, str, float, str]:
    """Returns (text, method, confidence, status)."""
    from . import ocr

    text_layer = page.get_text()
    area = page.rect.width * page.rect.height or 1
    cover = sum(r.get_area() for r in (__import__("pymupdf").Rect(i["bbox"]) for i in page.get_image_info())) / area
    route = route_page(text_layer, min(cover, 1.0))
    status, method, conf = "DONE", "hybrid-text", 1.0
    if route == "text":
        text = text_layer
        figs = figure_boxes(page)
        for k, r in enumerate(figs):
            key = f"{key_prefix}-fig{k + 1}.png"
            pix = page.get_pixmap(clip=r, dpi=200)
            storage.put_bytes(key, pix.tobytes("png"), "image/png")
            text += f"\n[[figure:{key}]]"
        if figs:
            status = "NEEDS_REVIEW"
        return text, method, conf, status

    # scanned page: Tesseract, then math OCR on formula-like or badly read lines
    import pytesseract

    img = ocr.orient(ocr.render_page(page))
    data = pytesseract.image_to_data(img, lang=lang, output_type=pytesseract.Output.DICT)
    lines: dict[tuple, dict] = {}
    for i, word in enumerate(data["text"]):
        if not word.strip():
            continue
        k = (data["block_num"][i], data["par_num"][i], data["line_num"][i])
        ln = lines.setdefault(k, {"words": [], "conf": [], "box": [10**9, 10**9, 0, 0]})
        ln["words"].append(word)
        ln["conf"].append(float(data["conf"][i]))
        x, y, w, h = data["left"][i], data["top"][i], data["width"][i], data["height"][i]
        b = ln["box"]
        ln["box"] = [min(b[0], x), min(b[1], y), max(b[2], x + w), max(b[3], y + h)]
    model = _math_model()
    out, confs, used_math = [], [], False
    for k in sorted(lines):
        ln = lines[k]
        line = " ".join(ln["words"])
        c = sum(ln["conf"]) / len(ln["conf"])
        confs.append(c)
        if model and needs_math_ocr(line, c):
            x0, y0, x1, y1 = ln["box"]
            try:
                latex = model(img.crop((max(0, x0 - 6), max(0, y0 - 6), x1 + 6, y1 + 6)))
                if latex:
                    line, used_math = f"${latex}$", True
            except Exception:  # noqa: BLE001
                pass
        out.append(line)
    mean = (sum(confs) / len(confs)) if confs else 0.0
    method = "hybrid-ocr+math" if used_math else "hybrid-ocr"
    status = "NEEDS_REVIEW" if used_math or mean < 75 else "DONE"
    return "\n".join(out), method, round(mean / 100, 3), status
