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


LETTER = {"REASONING": "R", "GA": "G", "MATH": "M", "ENGLISH": "E", "COMPUTER": "C"}
NOTE_BILINGUAL = ("Imported from a bilingual 'Official Paper' PDF of this shift. Answer key as printed there; for 2025 "
                  "these keys matched the official keys in the bank on 3,271 of 3,273 questions.")
NOTE_SHEET = ("Imported from SSC's response sheet for this paper; the answer is the option SSC marks green. For 2023-24 "
              "these keys matched the bank's keys on 2,938 of 2,968 questions.")


def _file_meta(f: Path, conn) -> tuple[date, str | None] | None:
    """Exam date and shift from the file name; a name without a year is resolved from the bank (same tier, day, month)."""
    m = re.search(r"(\d{1,2})[\s_-]+([A-Za-z]+),?[\s_-]+(\d{4})(?:\s+Shift\s+(\d))?", f.name)
    if m and m.group(2)[:3].lower() in MON:
        return date(int(m.group(3)), MON[m.group(2)[:3].lower()], int(m.group(1))), m.group(4)
    m = re.match(r"(\d{1,2})-([A-Za-z]+)-Paper-I-", f.name)
    if m and m.group(2)[:3].lower() in MON:
        rows = conn.execute('SELECT DISTINCT "examDate"::date d FROM "Question" WHERE "examTier"=2 AND '
                            'extract(day FROM "examDate")=%s AND extract(month FROM "examDate")=%s',
                            (int(m.group(1)), MON[m.group(2)[:3].lower()])).fetchall()
        if len(rows) == 1:
            return rows[0]["d"], None
    return None


