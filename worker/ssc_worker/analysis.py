"""Pattern classification and duplicate detection (no AI needed)."""
from __future__ import annotations

import re
from collections import defaultdict

from .db import now
from .textutil import jaccard, norm_for_hash, shingles


def _match(rules: dict, text: str) -> bool:
    if not rules:
        return False
    def has(term: str) -> bool:
        term = term.lower()
        if term.startswith("re:"):
            return re.search(term[3:], text) is not None
        return term in text
    anys, alls, nones = rules.get("any", []), rules.get("all", []), rules.get("none", [])
    if not anys and not alls:
        return False
    if anys and not any(has(t) for t in anys):
        return False
    if alls and not all(has(t) for t in alls):
        return False
    return not any(has(t) for t in nones)


def classify(conn, subject_code: str | None, log) -> dict:
    pats = conn.execute(
        'SELECT p.id, p.rules, p."chapterId", s.code FROM "Pattern" p JOIN "Subject" s ON s.id=p."subjectId" '
        + ("WHERE s.code=%s" if subject_code else ""), (subject_code,) if subject_code else ()).fetchall()
    by_subj = defaultdict(list)
    for p in pats:
        by_subj[p["code"]].append(p)
    linked = 0
    for code, plist in by_subj.items():
        rows = conn.execute(
            'SELECT q.id, q.text, q.options::text AS opts, q."chapterId" FROM "Question" q JOIN "Subject" s ON s.id=q."subjectId" WHERE s.code=%s',
            (code,)).fetchall()
        conn.execute('DELETE FROM "QuestionPattern" qp USING "Question" q, "Subject" s WHERE qp."questionId"=q.id '
                     'AND q."subjectId"=s.id AND s.code=%s AND qp.origin=%s', (code, "rule"))
        batch = []
        for r in rows:
            text = " " + (r["text"] + " " + r["opts"]).lower() + " "
            for p in plist:
                if p["chapterId"] and r["chapterId"] and p["chapterId"] != r["chapterId"]:
                    # chapter-scoped patterns only match inside their chapter (unsorted OCR chapters excepted)
                    continue
                if _match(p["rules"] or {}, text):
                    batch.append((r["id"], p["id"]))
        with conn.cursor() as cur:
            cur.executemany('INSERT INTO "QuestionPattern"("questionId","patternId",origin,confidence) VALUES (%s,%s,\'rule\',0.7) '
                            'ON CONFLICT DO NOTHING', batch)
        linked += len(batch)
    conn.execute('UPDATE "Pattern" p SET frequency=(SELECT count(*) FROM "QuestionPattern" qp WHERE qp."patternId"=p.id), "updatedAt"=%s', (now(),))
    conn.commit()
    log(f"classified: {linked} question↔pattern links")
    return {"links": linked}


def dedupe(conn, log, threshold: float = 0.85) -> dict:
    rows = conn.execute('SELECT id, "subjectId", "contentHash", text, options::text AS opts, "createdAt" '
                        'FROM "Question" ORDER BY "createdAt", id').fetchall()
    conn.execute('UPDATE "Question" SET "duplicateOfId"=NULL, similarity=NULL')
    first_by_hash: dict[str, str] = {}
    exact = near = 0
    updates = []
    sh = {}
    index: dict[str, list[str]] = defaultdict(list)
    for r in rows:
        key = r["subjectId"] + r["contentHash"]
        if key in first_by_hash:
            updates.append((first_by_hash[key], 1.0, r["id"]))
            exact += 1
            continue
        first_by_hash[key] = r["id"]
        s = shingles(r["text"] + " " + r["opts"])
        sh[r["id"]] = (r["subjectId"], s)
        for g in s:
            index[g].append(r["id"])
    # near duplicates via inverted index of rare shingles
    seen = set()
    for qid, (subj, s) in sh.items():
        cand = defaultdict(int)
        for g in s:
            lst = index[g]
            if len(lst) > 40:
                continue
            for o in lst:
                if o != qid:
                    cand[o] += 1
        for o, c in cand.items():
            if c < 3 or (o, qid) in seen:
                continue
            seen.add((qid, o))
            os_, oset = sh[o]
            if os_ != subj:
                continue
            j = jaccard(s, oset)
            if j >= threshold:
                a, b = sorted([qid, o])  # stable: earlier id is canonical
                updates.append((a, round(j, 3), b))
                near += 1
    with conn.cursor() as cur:
        cur.executemany('UPDATE "Question" SET "duplicateOfId"=%s, similarity=%s WHERE id=%s AND "duplicateOfId" IS NULL', updates)
    conn.commit()
    log(f"dedupe: {exact} exact duplicates, {near} near-duplicates (kept, linked)")
    return {"exact": exact, "near": near}


def norm(s: str) -> str:
    return norm_for_hash(s)
