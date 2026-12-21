"""Read-only dump of every Maths question with its pattern tags -> _out/book_q.jsonl"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from audit import db_url
import psycopg
from psycopg.rows import dict_row
OUT = Path(__file__).resolve().parent.parent / "_out" / "book_q.jsonl"
with psycopg.connect(db_url(), row_factory=dict_row) as c:
    rows = c.execute('''SELECT q.code, c.slug ch, q."examTier" tier, q."examYear" yr, q."examDate"::text dt, q."examShift" shift, q."examName" exam, q."examRaw" raw,
      q.text, q.options opts, q."correctKey" key, q."duplicateOfId" IS NOT NULL dup, q."imageKey" img, q."hasDiagram" dia, q."textStatus"::text ts, q."answerStatus"::text ans,
      q.solution, q."sourceSection" sec, q.language lang,
      (SELECT p.slug FROM "QuestionPattern" qp JOIN "Pattern" p ON p.id=qp."patternId" WHERE qp."questionId"=q.id AND p.rules->>'seq' IS NOT NULL LIMIT 1) sub,
      (SELECT qp.origin FROM "QuestionPattern" qp JOIN "Pattern" p ON p.id=qp."patternId" WHERE qp."questionId"=q.id AND p.rules->>'seq' IS NOT NULL LIMIT 1) origin
      FROM "Question" q JOIN "Subject" s ON s.id=q."subjectId" LEFT JOIN "Chapter" c ON c.id=q."chapterId"
      WHERE s.code='MATH' ORDER BY c."order", q.code''').fetchall()
with OUT.open("w", encoding="utf-8") as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")
print(len(rows))
