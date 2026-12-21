"""Apply the settled topic of single questions: files each question under the chapter of its sub-pattern and links it
to that sub-pattern and its parent. The keyword classifier leaves these links alone. Safe to re-run.
  origin 'manual' - settled by reading the question (or, for English, from its answer and explanation)
  origin 'model'  - GA questions placed by ga_tags.py
Usage: python patterns/apply_tags.py [--dry-run]"""
import sys
from pathlib import Path

import psycopg

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from audit import db_url  # noqa: E402


def load(name):
    out = {}
    for line in (HERE / name).read_text(encoding="utf-8").splitlines():
        if line.strip() and not line.startswith("#"):
            code, slug = line.split()[:2]
            assert code not in out, f"{name}: tagged twice: {code}"
            out[code] = slug
    return out


read_ga = {l.split()[0] for l in (HERE / "ga_read.txt").read_text(encoding="utf-8").splitlines() if l.strip()}
read_ga |= {l.split("\t")[1] for l in (HERE / "ga_sample.txt").read_text(encoding="utf-8").splitlines() if l.strip()}
FILES = [("MATH", "picture_tags.txt"), ("REASONING", "picture_tags_reasoning.txt"), ("ENGLISH", "answer_tags_english.txt"),
         ("GA", "answer_tags_ga.txt"), ("COMPUTER", "answer_tags_computer.txt")]

with psycopg.connect(db_url()) as c:
    ok = True
    for subject, name in FILES:
        tags = load(name)
        pats = {r[0]: r[1:] for r in c.execute(
            '''SELECT p.slug, p.id, p."parentId", p."chapterId" FROM "Pattern" p JOIN "Subject" s ON s.id=p."subjectId"
               WHERE s.code::text=%s AND p.rules->>'seq' IS NOT NULL''', (subject,)).fetchall()}
        qs = {code: (qid, chap) for code, qid, chap in c.execute(
            '''SELECT q.code, q.id, q."chapterId" FROM "Question" q JOIN "Subject" s ON s.id=q."subjectId"
               WHERE s.code::text=%s AND q.code = ANY(%s)''', (subject, list(tags))).fetchall()}
        bad = sorted({s for s in tags.values() if s not in pats})
        missing = sorted(set(tags) - set(qs))
        moved = sum(qs[k][1] != pats[v][2] for k, v in tags.items() if k in qs and v in pats)
        print(f"{subject}: {len(tags)} tags, {len(set(tags.values()))} sub-patterns, {moved} change chapter; unknown slugs {bad}; not in bank {missing[:5]}")
        if bad or missing:
            ok = False
            continue
        c.execute('DELETE FROM "QuestionPattern" WHERE "questionId" = ANY(%s)', ([q for q, _ in qs.values()],))
        links = []
        for code, slug in tags.items():
            pid, parent, _ = pats[slug]
            origin = "model" if subject == "GA" and code not in read_ga else "manual"
            links += [(qs[code][0], p, origin, 0.9 if origin == "model" else 1.0) for p in (pid, parent) if p]
        with c.cursor() as cur:
            cur.executemany('UPDATE "Question" SET "chapterId"=%s, "updatedAt"=now() WHERE id=%s',
                            [(pats[s][2], qs[k][0]) for k, s in tags.items() if qs[k][1] != pats[s][2]])
            cur.executemany('INSERT INTO "QuestionPattern"("questionId","patternId",origin,confidence) VALUES (%s,%s,%s,%s) ON CONFLICT DO NOTHING', links)
    if not ok or "--dry-run" in sys.argv:
        c.rollback()
        print("nothing written")
        sys.exit(0 if ok else 1)
print("applied")
