"""Read-only: dump every non-Maths question with the text the tagger matches on -> _out/other_questions.jsonl."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from audit import db_url  # noqa
import psycopg
from psycopg.rows import dict_row

OUT = Path(__file__).resolve().parent.parent / "_out" / "other_questions.jsonl"
OUT.parent.mkdir(exist_ok=True)
with psycopg.connect(db_url(), row_factory=dict_row) as conn:
    rows = conn.execute('''SELECT q.id, q.code, s.code::text subj, c.slug ch, q."examTier" tier, q."examYear" yr, q.text, q.options::text opts,
      q."normText" norm, q."correctKey" ans, q."duplicateOfId" dup, q."sourceSection" src, q.solution sol,
      EXISTS(SELECT 1 FROM "QuestionPattern" qp WHERE qp."questionId"=q.id AND qp.origin='manual') manual
      FROM "Question" q JOIN "Subject" s ON s.id=q."subjectId" LEFT JOIN "Chapter" c ON c.id=q."chapterId"
      WHERE s.code<>'MATH' ORDER BY s.code, c."order", q.code''').fetchall()
with OUT.open("w", encoding="utf-8") as f:
    for r in rows:
        f.write(json.dumps(r, ensure_ascii=False) + "\n")
print(len(rows), "->", OUT)
