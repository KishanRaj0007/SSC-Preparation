"""Persist parsed questions idempotently.

Re-running a parse never duplicates questions (unique key = document,
section, book number, chapter) and never overwrites anything a human has
verified or edited.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field

from .db import jdump, new_id, now
from .textutil import content_hash, norm_for_hash


@dataclass
class QRecord:
    code: str
    subject_code: str
    chapter_id: str | None
    document_id: str
    section: str
    number: int
    page: int
    text: str
    options: list[tuple[str, str]]
    exam_raw: str | None = None
    exam_name: str | None = None
    exam_date: object = None
    exam_year: int | None = None
    exam_shift: str | None = None
    correct_key: str | None = None
    answer_note: str | None = None
    solution: str | None = None
    solution_page: int | None = None
    text_status: str = "EXTRACTED"
    options_status: str = "EXTRACTED"
    answer_status: str = "MISSING"
    solution_status: str = "MISSING"
    source_status: str = "VERIFIED_PDF"
    confidence: float | None = None
    review_notes: list[str] = field(default_factory=list)
    has_diagram: bool = False
    language: str = "en"
    solution_origin: str = "pdf"  # pdf | external | ai | curated
    external_refs: list[dict] = field(default_factory=list)


def subject_id(conn, code: str) -> str:
    names = {"MATH": ("Quantitative Aptitude", 1), "REASONING": ("General Intelligence & Reasoning", 2),
             "ENGLISH": ("English Language", 3), "GA": ("General Awareness", 4)}
    row = conn.execute('SELECT id FROM "Subject" WHERE code=%s', (code,)).fetchone()
    if row:
        return row["id"]
    sid = new_id()
    conn.execute('INSERT INTO "Subject"(id, code, name, "order") VALUES (%s,%s,%s,%s) ON CONFLICT (code) DO NOTHING',
                 (sid, code, *names[code]))
    return conn.execute('SELECT id FROM "Subject" WHERE code=%s', (code,)).fetchone()["id"]


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:80]


def ensure_chapter(conn, subject_code: str, name: str, order: int, area: str | None = None) -> str:
    sid = subject_id(conn, subject_code)
    slug = slugify(name)
    row = conn.execute('SELECT id FROM "Chapter" WHERE "subjectId"=%s AND slug=%s', (sid, slug)).fetchone()
    if row:
        conn.execute('UPDATE "Chapter" SET "order"=%s, area=COALESCE(area,%s) WHERE id=%s', (order, area, row["id"]))
        return row["id"]
    cid = new_id()
    conn.execute('INSERT INTO "Chapter"(id,"subjectId",name,slug,"order",area) VALUES (%s,%s,%s,%s,%s,%s)',
                 (cid, sid, name, slug, order, area))
    return cid


LOCKED = ("VERIFIED_PDF", "VERIFIED")
PRODUCED: set[str] = set()  # ids written during the current parse run


def remove_stale(conn, document_id: str) -> int:
    """Delete questions of this document that the latest parse did not produce,
    unless a human touched them or they have attempts/notes."""
    if not PRODUCED:
        return 0
    cur = conn.execute(
        '''DELETE FROM "Question" q WHERE q."documentId"=%s AND NOT (q.id = ANY(%s))
           AND q."textStatus" NOT IN ('VERIFIED_PDF','VERIFIED') AND q."answerStatus" NOT IN ('VERIFIED_PDF','VERIFIED')
           AND COALESCE(q."solutionOrigin",'') <> 'manual'
           AND NOT EXISTS (SELECT 1 FROM "Attempt" a WHERE a."questionId"=q.id)
           AND NOT EXISTS (SELECT 1 FROM "Note" n WHERE n."questionId"=q.id)''', (document_id, list(PRODUCED)))
    conn.commit()
    return cur.rowcount


def upsert_question(conn, q: QRecord) -> str:
    sid = subject_id(conn, q.subject_code)
    opts = [{"key": k, "text": t} for k, t in q.options]
    h = content_hash(q.text, [t for _, t in q.options])
    existing = conn.execute(
        'SELECT id, "textStatus", "answerStatus", "solutionStatus", "solutionOrigin" FROM "Question" '
        'WHERE "documentId"=%s AND "sourceSection"=%s AND "bookNumber"=%s AND "chapterId" IS NOT DISTINCT FROM %s',
        (q.document_id, q.section, q.number, q.chapter_id),
    ).fetchone()
    review = "; ".join(q.review_notes) or None
    ts = now()
    if existing:
        human = existing["textStatus"] in LOCKED or existing["answerStatus"] in LOCKED \
            or existing["solutionStatus"] in LOCKED or existing["solutionOrigin"] == "manual"
        PRODUCED.add(existing["id"])
        if human:
            return existing["id"]
        conn.execute(
            '''UPDATE "Question" SET text=%s, options=%s::jsonb, "correctKey"=%s, "answerNote"=%s, "examRaw"=%s,
               "examName"=%s, "examDate"=%s, "examYear"=%s, "examShift"=%s, solution=%s, "solutionOrigin"=%s,
               "sourcePage"=%s, "solutionPage"=%s, "textStatus"=%s, "optionsStatus"=%s, "answerStatus"=%s,
               "solutionStatus"=%s, "sourceStatus"=%s, "reviewNote"=%s, "extractConfidence"=%s, "contentHash"=%s,
               "normText"=%s, "hasDiagram"=%s, language=%s, "externalRefs"=COALESCE(NULLIF(%s::jsonb, '[]'::jsonb), "externalRefs"), "updatedAt"=%s WHERE id=%s''',
            (q.text, jdump(opts), q.correct_key, q.answer_note, q.exam_raw, q.exam_name, q.exam_date, q.exam_year,
             q.exam_shift, q.solution, q.solution_origin if q.solution else None, q.page, q.solution_page, q.text_status,
             q.options_status, q.answer_status, q.solution_status, q.source_status, review, q.confidence, h,
             norm_for_hash(q.text)[:2000], q.has_diagram, q.language, jdump(q.external_refs), ts, existing["id"]),
        )
        return existing["id"]
    qid = new_id()
    conn.execute(
        '''INSERT INTO "Question"(id, code, "subjectId", "chapterId", "documentId", "sourcePage", "solutionPage",
             "sourceSection", "bookNumber", text, options, "correctKey", "answerNote", "examRaw", "examName",
             "examDate", "examYear", "examShift", solution, "solutionOrigin", "textStatus", "optionsStatus",
             "answerStatus", "solutionStatus", "sourceStatus", "reviewNote", "extractConfidence", "contentHash",
             "normText", "hasDiagram", language, "externalRefs", "updatedAt")
           VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s)
           ON CONFLICT (code) DO NOTHING''',
        (qid, q.code, sid, q.chapter_id, q.document_id, q.page, q.solution_page, q.section, q.number, q.text,
         jdump(opts), q.correct_key, q.answer_note, q.exam_raw, q.exam_name, q.exam_date, q.exam_year, q.exam_shift,
         q.solution, q.solution_origin if q.solution else None, q.text_status, q.options_status, q.answer_status,
         q.solution_status, q.source_status, review, q.confidence, h, norm_for_hash(q.text)[:2000],
         q.has_diagram, q.language, jdump(q.external_refs), ts),
    )
    PRODUCED.add(qid)
    return qid
