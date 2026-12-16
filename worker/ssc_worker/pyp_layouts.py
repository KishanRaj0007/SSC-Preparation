"""Three more shift-PDF layouts for `import-official` (2017-2019 papers).

* ``tb``  – test-series "Previous Year Paper": ``N. question / a. b. c. d. / (+2, -0.5)``, then an answer
  section ``N. Answer: x / Explanation: ...`` (answer key and explanation are the publisher's).
* ``gu``  – another publisher's paper: ``N. question / A. B. C. D. / Ans. X / Sol. ...``.
* ``qid`` – SSC's 2017-18 response format: ``QID : n - question / Options: / 1) .. 4) / Correct Answer: <option text>``.

Each parser returns question dicts shaped like ``official_pdf.parse_sheet``'s, plus ``solution`` (or None)
and ``bands`` (page/y ranges of the stem and each option, for cropping the question as printed).
"""
from __future__ import annotations

import re
from collections import Counter
from datetime import date
from pathlib import Path

MON = {m: i for i, m in enumerate(["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], 1)}
TIER1_ORDER = ["REASONING", "GA", "MATH", "ENGLISH"]
_DEVANAGARI = re.compile(r"[ऀ-ॿ]")
_GARBLED = re.compile(r"[Ā-ɏɐ-ʯͰ-ϿḀ-ỿ]{1,}.*[ऀ-ॿ]|[ऀ-ॿ]")
NEEDS_FIGURE = re.compile(r"\b(figure|diagram|graph|chart|table|pie|histogram|venn|given below the image|following image|"
                          r"shown (?:above|below|in the)|mirror image|water image|embedded)\b", re.I)


def detect(text: str) -> str | None:
    if re.search(r"QID\s*:\s*\d+\s*-", text) or (re.search(r"^Question\s*\d+\s*\.", text, re.M) and "Correct Answer" in text):
        return "qid"
    if re.search(r"^\d+\.\s*Answer:\s*[a-d]\b", text, re.M):
        return "tb"
    if re.search(r"^Ans\.\s*[A-D]\b", text, re.M) and "Sol." in text:
        return "gu"
    return None


def header_meta(text: str) -> tuple[date, str | None] | None:
    """Exam date and shift from the paper's own header, e.g. '(04-Jun-2019) (Shift 1)'."""
    flat = re.sub(r"\s+", " ", text[:3000])
    m = re.search(r"(\d{1,2})\s*-\s*([A-Za-z]{3,9})\s*-\s*(\d{4})\)?\s*(?:\(\s*Shift\s*(\d)\s*\))?", flat)
    if m and m.group(2)[:3].lower() in MON:
        return date(int(m.group(3)), MON[m.group(2)[:3].lower()], int(m.group(1))), m.group(4)
    return None


def _clean(s: str) -> str:
    s = s.replace("​", "").replace("ﬁ", "fi").replace("ﬂ", "fl")
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r" ([.,;:!?)])", r"\1", s)
    return s.strip()


def _paragraphs(lines: list[str]) -> str:
    """Re-join wrapped PDF lines: a line ending a sentence starts a new paragraph."""
    out, cur = [], ""
    for ln in (_clean(x) for x in lines):
        if not ln or ln in ("=",):
            continue
        cur = f"{cur} {ln}".strip() if cur else ln
        if re.search(r"[.:?!]$|^\W*$", ln):
            out.append(cur)
            cur = ""
    if cur:
        out.append(cur)
    return "\n\n".join(out)


def _issues(text: str, options: list[dict]) -> list[str]:
    issues = []
    if not text:
        issues.append("question text empty")
    elif NEEDS_FIGURE.search(text):
        issues.append("may refer to a figure/table not captured")
    if any(not o["text"] for o in options):
        issues.append("option is a figure (not captured)")
    elif len({o["text"].lower() for o in options}) < 4:
        issues.append("two options are identical")
    return issues


def _lines(doc) -> list[tuple[int, float, float, str]]:
    """(page, y, x, text) for every text line, in reading order."""
    out = []
    for page in doc:
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                t = "".join(s["text"] for s in l["spans"]).strip()
                if t:
                    out.append((page.number, l["bbox"][1], l["bbox"][0], t))
    return out


_FURNITURE = re.compile(r"^(https?://|Page\s*-?\s*\d+$|testbook|www\.|Download|\(\+2,\s*-0\.5\)$|Total Marks|Total Time|"
                        r"\d{1,2}/\d{1,2}/\d{4}$|Staff Selection Commi)", re.I)


def _numbered(lines, qre, ans_start: int, sections: dict[int, str] | None = None):
    """Split question lines (before `ans_start`) into numbered blocks; numbers must run 1, 2, 3 …"""
    blocks, cur, want = [], None, 1
    for i, (pg, y, x, t) in enumerate(lines[:ans_start]):
        m = re.match(qre, t)
        if m and int(m.group(1)) == want:
            cur = {"n": want, "lines": [(pg, y, x, m.group(2).strip())] if m.group(2).strip() else [], "start": (pg, y, x)}
            blocks.append(cur)
            want += 1
            continue
        if cur is not None and not _FURNITURE.match(t):
            cur["lines"].append((pg, y, x, t))
    return blocks


def _split_options(block, ore, letters):
    stem, opts, cur, bands = [], {}, None, {}
    for pg, y, x, t in block["lines"]:
        m = re.match(ore, t)
        k = m.group(1) if m else None
        nxt = letters[len(opts)] if len(opts) < 4 else None
        if m and k == nxt:
            cur = str(letters.index(k) + 1)
            opts[cur] = [m.group(2).strip()]
            bands[cur] = (pg, y)
            continue
        if re.match(r"^\(\+\d", t) or _SECTION_RE.match(t):
            continue
        (opts[cur] if cur else stem).append(t)
    return stem, opts, bands


_SECTION_RE = re.compile(r"^(General Intelligence and Reasoning|General Awareness|Quantitative Aptitude|English Comprehension|"
                         r"English Language)$", re.I)


def parse_tb(path: Path) -> list[dict]:
    import fitz

    doc = fitz.open(str(path))
    # single-column pages: read top to bottom (the text layer puts formula pieces out of order)
    lines = sorted(_lines(doc), key=lambda l: (l[0], round(l[1] / 3), l[2]))
    first = next((i for i, l in enumerate(lines) if _SECTION_RE.match(l[3])), 0)
    lines = lines[first:]  # skip the instructions page ("1.) A total of 60 minutes …")
    ans_start = next((i for i, l in enumerate(lines) if re.match(r"^1\.\s*Answer:\s*[a-d]\b", l[3])), None)
    if ans_start is None:
        return []
    blocks = _numbered(lines, r"^(\d{1,3})\.(?!\))\s*(.*)$", ans_start)
    # answers and explanations
    answers, cur = {}, None
    for pg, y, x, t in lines[ans_start:]:
        m = re.match(r"^(\d{1,3})\.\s*Answer:\s*([a-d])\b", t)
        if m and int(m.group(1)) == (cur["n"] + 1 if cur else 1):
            cur = {"n": int(m.group(1)), "key": str("abcd".index(m.group(2)) + 1), "sol": []}
            answers[cur["n"]] = cur
            continue
        if cur is not None and not _FURNITURE.match(t) and not re.match(r"^Explanation:?$", t):
            cur["sol"].append(re.sub(r"^Explanation:\s*", "", t))
    out = []
    for b in blocks:
        stem, opts, ob = _split_options(b, r"^([a-d])\.\s*(.*)$", "abcd")
        options = [{"key": k, "text": _clean(" ".join(opts.get(k, [])))} for k in "1234"]
        text = _clean(" ".join(stem))
        a = answers.get(b["n"])
        sol = _paragraphs(a["sol"]) if a else None
        out.append({"n": b["n"], "section": TIER1_ORDER[(b["n"] - 1) // 25] if b["n"] <= 100 else None,
                    "text": text, "options": options, "key": a["key"] if a else None,
                    "issues": _issues(text, options) + ([] if a else ["no answer found"]),
                    "solution": sol or None})
    return out


def parse_gu(path: Path) -> list[dict]:
    import fitz

    doc = fitz.open(str(path))
    lines = [l for l in _lines(doc) if not _FURNITURE.match(l[3])]
    out, cur, mode = [], None, None
    want = 1
    for pg, y, x, t in lines:
        m = re.match(r"^(\d{1,3})\.\s*(.*)$", t)
        if m and int(m.group(1)) == want and (cur is None or mode == "sol"):
            cur = {"n": want, "stem": [m.group(2)] if m.group(2).strip() else [], "opts": {}, "key": None, "sol": []}
            out.append(cur)
            want += 1
            mode = "stem"
            continue
        if cur is None:
            continue
        m = re.match(r"^Ans\.?\s*\(?([A-D])\)?\s*$", t)
        if m and mode in ("stem", "opts"):
            cur["key"] = str("ABCD".index(m.group(1)) + 1)
            mode = "ans"
            continue
        if re.match(r"^Sol\.?\s*(.*)$", t) and mode == "ans":
            rest = re.sub(r"^Sol\.?\s*", "", t)
            cur["sol"] += [rest] if rest else []
            mode = "sol"
            continue
        m = re.match(r"^([A-D])\.\s*(.*)$", t)
        if m and mode in ("stem", "opts") and "ABCD".index(m.group(1)) == len(cur["opts"]):
            cur["opts"][str(len(cur["opts"]) + 1)] = [m.group(2)]
            mode = "opts"
            continue
        if mode == "stem":
            cur["stem"].append(t)
        elif mode == "opts":
            cur["opts"][str(len(cur["opts"]))].append(t)
        elif mode == "sol":
            cur["sol"].append(t)
    res = []
    for q in out:
        options = [{"key": k, "text": _clean(" ".join(q["opts"].get(k, [])))} for k in "1234"]
        text = _clean(" ".join(q["stem"]))
        res.append({"n": q["n"], "section": TIER1_ORDER[(q["n"] - 1) // 25] if q["n"] <= 100 else None,
                    "text": text, "options": options, "key": q["key"],
                    "issues": _issues(text, options) + ([] if q["key"] else ["no answer found"]),
                    "solution": _paragraphs(q["sol"]) or None})
    return res


def parse_qid(path: Path) -> list[dict]:
    """SSC 2017-18 response format. The key is the option whose text equals 'Correct Answer'."""
    import fitz

    doc = fitz.open(str(path))
    lines = [l for l in _lines(doc) if not _FURNITURE.match(l[3]) and not re.match(r"^(SSC CGL|Previous Year Paper|Tier II)", l[3])]
    out, cur, mode = [], None, None
    for pg, y, x, t in lines:
        m = re.match(r"^QID\s*:\s*(\d+)\s*-\s*(.*)$", t) or re.match(r"^Question\s*(\d+)\s*\.\s*(.*)$", t)
        if m:
            cur = {"qid": int(m.group(1)), "stem": [m.group(2)] if m.group(2).strip() else [], "opts": {}, "correct": None,
                   "bands": {"q": (pg, y), "opts": {}}, "x": x}
            out.append(cur)
            mode = "stem"
            continue
        if cur is None:
            continue
        if re.match(r"^Options\s*:", t):
            cur["bands"]["opt_start"] = (pg, y)
            mode = "opts"
            continue
        m = re.match(r"^Correct Answer\s*:\s*(.*)$", t)
        if m:
            cur["correct"] = m.group(1).strip()
            cur["bands"]["end"] = (pg, y)
            mode = "correct"
            continue
        if re.match(r"^Candidate Answer\s*:", t):
            cur["bands"]["cand"] = (pg, y)
            mode = None
            continue
        m = re.match(r"^([1-4])\)\s*(.*)$", t)
        if m and mode == "opts" and int(m.group(1)) == len(cur["opts"]) + 1:
            cur["opts"][m.group(1)] = [m.group(2)]
            cur["bands"]["opts"][m.group(1)] = (pg, y)
            continue
        if _DEVANAGARI.search(t) or re.search(r"[Ā-ɏư-ǿ̀-ͯ]", t):
            continue  # Hindi line (often in a broken font encoding)
        if mode == "stem":
            cur["stem"].append(t)
        elif mode == "opts" and cur["opts"]:
            cur["opts"][str(len(cur["opts"]))].append(t)
        elif mode == "correct" and cur["correct"] is not None:
            cur["correct"] += " " + t
    res = []
    exact = lambda s: re.sub(r"\s+", "", _clean(s or ""))  # noqa: E731
    norm = lambda s: exact(s).lower()  # noqa: E731
    digests = _image_digests(doc)
    common = {d for d, n in Counter(d for v in digests.values() for d, _ in v).items() if n > 3}  # watermarks, logos
    spaced = lambda s: re.sub(r"\s+", " ", _clean(s or "")).strip()  # noqa: E731
    for i, q in enumerate(out):
        options = [{"key": k, "text": _cut_ad(_clean(" ".join(q["opts"].get(k, []))))} for k in "1234"]
        text = _cut_ad(_clean(" ".join(q["stem"])))
        corr = _cut_ad(q["correct"] or "")
        hits = [o["key"] for o in options if spaced(o["text"]) and spaced(o["text"]) == spaced(corr)]
        if len(hits) != 1:
            hits = [o["key"] for o in options if exact(o["text"]) and exact(o["text"]) == exact(corr)]
        if len(hits) != 1:
            hits = [o["key"] for o in options if norm(o["text"]) and norm(o["text"]) == norm(corr)]
        if len(hits) != 1 and len(norm(corr)) > 2 and "nocorrectanswer" not in norm(corr):
            hits = [o["key"] for o in options if len(norm(o["text"])) >= 3 and norm(corr).startswith(norm(o["text"]))]
        if len(hits) != 1 and "nocorrectanswer" not in norm(corr):
            hits = _image_answer(q["bands"], digests, common)
        issues = _issues(text, options)
        if "nocorrectanswer" in norm(corr):
            issues.append("SSC gave no correct answer")
        if len(hits) != 1:
            issues.append("correct answer text does not match exactly one option")
        res.append({"n": i + 1, "qid": q["qid"], "section": None, "text": text, "options": options, "correct": q["correct"],
                    "key": hits[0] if len(hits) == 1 else None, "issues": issues, "solution": None,
                    "bands": q["bands"], "x": q["x"]})
    return res


_AD = re.compile(r"\s*\b(READ THEIR STORIES|MEET THE ACHIEVERS|THEY DID IT\.|ENROLL NOW|[A-Z]{3,} [A-Z]{3,} AIR \d+ SSC)\b.*$", re.S)


def _cut_ad(s: str) -> str:
    """Testbook's advert pages sometimes run into the text before them."""
    return _AD.sub("", s).strip()


def _image_digests(doc) -> dict[int, list[tuple[str, float]]]:
    """Per page: (image digest, vertical centre) of every embedded picture."""
    out = {}
    for pg in range(doc.page_count):
        out[pg] = [(info["digest"].hex(), (info["bbox"][1] + info["bbox"][3]) / 2)
                   for info in doc[pg].get_image_info(hashes=True) if info.get("digest") and info["width"] > 8]
    return out


def _in_band(digests, start, end, common) -> set[str]:
    found = set()
    for pg in range(start[0], end[0] + 1):
        y0 = start[1] - 4 if pg == start[0] else 0
        y1 = end[1] - 1 if pg == end[0] else 1e9
        found |= {d for d, cy in digests.get(pg, []) if y0 <= cy < y1 and d not in common}
    return found


def _image_answer(bands, digests, common) -> list[str]:
    """When 'Correct Answer' is a picture: the option whose picture is the same embedded image."""
    if "end" not in bands or len(bands["opts"]) != 4:
        return []
    ans_end = bands.get("cand") or (bands["end"][0], bands["end"][1] + 140)
    ans = _in_band(digests, bands["end"], ans_end, common)
    if not ans:
        return []
    keys = sorted(bands["opts"])
    hits = []
    for i, k in enumerate(keys):
        nxt = bands["opts"][keys[i + 1]] if i + 1 < len(keys) else bands["end"]
        if _in_band(digests, bands["opts"][k], nxt, common) & ans:
            hits.append(k)
    return hits


_CROP_SKIP = re.compile(r"^(https?://|Page\s*-?\s*\d+$|\d{1,2}/\d{1,2}/\d{4}$|Staff Selection Commi|Options\s*:|"
                        r"Correct Answer|Candidate Answer|Download Testbook)", re.I)


def _content_span(page, y0: float, y1: float) -> tuple[float, float] | None:
    """Top and bottom of the real content (text lines and figures) between y0 and y1 on a page.
    Watermarks, the header/footer bands and page furniture are ignored."""
    pw, ph = page.rect.width, page.rect.height
    top, bot = None, None
    for b in page.get_text("dict")["blocks"]:
        boxes = []
        if b["type"] == 1:
            x0, by0, x1, by1 = b["bbox"]
            if (x1 - x0) > 0.75 * pw or (by1 - by0) > 0.45 * ph or (by1 - by0) < 12:
                continue  # page-wide watermark / header / footer band / logo strip
            boxes.append(b["bbox"])
        else:
            for l in b.get("lines", []):
                t = "".join(sp["text"] for sp in l["spans"]).strip()
                if t and not _CROP_SKIP.match(t):
                    boxes.append(l["bbox"])
        for x0, by0, x1, by1 in boxes:
            cy = (by0 + by1) / 2
            if y0 - 1 <= cy <= y1 + 1:
                top = by0 if top is None else min(top, by0)
                bot = by1 if bot is None else max(bot, by1)
    return (top, bot) if top is not None else None


def _crop_segment(doc, start, end, x0: float, zoom) -> bytes | None:
    """Crop from (page, y) `start` up to (page, y) `end`, across page breaks, trimmed to content."""
    import io

    import fitz
    from PIL import Image

    pieces = []
    for pg in range(start[0], end[0] + 1):
        page = doc[pg]
        ys = start[1] - 1 if pg == start[0] else 0
        ye = end[1] - 1 if pg == end[0] else page.rect.height
        span = _content_span(page, ys, ye)
        if not span:
            continue
        top = max(span[0] - 2, start[1] + 0.5) if pg == start[0] else span[0] - 2
        bot = min(span[1], ye) + 2
        if bot - top < 4:
            continue
        clip = fitz.Rect(x0, top, page.rect.width - 20, bot)
        pieces.append(Image.open(io.BytesIO(page.get_pixmap(matrix=zoom, clip=clip).tobytes("png"))).convert("RGB"))
    if not pieces:
        return None
    w = max(p.width for p in pieces)
    out = Image.new("RGB", (w, sum(p.height for p in pieces)), "white")
    y = 0
    for p in pieces:
        out.paste(p, (0, y))
        y += p.height
    buf = io.BytesIO()
    out.save(buf, "PNG")
    return buf.getvalue()


def crop_bands(doc, q: dict) -> tuple[bytes | None, dict[str, bytes]]:
    """Crop a qid-layout question (stem and each option) as printed, across page breaks.
    The 'Correct Answer' line is never included."""
    import fitz

    zoom = fitz.Matrix(2.5, 2.5)
    b = q["bands"]
    x0 = max(q["x"] - 4, 10)
    keys = sorted(b["opts"])
    stem_end = b.get("opt_start") or (b["opts"][keys[0]] if keys else b.get("end"))
    stem = _crop_segment(doc, b["q"], stem_end, x0, zoom) if stem_end else None
    opts = {}
    for i, k in enumerate(keys):
        nxt = b["opts"][keys[i + 1]] if i + 1 < len(keys) else b.get("end")
        if not nxt:
            continue
        o = _crop_segment(doc, b["opts"][k], nxt, x0, zoom)
        if o:
            opts[k] = o
    return stem, opts
