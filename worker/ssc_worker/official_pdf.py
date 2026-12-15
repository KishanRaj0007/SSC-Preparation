"""Import questions from bilingual "SSC CGL ... Official Paper (Held On: ...)" PDFs.

These PDFs (one per shift, all four sections, English + Hindi) print every
question as English text, the Hindi text, options "A) English / Hindi" and a
"Correct Answer: X" line. Their keys were checked against the official keys
already in the bank for 2025 (3,271 of 3,273 agree), so the key is stored as
EXTERNAL (third-party copy of SSC's key), never as VERIFIED.

Only the sections asked for are written (e.g. GA, which the bank lacks for
2019+). The chapter is assigned from the most similar existing questions of
that subject (TF-IDF nearest neighbours), never invented.
"""
from __future__ import annotations

import math
import re
from collections import Counter, defaultdict
from datetime import date, datetime, timezone
from pathlib import Path

from .textutil import content_hash, norm_for_hash

DEV = re.compile(r"[ऀ-ॿ]")
MON = {"jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6, "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12}
# order of sections in a CGL Tier-I paper, 25 questions each
TIER1_SECTIONS = [("REASONING", "R"), ("GA", "G"), ("MATH", "M"), ("ENGLISH", "E")]
NEEDS_FIGURE = re.compile(r"\b(figure|image|picture|map|graph|diagram|shown below|given below table|following table)\b", re.I)
STOP = set(("the of a an and in to is which following was by for as on with from at are its be that this it or who what "
             "statement statements correct incorrect consider regarding only both neither nor true false explanation "
             "assertion reason pairs pair matched correctly given select options option none all these above about "
             "identify known one two three not best describes describe main primary also has have had were been").split())

# high-precision keyword rules tried before the nearest-neighbour vote (GA chapter slugs)
GA_RULES = [
    ("computer-it", r"\b(computer|software|ms[- ]?(word|excel|office|powerpoint)|spreadsheet|cpu|keyboard shortcut|ctrl\s*\+|bytes?|random access memory|read[- ]only memory|operating system|web ?browser|e-?mail|url|html|internet)\b"),
    ("sports", r"\b(olympics?|paralympics?|world cup|trophy|championships?|tournament|badminton|cricket|football|hockey|tennis|chess|wrestl\w*|athlet\w*|boxing|kabaddi|grand slam|national games|khelo india|stadium|medals?|sportsperson)\b"),
    ("honours-awards", r"\b(padma (shri|bhushan|vibhushan)|bharat ratna|awards?|prize|nobel|conferred|honoured|jnanpith|dadasaheb)\b"),
    ("books-authors", r"\b(book|author|wrote|written by|autobiography|novel|memoir)\b"),
    ("indian-art-culture", r"\b(dances?|dancer|folk|classical music|gharana|r[aā]gas?|svaras?|musical instrument|painting|temples?|school of art|architectur\w*|sculptur\w*|puppet\w*|festival|weaving|handicraft|gi tag|theatre)\b"),
    ("uno-other-international-national-organisation", r"\b(united nations|unesco|unicef|imf|world bank|wto|brics|saarc|asean|g20|g7|nato|sco|headquarter\w*|world health organi[sz]ation)\b"),
    ("important-decades-years-days", r"\b(observed|celebrated) (on|every)|\bday is (observed|celebrated)|international day|national day"),
]
CURRENT = re.compile(r"\b(202[3-7])\b")
INTL = re.compile(r"\b(international|world|global|summit|countr(y|ies)|bilateral|foreign)\b", re.I)


def parse_name(path: Path) -> tuple[date, int] | None:
    m = re.search(r"(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})\s+Shift\s+(\d)", path.name)
    if not m or m.group(2)[:3].lower() not in MON:
        return None
    return date(int(m.group(3)), MON[m.group(2)[:3].lower()], int(m.group(1))), int(m.group(4))


def _english(s: str) -> str:
    """Keep the English part of 'English / हिंदी' (option text)."""
    s = re.sub(r"\s+", " ", s).strip()
    if " / " in s:
        head, _, tail = s.rpartition(" / ")
        if DEV.search(tail) or not tail.strip() or tail.strip() == head.strip():
            s = head
    return DEV.sub("", s).strip() if DEV.search(s) else s


