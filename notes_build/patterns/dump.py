"""Read-only: dump all MATH questions (chapter, tier, text+options) to _out/math_questions.jsonl."""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from audit import db_url  # noqa
import psycopg
from psycopg.rows import dict_row

OUT = Path(__file__).resolve().parent.parent / "_out" / "math_questions.jsonl"
OUT.parent.mkdir(exist_ok=True)
with psycopg.connect(db_url(), row_factory=dict_row) as conn:
    rows = conn.execute('''SELECT q.id, q.code, c.slug ch, q."examTier" tier, q."examYear" yr, q.text, q.options::text opts, q."duplicateOfId" dup
      FROM "Question" q JOIN "Subject" s ON s.id=q."subjectId" LEFT JOIN "Chapter" c ON c.id=q."chapterId"
      WHERE s.code='MATH' ORDER BY c."order", q.code''').fetchall()
with OUT.open("w", encoding="utf-8") as f:
    for r in rows:
        f.write(json.dumps(r, ensure_ascii=False) + "\n")
print(len(rows), "->", OUT)
