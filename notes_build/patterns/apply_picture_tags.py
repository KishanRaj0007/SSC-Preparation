"""Apply picture_tags.txt: file each picture-only Tier-II Maths question under the chapter of its
sub-pattern and link it to that sub-pattern and its parent (origin 'manual', which the keyword
classifier never deletes). Safe to re-run. Usage: python patterns/apply_picture_tags.py [--dry-run]"""
import sys
from pathlib import Path

import psycopg

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from audit import db_url  # noqa: E402

tags = {}
for line in (Path(__file__).parent / "picture_tags.txt").read_text(encoding="utf-8").splitlines():
    if line.strip() and not line.startswith("#"):
        code, slug = line.split()
        assert code not in tags, f"tagged twice: {code}"
        tags[code] = slug

with psycopg.connect(db_url()) as c:
    pats = {r[0]: r[1:] for r in c.execute(
        '''SELECT p.slug, p.id, p."parentId", p."chapterId" FROM "Pattern" p JOIN "Subject" s ON s.id=p."subjectId"
           WHERE s.code='MATH' AND p."parentId" IS NOT NULL''').fetchall()}
    qs = dict(c.execute('''SELECT code, id FROM "Question" WHERE code = ANY(%s)''', (list(tags),)).fetchall())
    bad = sorted({s for s in tags.values() if s not in pats})
    missing = sorted(set(tags) - set(qs))
    print(f"{len(tags)} tags, {len(set(tags.values()))} sub-patterns used; unknown slugs: {bad}; codes not in bank: {missing}")
    if bad or missing or "--dry-run" in sys.argv:
        sys.exit(1 if bad or missing else 0)
    ids = list(qs.values())
    c.execute('''DELETE FROM "QuestionPattern" WHERE "questionId" = ANY(%s) AND origin='manual' ''', (ids,))
    for code, slug in tags.items():
        pid, parent, chap = pats[slug]
        c.execute('UPDATE "Question" SET "chapterId"=%s, "updatedAt"=now() WHERE id=%s', (chap, qs[code]))
        for p in (pid, parent):
            c.execute('''INSERT INTO "QuestionPattern"("questionId","patternId",origin,confidence)
                         VALUES (%s,%s,'manual',1.0) ON CONFLICT DO NOTHING''', (qs[code], p))
    print("applied")
