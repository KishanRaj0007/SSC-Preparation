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
        if term.startswith("q:"):  # the question only, not its options
            return re.search(term[2:], text.split('[{"key"', 1)[0]) is not None
        return term in text
    anys, alls, nones = rules.get("any", []), rules.get("all", []), rules.get("none", [])
    if not anys and not alls:
        return False
    if anys and not any(has(t) for t in anys):
        return False
    if alls and not all(has(t) for t in alls):
        return False
    return not any(has(t) for t in nones)


def match_text(text: str, opts: str, norm: str | None) -> str:
    """What the rules see: lower-cased question + options, or the text behind a picture-only question."""
    body = (text or "") + " " + (opts or "")
    if (text or "").lstrip().startswith("![") and norm and not norm.startswith("api files"):
        if not norm.startswith("question as printed"):
            body = norm
    return " " + body.lower() + " "


class Ranker:
    """Picks the ONE ranked sub-pattern (rules.seq) of a question. Candidates are tried in this order:
      0. rules.first      - decisive wording ("mirror image"); tried whatever chapter the question is in
      1. own chapter      - the chapter's list
      2. rules.chapters   - patterns that also accept this neighbouring chapter
      3. rules.wide       - content rules safe enough to pull a question out of a wrongly guessed chapter
      4. rules.fallback   - the chapter's catch-all bucket: takes whatever is left, its own rules aside
    Stages 0 and 3 apply only to exam-paper questions, whose chapter was guessed on import; a book question
    keeps the chapter its book gives it. Every pattern is a dict with id, chapter, rules."""

    def __init__(self, patterns: list[dict]):
        ranked = sorted((p for p in patterns if "seq" in (p["rules"] or {})), key=lambda p: p["rules"]["seq"])
        self.first = [p for p in ranked if p["rules"].get("first")]
        self.wide = [p for p in ranked if p["rules"].get("wide")]
        self.own, self.extra, self.last = defaultdict(list), defaultdict(list), defaultdict(list)
        for p in ranked:
            (self.last if p["rules"].get("fallback") else self.own)[p["chapter"]].append(p)
            for s in p["rules"].get("chapters", []):
                self.extra[s].append(p)

    def pick(self, chapter, text: str, movable: bool):
        stages = [self.first if movable else [], self.own.get(chapter, []), self.extra.get(chapter, []),
                  self.wide if movable else []]
        return next((p for st in stages for p in st if _match(p["rules"], text)), next(iter(self.last.get(chapter, [])), None))


