"""OCR for photographed/scanned book pages (free, local Tesseract).

The Kiran Maths/English/Reasoning PDFs are phone photos of two-page spreads,
sometimes rotated 90°. Steps: render → detect orientation (Tesseract OSD) →
rotate → split a spread at the gutter → OCR each half with automatic column
layout → return text + mean word confidence.
"""
from __future__ import annotations

import io
import os
import re

import numpy as np
import pymupdf
from PIL import Image, ImageOps

try:
    import pytesseract

    _cmd = os.environ.get("TESSERACT_CMD")
    if not _cmd and os.name == "nt" and os.path.exists(r"C:\Program Files\Tesseract-OCR\tesseract.exe"):
        _cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
    if _cmd:
        pytesseract.pytesseract.tesseract_cmd = _cmd
except ImportError:  # pragma: no cover
    pytesseract = None


def render_page(page: pymupdf.Page, long_side: int = 3000) -> Image.Image:
    r = page.rect
    zoom = long_side / max(r.width, r.height)
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), colorspace=pymupdf.csGRAY)
    return Image.open(io.BytesIO(pix.tobytes("png")))


def preview_jpeg(page: pymupdf.Page, long_side: int = 1600) -> bytes:
    r = page.rect
    zoom = long_side / max(r.width, r.height)
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom))
    return pix.tobytes("jpeg", jpg_quality=70)


def _tess_config() -> str:
    td = os.environ.get("TESSDATA_PREFIX")
    return f'--tessdata-dir "{td}"' if td else ""


def orient(img: Image.Image) -> Image.Image:
    if pytesseract is None:
        return img
    try:
        small = img.copy()
        small.thumbnail((1800, 1800))
        osd = pytesseract.image_to_osd(small, config=_tess_config() + " --psm 0")
        rot = int(re.search(r"Rotate: (\d+)", osd).group(1))
        if rot:
            return img.rotate(-rot, expand=True)
    except Exception:  # noqa: BLE001  OSD fails on sparse pages; keep as is
        pass
    return img


def split_spread(img: Image.Image) -> list[Image.Image]:
    w, h = img.size
    if w < h * 1.15:
        return [img]
    arr = np.asarray(img.convert("L"), dtype=np.float32)
    lo, hi = int(w * 0.40), int(w * 0.60)
    # gutter = darkest (shadowed) or emptiest vertical band near the middle
    cols = arr[:, lo:hi].mean(axis=0)
    ink = (arr[:, lo:hi] < 110).mean(axis=0)
    score = np.convolve(ink, np.ones(15) / 15, mode="same")
    x = lo + int(np.argmin(score)) if score.min() < 0.02 else lo + int(np.argmin(cols))
    return [img.crop((0, 0, x, h)), img.crop((x, 0, w, h))]


def ocr_image(img: Image.Image, lang: str) -> tuple[str, float]:
    if pytesseract is None:
        raise RuntimeError("pytesseract is not installed")
    img = ImageOps.autocontrast(img.convert("L"))
    data = pytesseract.image_to_data(img, lang=lang, config=_tess_config() + " --psm 3",
                                     output_type=pytesseract.Output.DICT)
    confs = [float(c) for c, t in zip(data["conf"], data["text"]) if t.strip() and float(c) >= 0]
    text = pytesseract.image_to_string(img, lang=lang, config=_tess_config() + " --psm 3")
    return text, (sum(confs) / len(confs) if confs else 0.0)


def ocr_page(page: pymupdf.Page, lang: str = "eng") -> tuple[str, float]:
    img = orient(render_page(page))
    parts = split_spread(img)
    texts, confs = [], []
    for i, part in enumerate(parts):
        t, c = ocr_image(part, lang)
        texts.append((f"\n<<<HALF {i + 1}>>>\n" if len(parts) > 1 else "") + t)
        confs.append(c)
    return "\n".join(texts), (sum(confs) / len(confs) if confs else 0.0)
