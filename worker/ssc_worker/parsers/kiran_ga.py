"""Parser for the Kiran 'SSC General Awareness' book (text-layer PDF).

Structure (verified on the actual file): every chapter has a questions part
and an explanations part, both listed in the PDF bookmarks. Questions are
numbered per "TYPE-…" section; explanations use "N. (k) text" in the same order.
"""
from __future__ import annotations

import re

from ..segment import answer_grid, segment_explanations, segment_questions
from ..textutil import answer_consistency, clean, join_lines, parse_exam, split_mcq
from ..writer import QRecord, ensure_chapter, upsert_question

AREAS = {
    "indian history": "History", "world history": "History", "art": "Art & Culture",
    "polity": "Polity", "geography": "Geography", "economy": "Economics", "economics": "Economics",
    "physics": "Physics", "chemistry": "Chemistry", "biology": "Biology", "computer": "Computer",
    "discoveries": "Science & Tech", "science and technology": "Science & Tech", "honours": "Static GK",
    "books": "Static GK", "decades": "Static GK", "uno": "Static GK", "sports": "Static GK",
    "national events": "Current & Events", "international events": "Current & Events",
    "miscellaneous": "Static GK", "census": "Static GK",
}


def area_for(name: str) -> str:
    low = name.lower()
    for k, v in AREAS.items():
        if k in low:
            return v
    return "Static GK"


def chapter_plan(toc: list, page_count: int) -> list[dict]:
    """Turn bookmarks into [{order, name, q:(from,to), e:(from,to)|None}] (1-based pages)."""
    entries = [(re.sub(r"\s+", " ", t[1]).strip(), int(t[2])) for t in toc if t[0] == 1]
    chapters: list[dict] = []
    for i, (title, page) in enumerate(entries):
        m = re.match(r"Chap\.?\s*(\d+)(a?)\s*(.*)", title, re.I)
        if not m:
            continue
        nxt = entries[i + 1][1] if i + 1 < len(entries) else page_count + 1
        num, is_expl, name = int(m.group(1)), bool(m.group(2)), m.group(3).strip(" ()")
        if is_expl:
            if chapters and chapters[-1]["order"] == num:
                chapters[-1]["e"] = (page, nxt - 1)
        else:
            chapters.append({"order": num, "name": name.title() if name.isupper() else name, "q": (page, nxt - 1), "e": None})
    return chapters


def page_lines(text: str) -> list[str]:
    lines = [clean(x) for x in text.split("\n")]
    out: list[str] = []
    for i, ln in enumerate(lines):
        s = ln.strip()
        if not s:
            continue
        if re.fullmatch(r"SGAE\s*[–\-—]\s*\d+", s):
            continue
        # running header: first line, all caps, no digits
        if i == 0 and s.upper() == s and not re.search(r"\d", s) and len(s) < 90:
            continue
        if re.fullmatch(r"(Join|Search).{0,40}(Telegram|TG).*", s, re.I):
            continue
        out.append(s)
    return out


def section_code(label: str) -> str:
    m = re.match(r"TYPE-([IVX]+|\d+)", label)
    if m:
        return "T" + str(roman(m.group(1)))
    return label


def roman(s: str) -> int:
    if s.isdigit():
        return int(s)
    vals = {"I": 1, "V": 5, "X": 10}
    total, prev = 0, 0
    for ch in reversed(s.upper()):
        v = vals.get(ch, 0)
        total = total - v if v < prev else total + v
        prev = max(prev, v)
    return total