def classify(conn, subject_code: str | None, log) -> dict:
    pats = conn.execute(
        'SELECT p.id, p.rules, p."chapterId", p."parentId", s.code FROM "Pattern" p JOIN "Subject" s ON s.id=p."subjectId" '
        + ("WHERE s.code=%s" if subject_code else ""), (subject_code,) if subject_code else ()).fetchall()
    by_subj = defaultdict(list)
    for p in pats:
        by_subj[p["code"]].append(p)
    linked = 0
    for code, plist in by_subj.items():
        rows = conn.execute(
            'SELECT q.id, q.text, q.options::text AS opts, q."chapterId", q."normText", q."sourceSection" FROM "Question" q '
            'JOIN "Subject" s ON s.id=q."subjectId" WHERE s.code=%s',
            (code,)).fetchall()
        conn.execute('DELETE FROM "QuestionPattern" qp USING "Question" q, "Subject" s WHERE qp."questionId"=q.id '
                     'AND q."subjectId"=s.id AND s.code=%s AND qp.origin=%s', (code, "rule"))
        # Ranked sub-patterns (rules.seq): a question gets exactly one (see Ranker) plus that sub-pattern's parent.
        # Unranked patterns keep the original behaviour: every matching pattern is linked.
        chapters = {c["id"]: c["slug"] for c in conn.execute(
            'SELECT c.id, c.slug FROM "Chapter" c JOIN "Subject" s ON s.id=c."subjectId" WHERE s.code=%s', (code,)).fetchall()}
        plain = [p for p in plist if "seq" not in (p["rules"] or {})]
        ranker = Ranker([{**p, "chapter": chapters.get(p["chapterId"])} for p in plist])
        # questions settled one by one (origin 'manual', or 'model' for GA: notes_build/patterns/ga_tags.py) keep those tags
        manual = {x["questionId"] for x in conn.execute(
            'SELECT DISTINCT qp."questionId" FROM "QuestionPattern" qp JOIN "Question" q ON q.id=qp."questionId" '
            'JOIN "Subject" s ON s.id=q."subjectId" WHERE s.code=%s AND qp.origin IN (%s, %s)', (code, "manual", "model")).fetchall()}
        batch, moves = [], []
        for r in rows:
            if r["id"] in manual:
                continue
            text = match_text(r["text"], r["opts"], r["normText"])
            hit = ranker.pick(chapters.get(r["chapterId"]), text, r["sourceSection"] in PAPER_SOURCES)
            chapter = r["chapterId"]
            if hit and hit["chapterId"] != chapter and (hit["rules"].get("first") or hit["rules"].get("wide")):
                chapter = hit["chapterId"]  # the wording settles the chapter: file the question there
                moves.append((chapter, r["id"]))
            if hit:
                batch.append((r["id"], hit["id"]))
                if hit["parentId"]:
                    batch.append((r["id"], hit["parentId"]))
            for p in plain:
                if p["chapterId"] and chapter and p["chapterId"] != chapter:
                    # chapter-scoped patterns only match inside their chapter (unsorted OCR chapters excepted)
                    continue
                if _match(p["rules"] or {}, text):
                    batch.append((r["id"], p["id"]))
        with conn.cursor() as cur:
            cur.executemany('INSERT INTO "QuestionPattern"("questionId","patternId",origin,confidence) VALUES (%s,%s,\'rule\',0.7) '
                            'ON CONFLICT DO NOTHING', batch)
            if moves:
                cur.executemany('UPDATE "Question" SET "chapterId"=%s WHERE id=%s', moves)
                log(f"{code}: {len(moves)} questions moved to the chapter their wording belongs to")
        linked += len(batch)
    conn.execute('UPDATE "Pattern" p SET frequency=(SELECT count(*) FROM "QuestionPattern" qp WHERE qp."patternId"=p.id), "updatedAt"=%s', (now(),))
    conn.commit()
    log(f"classified: {linked} question↔pattern links")
    return {"links": linked}


PAPER_SOURCES = ("dataset:ssc-all-exam", "pdf:official-paper")
_PICTURE = re.compile(r"!\[[^\]]*\]\([^)]*\)")


def _comparable(r) -> str:
    """Words to compare for near copies. A picture-only question is compared on the text read from the PDF behind
    the picture; any other question with a picture is left out (its file paths look alike, its words may match)."""
    if r["text"].lstrip().startswith("![") and r.get("normText") and not r["normText"].startswith("api files"):
        return r["normText"]
    if "![" in r["text"] or "![" in r["opts"]:
        return ""  # a figure question: its pictures, not its words, tell two of them apart
    return r["text"] + " " + r["opts"]