def parse_pdf(path: Path) -> list[dict]:
    import fitz  # PyMuPDF

    doc = fitz.open(str(path))
    text = "\n".join(p.get_text() for p in doc)
    parts = re.split(r"^Correct Answer\s*:\s*([A-D])\s*$", text, flags=re.M)
    out = []
    for i in range(0, len(parts) - 1, 2):
        lines = [l for l in parts[i].split("\n") if l.strip() and not re.fullmatch(r"\s*Q\d+\.\s*", l)]
        # options: last 'A)'..'D)' run
        idx = {}
        for j, l in enumerate(lines):
            m = re.match(r"\s*([A-D])\)\s?", l)
            if m:
                idx[m.group(1)] = j
        issues = []
        if sorted(idx) != ["A", "B", "C", "D"] or not idx["A"] < idx["B"] < idx["C"] < idx["D"]:
            out.append({"text": "", "options": [], "key": parts[i + 1], "issues": ["options not found"]})
            continue
        body = lines[: idx["A"]]
        # drop page furniture left over from previous question / page breaks
        stem = []
        for l in body:
            if DEV.search(l):
                break
            stem.append(l.strip())
        stem_txt = re.sub(r"\s+", " ", " ".join(stem)).strip()
        stem_txt = re.sub(r"^(?:Q\d+\.\s*)+", "", stem_txt)
        opts = []
        bounds = [idx["A"], idx["B"], idx["C"], idx["D"], len(lines)]
        for k, letter in enumerate("ABCD"):
            chunk = " ".join(lines[bounds[k]: bounds[k + 1]])
            chunk = re.sub(r"^\s*[A-D]\)\s?", "", chunk)
            chunk = re.sub(r"(?:\s*Q\d+\.)+\s*", " ", chunk)
            opts.append({"key": str(k + 1), "text": _english(chunk)})
        if not stem_txt:
            issues.append("question text empty")
        if any(not o["text"] for o in opts):
            issues.append("an option is empty")
        if len({o["text"].lower() for o in opts}) < 4:
            issues.append("two options are identical")
        if NEEDS_FIGURE.search(stem_txt):
            issues.append("may refer to a figure/table not captured")
        out.append({"text": stem_txt, "options": opts, "key": str("ABCD".index(parts[i + 1]) + 1), "issues": issues})
    return out


# ---------- chapter by nearest neighbours ----------

def _toks(s: str) -> list[str]:
    return [t for t in re.findall(r"[a-z][a-z0-9]+|\d{3,4}", s.lower()) if t not in STOP]


class ChapterKNN:
    def __init__(self, rows: list[tuple[str, str]], k: int = 7):
        self.k = k
        self.docs = []
        df = Counter()
        for chap, txt in rows:
            tf = Counter(_toks(txt))
            if tf:
                self.docs.append((chap, tf))
                df.update(tf.keys())
        n = len(self.docs)
        self.idf = {t: math.log((n + 1) / (c + 1)) + 1 for t, c in df.items()}
        self.vecs = []
        self.inv = defaultdict(list)
        for d, (chap, tf) in enumerate(self.docs):
            v = {t: c * self.idf[t] for t, c in tf.items()}
            norm = math.sqrt(sum(x * x for x in v.values())) or 1
            v = {t: x / norm for t, x in v.items()}
            self.vecs.append(v)
            for t in v:
                self.inv[t].append(d)

    def predict(self, txt: str) -> tuple[str | None, float]:
        tf = Counter(_toks(txt))
        v = {t: c * self.idf.get(t, 3.0) for t, c in tf.items()}
        norm = math.sqrt(sum(x * x for x in v.values())) or 1
        score = defaultdict(float)
        for t, x in v.items():
            for d in self.inv.get(t, ()):
                score[d] += x / norm * self.vecs[d][t]
        top = sorted(score.items(), key=lambda kv: -kv[1])[: self.k]
        if not top:
            return None, 0.0
        vote = defaultdict(float)
        for d, s in top:
            vote[self.docs[d][0]] += s
        chap, s = max(vote.items(), key=lambda kv: kv[1])
        return chap, s / (sum(vote.values()) or 1)


def ga_rule(txt: str) -> str | None:
    t = txt.lower()
    for slug, rx in GA_RULES:
        if re.search(rx, t):
            return slug
    if CURRENT.search(t):
        return "international-events" if INTL.search(t) else "national-events"
    return None


