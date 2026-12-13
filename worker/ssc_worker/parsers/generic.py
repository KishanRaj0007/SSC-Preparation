"""Generic parser for OCR'd or AI-transcribed pages.

Output is deliberately conservative: every question gets textStatus
NEEDS_REVIEW (Tesseract) or EXTRACTED (Claude vision, still unverified) and is
placed in an 'Unsorted' chapter until assigned in the Review screen.
"""
from __future__ import annotations

import json
import re

from ..segment import ENUM_RE, segment_explanations, segment_questions
from ..textutil import join_lines, parse_exam, split_mcq
from ..writer import QRecord, ensure_chapter, upsert_question


def _vision_pages(pages: dict[int, dict]) -> tuple[list, dict]:
    qs, ans = [], {}
    for pno in sorted(pages):
        p = pages[pno]
        if p["method"] != "ocr-claude" or not p["text"]:
            continue
        try:
            data = json.loads(p["text"])
        except json.JSONDecodeError:
            continue
        for q in data.get("questions", []):
            qs.append((pno, data.get("section"), q))
        for a in data.get("answers", []):
            if a.get("number") is not None:
                ans.setdefault(int(a["number"]), (pno, a))
    return qs, ans


def parse(conn, doc: dict, pages: dict[int, dict], subject: str, log) -> dict:
    stats = {"questions": 0, "answers": 0, "solutions": 0, "needs_review": 0, "warnings": []}
    chapter_id = ensure_chapter(conn, subject, f"Unsorted — {doc['title']}", 999)

    # 1) AI-transcribed pages (structured JSON)
    vq, vans = _vision_pages(pages)
    for pno, section, q in vq:
        num = int(q.get("number") or 0)
        a = vans.get(num)
        key = a[1].get("key") if a else None
        expl = a[1].get("explanation") if a else None
        exam = parse_exam(q["exam"]) if q.get("exam") else None
        opts = [(str(o.get("key")), o.get("text", "")) for o in q.get("options", [])]
        rec = QRecord(
            code=f"{subject}-{doc['id'][-5:]}-P{pno:04d}-{num:04d}", subject_code=subject, chapter_id=chapter_id,
            document_id=doc["id"], section=f"P{pno}", number=num, page=pno, text=q.get("text", ""), options=opts,
            exam_raw=q.get("exam"), exam_name=exam.name if exam else None, exam_date=exam.exam_date if exam else None,
            exam_year=exam.year if exam else None, exam_shift=exam.shift if exam else None,
            correct_key=key if key in {"1", "2", "3", "4"} else None, solution=expl, solution_page=a[0] if a else None,
            text_status="EXTRACTED", options_status="EXTRACTED" if len(opts) == 4 else "NEEDS_REVIEW",
            answer_status="EXTRACTED" if key else "MISSING", solution_status="EXTRACTED" if expl else "MISSING",
            source_status="EXTRACTED", confidence=0.8,
            review_notes=["transcribed by Claude vision — verify against page"] + (["has figure"] if q.get("has_figure") else []),
            has_diagram=bool(q.get("has_figure")), language=doc.get("language", "eng")[:2],
        )
        upsert_question(conn, rec)
        stats["questions"] += 1
        stats["answers"] += 1 if rec.correct_key else 0
        stats["solutions"] += 1 if expl else 0

    # 2) Tesseract pages: split lines into question stream vs explanation stream
    qstream, estream = [], []
    for pno in sorted(pages):
        p = pages[pno]
        if not p["method"] or not p["method"].startswith("ocr-tesseract") or not p["text"]:
            continue
        in_expl = False
        for ln in p["text"].split("\n"):
            s = ln.strip()
            if not s or s.startswith("<<<HALF"):
                continue
            if ENUM_RE.match(s):
                in_expl = True
            elif re.match(r"^\d{1,4}\s*\.", s):
                in_expl = False
            (estream if in_expl else qstream).append((s, pno))
    qsecs = segment_questions(qstream)
    esecs = segment_explanations(estream)
    emap = {}
    for si, es in enumerate(esecs):
        for b in es.blocks:
            emap[(si, b.num)] = b
    for si, qs in enumerate(qsecs):
        for b in qs.blocks:
            mcq = split_mcq(b.lines)
            if len(mcq.options) < 2:
                continue  # too broken to be useful; page stays visible in the review queue
            e = emap.get((si, b.num))
            key = e.answer if e and e.answer in {"1", "2", "3", "4"} else None
            exam = parse_exam(mcq.exam_raw) if mcq.exam_raw else None
            rec = QRecord(
                code=f"{subject}-{doc['id'][-5:]}-S{si + 1:02d}-{b.num:04d}-p{b.page}", subject_code=subject,
                chapter_id=chapter_id, document_id=doc["id"], section=f"S{si + 1}-p{b.page}", number=b.num,
                page=b.page, text=mcq.stem, options=mcq.options, exam_raw=mcq.exam_raw,
                exam_name=exam.name if exam else None, exam_date=exam.exam_date if exam else None,
                exam_year=exam.year if exam else None, exam_shift=exam.shift if exam else None,
                correct_key=key, solution=join_lines(e.lines) if e else None, solution_page=e.page if e else None,
                text_status="NEEDS_REVIEW", options_status="NEEDS_REVIEW",
                answer_status="NEEDS_REVIEW" if key else "MISSING", solution_status="NEEDS_REVIEW" if e else "MISSING",
                source_status="EXTRACTED", confidence=0.4,
                review_notes=["Tesseract OCR of a photographed page — verify every field"] + mcq.problems,
                language=doc.get("language", "eng")[:2],
            )
            upsert_question(conn, rec)
            stats["questions"] += 1
            stats["needs_review"] += 1
    conn.commit()
    log(f"generic parser: {stats['questions']} candidate questions")
    return stats