def dedupe(conn, log, threshold: float = 0.85) -> dict:
    # the copy that is kept: a question from an exam paper (dataset or official PDF) before a book's copy of it
    rows = conn.execute('SELECT id, "subjectId", "contentHash", text, options::text AS opts, "createdAt", "examRaw", "normText" '
                        'FROM "Question" ORDER BY CASE WHEN "sourceSection" IN (%s, %s) THEN 0 ELSE 1 END, "createdAt", id',
                        PAPER_SOURCES).fetchall()
    rank = {r["id"]: i for i, r in enumerate(rows)}
    # two questions of the same paper are never copies of each other (e.g. the blanks of one cloze passage)
    paper = {r["id"]: r["examRaw"] for r in rows}
    same_paper = lambda a, b: paper[a] is not None and paper[a] == paper[b]  # noqa: E731
    conn.execute('UPDATE "Question" SET "duplicateOfId"=NULL, similarity=NULL')
    first_by_hash: dict[str, str] = {}
    exact = near = 0
    updates = []
    sh = {}
    index: dict[str, list[str]] = defaultdict(list)
    for r in rows:
        key = r["subjectId"] + r["contentHash"]
        if key in first_by_hash and not same_paper(first_by_hash[key], r["id"]):
            updates.append((first_by_hash[key], 1.0, r["id"]))
            exact += 1
            continue
        first_by_hash[key] = r["id"]
        s = shingles(_comparable(r))
        if len(s) < 4:
            continue  # too little text (e.g. a figure question) to judge a near copy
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
            if os_ != subj or same_paper(qid, o):
                continue
            j = jaccard(s, oset)
            if j >= threshold:
                a, b = sorted([qid, o], key=rank.get)  # the paper question (or the earlier one) is kept
                updates.append((a, round(j, 3), b))
                near += 1
    with conn.cursor() as cur:
        cur.executemany('UPDATE "Question" SET "duplicateOfId"=%s, similarity=%s WHERE id=%s AND "duplicateOfId" IS NULL', updates)
    conn.commit()
    log(f"dedupe: {exact} exact duplicates, {near} near-duplicates (kept, linked)")
    borrowed = borrow_from_copies(conn)
    log(f"dedupe: {borrowed} paper questions took the explanation (and GA chapter) of an identical book copy")
    return {"exact": exact, "near": near, "borrowed": borrowed}


def borrow_from_copies(conn) -> int:
    """A paper question with no explanation takes the one from an identical book copy linked to it, when both give
    the same answer text. For GA it also takes the book's chapter, which was filed by hand."""
    rows = conn.execute(
        'SELECT q.id, d.solution, d."solutionOrigin", d."solutionStatus", d."chapterId", d.code, s.code::text AS subj, '
        'EXISTS(SELECT 1 FROM "QuestionPattern" qp WHERE qp."questionId"=q.id AND qp.origin IN (\'manual\', \'model\')) AS settled, '
        'q.options::text AS qo, q."correctKey" AS qk, d.options::text AS dopts, d."correctKey" AS dk '
        'FROM "Question" q JOIN "Question" d ON d."duplicateOfId"=q.id AND d.similarity=1.0 '
        'JOIN "Subject" s ON s.id=q."subjectId" '
        'WHERE q."sourceSection" IN (%s, %s) AND (q.solution IS NULL OR q.solution=%s) '
        'AND d.solution IS NOT NULL AND d.solution<>%s ORDER BY d."createdAt"', (*PAPER_SOURCES, "", "")).fetchall()
    import json
    answer = lambda opts, k: next((norm_for_hash(o["text"]) for o in json.loads(opts) if o["key"] == k), None)  # noqa: E731
    done = set()
    with conn.cursor() as cur:
        for r in rows:
            if r["id"] in done or not r["qk"] or answer(r["qo"], r["qk"]) != answer(r["dopts"], r["dk"]):
                continue
            done.add(r["id"])
            cur.execute('UPDATE "Question" SET solution=%s, "solutionOrigin"=%s, "solutionStatus"=%s, '
                        '"chapterId"=CASE WHEN %s AND %s::text IS NOT NULL THEN %s ELSE "chapterId" END, '
                        '"externalRefs"="externalRefs" || %s::jsonb WHERE id=%s',
                        (r["solution"], r["solutionOrigin"], r["solutionStatus"], r["subj"] == "GA" and not r["settled"], r["chapterId"],
                         r["chapterId"], json.dumps([{"title": f"Explanation from the identical book question {r['code']}",
                                                      "checkedAt": now().date().isoformat()}]), r["id"]))
    conn.commit()
    return len(done)


def norm(s: str) -> str:
    return norm_for_hash(s)