def run_import(conn, folder: Path, subjects: list[str], log, dry_run: bool = False) -> dict:
    from .db import jdump, new_id, now

    want = {code: letter for code, letter in TIER1_SECTIONS if code in subjects}
    sids = {r["code"]: r["id"] for r in conn.execute('SELECT id, code FROM "Subject"').fetchall()}
    knn = {}
    for subj in want:
        rows = conn.execute('SELECT "chapterId", text, options::text AS o FROM "Question" q '
                            'WHERE "subjectId"=%s AND "chapterId" IS NOT NULL', (sids[subj],)).fetchall()
        knn[subj] = ChapterKNN([(r["chapterId"], r["text"] + " " + r["o"]) for r in rows])
    slug_id = {(r["code"], r["slug"]): r["id"] for r in conn.execute(
        'SELECT c.id, c.slug, s.code FROM "Chapter" c JOIN "Subject" s ON s.id=c."subjectId"').fetchall()}
    existing = {r["code"] for r in conn.execute('SELECT code FROM "Question" WHERE code LIKE %s', ("CGL1-%",)).fetchall()}
    # reuse the paper label the bank already has for this shift, so all sections group as one paper
    labels = {(r["d"].date(), r["s"]): r["raw"] for r in conn.execute(
        'SELECT DISTINCT "examDate" d, "examShift" s, "examRaw" raw FROM "Question" '
        'WHERE "examTier"=1 AND "examDate" IS NOT NULL AND "examRaw" IS NOT NULL AND "sourceSection"=%s',
        ("dataset:ssc-all-exam",)).fetchall()}
    stats, flags, papers, batch = Counter(), Counter(), [], []
    today = datetime.now(timezone.utc).date().isoformat()
    for f in sorted(folder.glob("*.pdf")):
        if "official paper" not in f.name.lower():
            log(f"skip (not an Official Paper file): {f.name}")
            stats["skipped files"] += 1
            continue
        meta = parse_name(f)
        if not meta:
            log(f"skip (no date/shift in name): {f.name}")
            stats["skipped files"] += 1
            continue
        held, shift = meta
        qs = parse_pdf(f)
        if len(qs) != 100:
            log(f"REJECT {f.name}: {len(qs)} questions, expected 100")
            stats["rejected files"] += 1
            continue
        papers.append(f.name)
        raw = labels.get((held, f"Shift {shift}")) or f"SSC CGL {held.year} (Held On: {held.day} {held.strftime('%b')}, {held.year} Shift {shift})"
        for s_i, (subj, letter) in enumerate(TIER1_SECTIONS):
            if subj not in want:
                continue
            for n in range(1, 26):
                q = qs[s_i * 25 + n - 1]
                code = f"CGL1-{held:%Y%m%d}-S{shift}-{letter}{n:02d}"
                if code in existing:
                    stats["already in bank"] += 1
                    continue
                full = q["text"] + " " + " ".join(o["text"] for o in q["options"])
                rule = ga_rule(full) if subj == "GA" else None
                if rule and (subj, rule) in slug_id:
                    chap, conf = slug_id[(subj, rule)], 1.0
                else:
                    chap, conf = knn[subj].predict(full)
                issues = list(q["issues"])
                text_status = "NEEDS_REVIEW" if issues else "EXTRACTED"
                for x in issues:
                    flags[x] += 1
                stats[("review" if issues else "ok")] += 1
                batch.append(dict(
                    id=new_id(), code=code, subject=sids[subj], number=s_i * 25 + n, chapter=chap, conf=round(conf, 2),
                    text=q["text"], options=q["options"], key=q["key"], raw=raw,
                    name=f"SSC CGL {held.year} Tier-I", date=held, year=held.year, shift=f"Shift {shift}",
                    text_status=text_status, review="; ".join(issues) or None,
                    ref={"title": f"{f.name} · Q{s_i * 25 + n}", "checkedAt": today,
                         "note": "Imported from a bilingual 'Official Paper' PDF of this shift. Answer key as printed "
                                 "there; for 2025 these keys matched the official keys in the bank on 3,271 of 3,273 questions."}))
    log(f"{len(papers)} papers parsed, {len(batch)} new questions; " + ", ".join(f"{k}={v}" for k, v in stats.items()))
    if flags:
        log("flags: " + ", ".join(f"{k}={v}" for k, v in flags.most_common()))
    if dry_run:
        return {"papers": papers, "batch": batch, "stats": stats, "flags": flags}
    ts = now()
    rows = [(b["id"], b["code"], b["subject"], "pdf:official-paper", b["number"], b["chapter"], b["text"], jdump(b["options"]),
             b["key"], b["raw"], b["name"], b["date"], b["year"], b["shift"], b["text_status"], b["text_status"],
             "EXTERNAL", "MISSING", "EXTRACTED", b["review"], jdump([b["ref"]]),
             content_hash(b["text"], [o["text"] for o in b["options"]]), norm_for_hash(b["text"])[:2000], 1, ts)
            for b in batch]
    with conn.cursor() as cur:
        cur.executemany(
            '''INSERT INTO "Question"(id, code, "subjectId", "sourceSection", "bookNumber", "chapterId", text, options,
                 "correctKey", "examRaw", "examName", "examDate", "examYear", "examShift", "textStatus", "optionsStatus",
                 "answerStatus", "solutionStatus", "sourceStatus", "reviewNote", "externalRefs", "contentHash", "normText",
                 "examTier", "updatedAt")
               VALUES (%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s,%s,%s,%s)
               ON CONFLICT (code) DO NOTHING''', rows)
    conn.commit()
    log(f"inserted {len(rows)} questions")
    return {"papers": papers, "batch": batch, "stats": stats, "flags": flags}