def run_import(conn, folder: Path, subjects: list[str], log, dry_run: bool = False) -> dict:
    """Import the requested sections from every shift PDF in `folder`.

    Two layouts are read: bilingual 'Official Paper' PDFs ("Correct Answer: X") and SSC response sheets
    (right option in green). A paper is imported only when every section has its full count.
    """
    import fitz
    from .db import jdump, new_id, now

    sids = {r["code"]: r["id"] for r in conn.execute('SELECT id, code FROM "Subject"').fetchall()}
    knn = {}
    for subj in subjects:
        rows = conn.execute('SELECT "chapterId", text, options::text AS o FROM "Question" q '
                            'WHERE "subjectId"=%s AND "chapterId" IS NOT NULL', (sids[subj],)).fetchall()
        knn[subj] = ChapterKNN([(r["chapterId"], r["text"] + " " + r["o"]) for r in rows])
    slug_id = {(r["code"], r["slug"]): r["id"] for r in conn.execute(
        'SELECT c.id, c.slug, s.code FROM "Chapter" c JOIN "Subject" s ON s.id=c."subjectId"').fetchall()}
    existing = {r["code"] for r in conn.execute('SELECT code FROM "Question" WHERE code LIKE %s', ("CGL%",)).fetchall()}
    # reuse the paper label the bank already has, so all sections of a paper group together
    labels = {(r["t"], r["d"].date(), r["s"]): r["raw"] for r in conn.execute(
        'SELECT DISTINCT "examTier" t, "examDate" d, "examShift" s, "examRaw" raw FROM "Question" '
        'WHERE "examDate" IS NOT NULL AND "examRaw" IS NOT NULL AND "sourceSection"=%s',
        ("dataset:ssc-all-exam",)).fetchall()}
    names = {(r["t"], r["d"].date(), r["s"]): r["n"] for r in conn.execute(
        'SELECT DISTINCT "examTier" t, "examDate" d, "examShift" s, "examName" n FROM "Question" '
        'WHERE "examDate" IS NOT NULL AND "examName" IS NOT NULL AND "sourceSection"=%s',
        ("dataset:ssc-all-exam",)).fetchall()}
    from .storage import Storage

    store = None if dry_run else Storage()
    stats, flags, papers, batch, done = Counter(), Counter(), [], [], set()
    today = datetime.now(timezone.utc).date().isoformat()
    for f in sorted(folder.glob("*.pdf")):
        meta = _file_meta(f, conn)
        if not meta:
            log(f"skip (no date in name, or date not unique in bank): {f.name}")
            stats["skipped files"] += 1
            continue
        held, shift = meta
        text = "\n".join(p.get_text() for p in fitz.open(str(f)))
        if re.search(r"^Correct Answer\s*:", text, re.M):
            if "official paper" not in f.name.lower():
                log(f"skip (recreated paper, not an Official Paper file): {f.name}")
                stats["skipped files"] += 1
                continue
            qs = parse_pdf(f)
            if len(qs) != 100:
                log(f"REJECT {f.name}: {len(qs)} questions, expected 100")
                stats["rejected files"] += 1
                continue
            for i, q in enumerate(qs):
                q["section"], q["n"] = TIER1_SECTIONS[i // 25][0], i % 25 + 1
            tier, note = 1, NOTE_BILINGUAL
        else:
            qs = parse_sheet(f)
            sheet_doc = fitz.open(str(f))
            got = Counter(q["section"] for q in qs)
            tier = 2 if got.get("COMPUTER") else 1
            expect = {"GA": 25, "MATH": 30, "REASONING": 30, "ENGLISH": 45, "COMPUTER": 20} if tier == 2 else \
                     {"GA": 25, "MATH": 25, "REASONING": 25, "ENGLISH": 25}
            if not qs or None in got:
                log(f"REJECT {f.name}: {len(qs)} questions found (image pages need OCR, or not a Paper-I sheet)")
                stats["rejected files"] += 1
                continue
            short = [s for s in subjects if got.get(s, 0) != expect.get(s)]
            if short:
                log(f"REJECT {f.name}: section counts {dict(got)}")
                stats["rejected files"] += 1
                continue
            note = NOTE_SHEET
        else_doc = sheet_doc if note is NOTE_SHEET else None
        sh = f"Shift {shift}" if shift else None
        if (tier, held, sh) in done:
            log(f"skip (same paper as another file): {f.name}")
            stats["duplicate files"] += 1
            continue
        done.add((tier, held, sh))
        papers.append(f.name)
        roman = "II" if tier == 2 else "I"
        raw = labels.get((tier, held, sh)) or f"SSC CGL {held.year} Tier-{roman} (Held On: {held.day} {held.strftime('%b')}, {held.year}{' ' + sh if sh else ''})"
        exam_name = names.get((tier, held, sh)) or f"SSC CGL {held.year} Tier-{roman}"
        pos = Counter()
        for q in qs:
            subj = q["section"]
            pos[subj] += 1
            if subj not in subjects:
                continue
            n = q.get("n") if tier == 1 and note is NOTE_BILINGUAL else pos[subj]
            code = f"CGL{tier}-{held:%Y%m%d}{'-S' + shift if shift else ''}-{LETTER[subj]}{n:02d}"
            if code in existing:
                stats["already in bank"] += 1
                continue
            if not q["key"]:
                stats["no key (skipped)"] += 1
                continue
            full = q["text"] + " " + " ".join(o["text"] for o in q["options"])
            rule = ga_rule(full) if subj == "GA" else None
            if rule and (subj, rule) in slug_id:
                chap, conf = slug_id[(subj, rule)], 1.0
            else:
                chap, conf = knn[subj].predict(full)
            issues = list(q["issues"])
            text, options, has_fig = q["text"], [dict(o) for o in q["options"]], False
            if else_doc is not None and issues:
                stem_png, opt_png = crop_figures(else_doc, q)
                base = f"ext/cgl-pdf/{code}"
                if stem_png:
                    if store:
                        store.put_bytes(base + ".png", stem_png, "image/png")
                    text = (text + "\n\n" if text else "") + f"![question as printed](/api/files/{base}.png)"
                    has_fig = True
                for o in options:
                    if o["key"] in opt_png:
                        if store:
                            store.put_bytes(f"{base}-o{o['key']}.png", opt_png[o["key"]], "image/png")
                        o["text"] = f"![option {o['key']}](/api/files/{base}-o{o['key']}.png)"
                        has_fig = True
                fixed = {"question text empty", "may refer to a figure/table not captured"} if stem_png else set()
                if all(o["text"] for o in options):
                    fixed.add("option is a figure (not captured)")
                issues = [x for x in issues if x not in fixed]
                if has_fig:
                    stats["figures cropped"] += 1
            for x in issues:
                flags[x] += 1
            stats["review" if issues else "ok"] += 1
            batch.append(dict(
                id=new_id(), code=code, subject=sids[subj], number=n, chapter=chap, conf=round(conf, 2),
                text=text, options=options, key=q["key"], has_fig=has_fig, raw=raw, name=exam_name, date=held,
                year=held.year, shift=sh, tier=tier, text_status="NEEDS_REVIEW" if issues else "EXTRACTED",
                review="; ".join(issues + (["question or options shown as pictures cropped from the PDF"] if has_fig else [])) or None,
                ref={"title": f"{f.name} · {subj} Q{n}", "checkedAt": today, "note": note}))
    log(f"{len(papers)} papers parsed, {len(batch)} new questions; " + ", ".join(f"{k}={v}" for k, v in stats.items()))
    if flags:
        log("flags: " + ", ".join(f"{k}={v}" for k, v in flags.most_common()))
    if dry_run:
        return {"papers": papers, "batch": batch, "stats": stats, "flags": flags}
    ts = now()
    rows = [(b["id"], b["code"], b["subject"], "pdf:official-paper", b["number"], b["chapter"], b["text"], jdump(b["options"]),
             b["key"], b["raw"], b["name"], b["date"], b["year"], b["shift"], b["text_status"], b["text_status"],
             "EXTERNAL", "MISSING", "EXTRACTED", b["review"], jdump([b["ref"]]),
             content_hash(b["text"], [o["text"] for o in b["options"]]), norm_for_hash(b["text"])[:2000], b["tier"],
             b.get("has_fig", False), ts)
            for b in batch]
    with conn.cursor() as cur:
        cur.executemany(
            '''INSERT INTO "Question"(id, code, "subjectId", "sourceSection", "bookNumber", "chapterId", text, options,
                 "correctKey", "examRaw", "examName", "examDate", "examYear", "examShift", "textStatus", "optionsStatus",
                 "answerStatus", "solutionStatus", "sourceStatus", "reviewNote", "externalRefs", "contentHash", "normText",
                 "examTier", "hasDiagram", "updatedAt")
               VALUES (%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s,%s,%s,%s,%s)
               ON CONFLICT (code) DO NOTHING''', rows)
    conn.commit()
    log(f"inserted {len(rows)} questions")
    return {"papers": papers, "batch": batch, "stats": stats, "flags": flags}


# ---------- SSC response-sheet layout ("Q.n ... Ans 1. .. 4." with the right option in green) ----------

SECTION_SUBJECT = [
    (re.compile(r"general awareness", re.I), "GA"),
    (re.compile(r"reasoning|general intelligence", re.I), "REASONING"),
    (re.compile(r"quantitative|mathematical", re.I), "MATH"),
    (re.compile(r"english", re.I), "ENGLISH"),
    (re.compile(r"computer", re.I), "COMPUTER"),
]
GREEN = 0x40C64B
_SKIP = re.compile(r"^(Question ID|Option \d ID|Status|Chosen Option|Section\s*:|https?://|Enroll|For\s*375|Combined Graduate|Roll Number|Candidate Name|Test Center|Test Date|Test Time|Subject)", re.I)


def _is_green(color: int) -> bool:
    r, g, b = color >> 16 & 255, color >> 8 & 255, color & 255
    return g > 150 and r < 120 and b < 120


def parse_sheet(path: Path) -> list[dict]:
    """Questions from an SSC response sheet with sections, options and the green-marked key."""
    import fitz

    doc = fitz.open(str(path))
    out: list[dict] = []
    section = None
    cur = None
    mode = None
    for page in doc:
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                spans = [s for s in l["spans"] if s["text"].strip()]
                if not spans:
                    continue
                line = "".join(s["text"] for s in spans).strip()
                m = re.match(r"Section\s*:\s*(.+)", line, re.I)
                if m or re.fullmatch(r"(Module I{1,2}\s+)?(Mathematical Abilities|Reasoning and General Intelligence|English Language and Comprehension|General Awareness|Computer Knowledge Module|General Intelligence and Reasoning|Quantitative Aptitude|English Comprehension)", line, re.I):
                    name = m.group(1) if m else line
                    for rx, code in SECTION_SUBJECT:
                        if rx.search(name):
                            section = code
                            break
                    continue
                m = re.match(r"Q\.\s?(\d+)\s*(.*)", line)
                if m:
                    if cur is not None and "end" not in cur:
                        cur["end"] = (page.number, l["bbox"][1])
                    cur = {"n": int(m.group(1)), "section": section, "stem": [m.group(2)] if m.group(2) else [], "opts": {}, "green": [],
                           "page": page.number + 1, "geo": (page.number, l["bbox"][0], l["bbox"][1]), "og": {}, "xmax": l["bbox"][2]}
                    out.append(cur)
                    mode = "stem"
                    continue
                if cur is None:
                    continue
                cur["xmax"] = max(cur["xmax"], l["bbox"][2]) if mode != None else cur["xmax"]
                if _SKIP.match(line):
                    if line.lower().startswith("question id") and "end" not in cur:
                        cur["end"] = (page.number, l["bbox"][1])
                    mode = None if line.lower().startswith(("question id", "status", "chosen")) else mode
                    continue
                m = re.match(r"^(?:Ans\b)?\W*([1-4])\.\s?(.*)$", line)
                if m and (mode in ("opts", "stem") and (mode == "opts" or line.startswith("Ans") or m.group(1) == "1")):
                    k = m.group(1)
                    cur["opts"][k] = [m.group(2)]
                    lab = next((s for s in spans if re.search(r"[1-4]\.", s["text"])), spans[0])
                    cur.setdefault("stem_end", (page.number, l["bbox"][1]))
                    cur["og"][k] = (page.number, lab["bbox"][2], l["bbox"][1])
                    if _is_green(lab["color"]):
                        cur["green"].append(k)
                    mode = "opts"
                    cur["last"] = k
                    continue
                if line == "Ans":
                    cur.setdefault("stem_end", (page.number, l["bbox"][1]))
                    mode = "opts"
                    continue
                if mode == "stem":
                    cur["stem"].append(line)
                elif mode == "opts" and cur.get("last"):
                    cur["opts"][cur["last"]].append(line)
    # numbering restarts at 1 in every section: each run of numbers is one section, in the paper's order
    # (a section starts at a "1" that is followed by "2"; a stray "Q.1" mid-section is a misread number)
    runs: list[list[dict]] = []
    for i, q in enumerate(out):
        nxt = out[i + 1]["n"] if i + 1 < len(out) else 2
        if not runs or (q["n"] == 1 and nxt == 2 and len(runs[-1]) >= 15):
            runs.append([])
        runs[-1].append(q)
    order = {4: ["REASONING", "GA", "MATH", "ENGLISH"], 5: ["MATH", "REASONING", "ENGLISH", "GA", "COMPUTER"]}.get(len(runs))
    for i, run in enumerate(runs):
        for q in run:
            q["section"] = order[i] if order else None
    res = []
    for q in out:
        text = re.sub(r"\s+", " ", " ".join(q["stem"])).strip()
        opts = [{"key": k, "text": re.sub(r"\s+", " ", " ".join(q["opts"].get(k, []))).strip()} for k in "1234"]
        issues = []
        if len(q["green"]) != 1:
            issues.append("no single green-marked answer")
        if sorted(q["opts"]) != ["1", "2", "3", "4"]:
            issues.append("options not found")
        elif any(not o["text"] for o in opts):
            issues.append("option is a figure (not captured)")
        if not text:
            issues.append("question text empty")
        elif NEEDS_FIGURE.search(text):
            issues.append("may refer to a figure/table not captured")
        res.append({"n": q["n"], "section": q["section"], "text": text, "options": opts,
                    "key": q["green"][0] if len(q["green"]) == 1 else None, "issues": issues, "page": q["page"],
                    "geo": {"q": q["geo"], "stem_end": q.get("stem_end"), "opts": q["og"], "end": q.get("end"), "xmax": q["xmax"]}})
    return res


def _region(doc, pg: int, x0: float, y0: float, y1: float, xmax: float):
    """Rectangle on one page from (x0,y0) to y1, widened to any picture or drawing that starts inside it."""
    import fitz

    page = doc[pg]
    r = fitz.Rect(x0, y0, xmax, y1)
    for info in page.get_image_info():
        b = fitz.Rect(info["bbox"])
        if (b.y0 >= y0 - 2 and b.y1 <= y1 + 2 and b.x0 >= x0 - 2 and b.width > 8 and b.height > 8
                and b.width < page.rect.width * 0.7):
            r |= b
    for d in page.get_drawings():
        b = d["rect"]
        if b.y0 >= y0 - 2 and b.y1 <= y1 + 2 and b.x0 >= x0 - 2 and b.width < page.rect.width * 0.6:
            r |= b
    return r


def crop_figures(doc, q: dict) -> tuple[bytes | None, dict[str, bytes]]:
    """PNG of the question area (question number to 'Ans') and of any option given as a picture.

    Crops stop before the tick/cross marks and the option numbers, which carry the answer colour."""
    import fitz

    g = q["geo"]
    zoom = fitz.Matrix(2.5, 2.5)
    pg, qx, qy = g["q"]
    stem_png = None
    want_stem = not q["text"] or any("figure" in x for x in q["issues"])
    if want_stem:
        end = g["stem_end"]
        y1 = end[1] - 1 if end and end[0] == pg else doc[pg].rect.height - 60
        r = _region(doc, pg, qx - 2, qy - 2, y1, max(g["xmax"], qx + 300) + 4)
        if r.height > 6:
            stem_png = doc[pg].get_pixmap(matrix=zoom, clip=r).tobytes("png")
    opts = {}
    keys = sorted(g["opts"])
    empty = [k for k in keys if not next(o["text"] for o in q["options"] if o["key"] == k)]
    if empty:
        # each picture belongs to the option label nearest its vertical centre (same page, right of the label)
        pics: dict[str, fitz.Rect] = {}
        for k in keys:
            opg, ox, oy = g["opts"][k]
            for info in doc[opg].get_image_info():
                bb = fitz.Rect(info["bbox"])
                first = g["opts"][keys[0]]
                if (bb.x0 < ox - 4 or bb.width < 8 or bb.height < 8 or bb.height > 120
                        or bb.width > doc[opg].rect.width * 0.5 or (opg == first[0] and bb.y0 < first[2] - 12)):
                    continue
                cy = (bb.y0 + bb.y1) / 2
                near = min((kk for kk in keys if g["opts"][kk][0] == opg), key=lambda kk: abs(g["opts"][kk][2] + 5 - cy))
                if near == k:
                    pics[k] = pics[k] | bb if k in pics else bb
        for k in empty:
            if k in pics:
                opg = g["opts"][k][0]
                opts[k] = doc[opg].get_pixmap(matrix=zoom, clip=pics[k] + (-2, -2, 2, 2)).tobytes("png")
    return stem_png, opts