def parse(conn, doc: dict, pages: dict[int, str], log) -> dict:
    toc = (doc.get("analysis") or {}).get("toc") or []
    plan = chapter_plan(toc, doc["pageCount"])
    if not plan:
        raise RuntimeError("No chapter bookmarks found; cannot use kiran_ga parser")
    stats = {"chapters": 0, "questions": 0, "answers": 0, "solutions": 0, "needs_review": 0, "warnings": []}
    for ch in plan:
        qstream = [(ln, p) for p in range(ch["q"][0], ch["q"][1] + 1) for ln in page_lines(pages.get(p, ""))]
        estream = [] if not ch["e"] else [(ln, p) for p in range(ch["e"][0], ch["e"][1] + 1) for ln in page_lines(pages.get(p, ""))]
        qsecs = segment_questions(qstream)
        esecs = segment_explanations(estream)
        grid = answer_grid(qstream)
        if not qsecs:
            log(f"chapter {ch['order']} {ch['name']}: no questions found (data/table chapter?)")
            continue
        chapter_id = ensure_chapter(conn, "GA", ch["name"], ch["order"], area_for(ch["name"]))
        stats["chapters"] += 1
        if len(qsecs) != len(esecs) and esecs:
            stats["warnings"].append(f"ch{ch['order']}: {len(qsecs)} question sections vs {len(esecs)} explanation sections")
        for si, qs in enumerate(qsecs):
            es = esecs[si] if si < len(esecs) else None
            emap = {b.num: b for b in es.blocks} if es else {}
            gmap = {b.num: b.answer for b in grid[si].blocks} if si < len(grid) else {}
            for w in qs.warnings:
                stats["warnings"].append(f"ch{ch['order']} {qs.label}: {w}")
            for b in qs.blocks:
                mcq = split_mcq(b.lines)
                exam = parse_exam(mcq.exam_raw) if mcq.exam_raw else None
                notes = list(mcq.problems)
                e = emap.get(b.num)
                key, ans_note, sol = None, None, None
                ans_status, sol_status = "MISSING", "MISSING"
                if e is not None:
                    raw = (e.answer or "").strip()
                    sol = join_lines(e.lines) or None
                    if re.fullmatch(r"[1-4]", raw):
                        key, ans_status = raw, "EXTRACTED"
                    elif re.fullmatch(r"[a-dA-D]", raw):
                        key, ans_status = str("abcd".index(raw.lower()) + 1), "EXTRACTED"
                    else:
                        ans_note = f"Book key is '({raw})' — no single option given (disputed / none correct)."
                        ans_status = "NEEDS_REVIEW"
                    sol_status = "EXTRACTED" if sol else "MISSING"
                    g = gmap.get(b.num)
                    if g is not None and raw and g != raw:
                        notes.append(f"book's answer grid says ({g}) but explanation says ({raw})")
                        ans_status = "NEEDS_REVIEW"
                    elif g is not None and key:
                        stats["grid_agree"] = stats.get("grid_agree", 0) + 1
                    score, cnote = answer_consistency(sol or "", mcq.options, key)
                    if cnote:
                        notes.append(cnote)
                        ans_status = "NEEDS_REVIEW"
                else:
                    notes.append("no matching explanation entry")
                opts_status = "EXTRACTED" if len(mcq.options) == 4 and "options-not-found" not in mcq.problems else "NEEDS_REVIEW"
                text_status = "EXTRACTED" if mcq.stem else "NEEDS_REVIEW"
                if re.search(r"\b(given (figure|diagram|map|graph)|following (figure|diagram|map))\b", mcq.stem, re.I):
                    notes.append("question refers to a figure — check original page")
                    text_status = "NEEDS_REVIEW"
                rec = QRecord(
                    code=f"GA-{ch['order']:02d}-{section_code(qs.label)}-{b.num:04d}",
                    subject_code="GA", chapter_id=chapter_id, document_id=doc["id"], section=qs.label,
                    number=b.num, page=b.page, text=mcq.stem, options=mcq.options,
                    exam_raw=mcq.exam_raw, exam_name=exam.name if exam else None,
                    exam_date=exam.exam_date if exam else None, exam_year=exam.year if exam else None,
                    exam_shift=exam.shift if exam else None, correct_key=key, answer_note=ans_note,
                    solution=sol, solution_page=e.page if e else None, text_status=text_status,
                    options_status=opts_status, answer_status=ans_status, solution_status=sol_status,
                    source_status="VERIFIED_PDF", confidence=0.95 if not notes else 0.7, review_notes=notes,
                )
                upsert_question(conn, rec)
                stats["questions"] += 1
                stats["answers"] += 1 if key else 0
                stats["solutions"] += 1 if sol else 0
                stats["needs_review"] += 1 if notes or ans_status == "NEEDS_REVIEW" else 0
        conn.commit()
        log(f"chapter {ch['order']:02d} {ch['name']}: {sum(len(s.blocks) for s in qsecs)} questions, "
            f"{sum(len(s.blocks) for s in esecs)} explanations, sections {[s.label for s in qsecs]}")
    return stats
