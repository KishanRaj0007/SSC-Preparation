"""Import SSC CGL previous-year questions from the public `ssc-all-exam` dataset.

Source: https://github.com/akarohitmishra/ssc-all-exam (subjectwise-db/SSC-CGL). The dataset is a
scrape of official SSC CGL Tier-I/Tier-II papers as published on a commercial test-series site,
with that site's answer keys and solutions. Nothing here is invented:

* every question keeps its paper (title, date, shift, question number) and a link to the raw file;
* text/options/answer/solution are marked EXTERNAL (not checked against SSC's own key);
* an answer key that contradicts its own solution is marked NEEDS_REVIEW;
* cloze / reading-comprehension items whose passage is missing from the dataset are UNRESOLVED
  (kept for reference, excluded from practice and mocks);
* figures are mirrored into our own storage so the bank does not depend on a third-party CDN.
"""
from __future__ import annotations

import ast
import hashlib
import html
import json
import re
import time
import urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from pathlib import Path

from .storage import Storage
from .textutil import content_hash, norm_for_hash

REPO = "https://github.com/akarohitmishra/ssc-all-exam"
SUBJECTS = {"MATH": "MATH", "REAS": "REASONING", "ENG": "ENGLISH", "COMPUTER": "COMPUTER"}
LOCKED = ("VERIFIED_PDF", "VERIFIED")

# ---------------------------------------------------------------- chapter mapping
MATH_MAP = {
    "geometry": "geometry", "trigonometry": "trigonometry", "data-interpretation": "data-interpretation",
    "mensuration-2d": "mensuration-2d", "mensuration-3d": "mensuration-3d", "algebra": "algebra",
    "profit-and-loss": "profit-loss-discount", "time-and-work": "time-work", "number-system": "number-system",
    "time-and-distance": "time-speed-distance", "simplification": "simplification", "proportion": "ratio-proportion",
    "percentage": "percentage", "average": "average", "simple-interest": "simple-interest",
    "compound-interest": "compound-interest", "mixture-and-alligation": "mixture-alligation", "age": "problems-on-ages",
    "elementary-statistics": "statistics", "statistics": "statistics", "probability": "probability",
    "coordinate-geometry": "coordinate-geometry", "partnership": "partnership",
}
REAS_MAP = {
    "series": "series", "analogy": "analogy", "non-verbal-reasoning": "non-verbal-reasoning",
    "coding-decoding": "coding-decoding", "classification-odd-one-out": "classification",
    "blood-relations": "blood-relations", "clock-and-calendar": "calendar-clock", "calendar": "calendar-clock",
    "seating-arrangement": "seating-arrangement", "mathematical-operations": "mathematical-operations",
    "direction-sense": "direction-distance", "ranking-order": "order-ranking", "syllogism": "syllogism",
    "missing-number": "missing-number", "water-image": "non-verbal-reasoning", "figure-counting": "non-verbal-reasoning",
    "logical-statement-questions": "statement-conclusion", "cause-and-effect": "statement-conclusion",
}
NEW_CHAPTERS = {  # chapters the dataset needs that the seed taxonomy does not have
    ("REASONING", "puzzles"): "Puzzles",
    ("REASONING", "alphabet-word-test"): "Alphabet & Word Test",
    ("REASONING", "miscellaneous-reasoning"): "Miscellaneous Reasoning",
}
COMP_MAP = {"internet-and-networking": "internet-networking", "computer-hardware": "hardware-memory",
            "computer-fundamentals": "computer-fundamentals", "operating-systems": "operating-systems",
            "computer-software": "software", "ms-office": "ms-office"}


def computer_chapter(ch: str, concept: str, t: str) -> str | None:
    if concept in ("cybersecurity-threats-and-malware", "cyber-attacks-and-defense") or re.search(
            r"\b(virus|malware|phishing|firewall|trojan|worm|spyware|ransomware|hacker|encrypt)", t):
        return "computer-security"
    if concept == "office-keyboard-shortcuts" or re.search(r"\b(shortcut key|ctrl\s*\+|keyboard shortcut)", t):
        return "keyboard-shortcuts"
    if concept.startswith("ms-excel") or re.search(r"\b(excel|spreadsheet|worksheet|cell reference)", t):
        return "ms-excel"
    if concept.startswith("ms-powerpoint") or re.search(r"\b(powerpoint|slide)", t):
        return "ms-powerpoint"
    if concept.startswith("ms-word") or re.search(r"\bms[- ]?word\b|\bword document", t):
        return "ms-word"
    if concept == "e-mail-protocols" or re.search(r"\be-?mail\b", t):
        return "internet-networking"
    return COMP_MAP.get(ch)


def map_chapter(subj: str, ch: str, concept: str, text: str) -> str | None:
    t = text.lower()
    if subj == "COMPUTER":
        return computer_chapter(ch or "", concept or "", t)
    if subj == "MATH":
        if ch == "trigonometry" and concept == "elevation-depression-heights":
            return "heights-distances"
        if ch == "time-and-work" and re.search(r"\b(pipe|pipes|tap|taps|cistern|tank)\b", t):
            return "pipes-cisterns"
        if ch == "time-and-distance" and re.search(r"\b(stream|upstream|downstream|boat|current)\b", t):
            return "boats-streams"
        if ch == "number-system" and re.search(r"\b(hcf|lcm|h\.c\.f|l\.c\.m|highest common|least common|greatest common)", t):
            return "hcf-lcm"
        if ch == "simplification" and concept == "surds-indices-comparison":
            return "surds-indices"
        return MATH_MAP.get(ch)
    if subj == "REAS":
        if ch == "puzzle-subtypes-not-to-miss":
            if concept in ("sign-interchange-equation-solve", "equation-balance-solve"):
                return "mathematical-operations"
            if concept in ("circular-polygonal-seating", "linear-seating-arrangement"):
                return "seating-arrangement"
            return "puzzles"
        if ch == "logical-reasoning":
            return {"syllogism": "syllogism", "logical-venn-diagrams": "venn-diagrams"}.get(concept, "miscellaneous-reasoning")
        if ch == "alphabet-test":
            return "word-arrangement-dictionary" if concept == "dictionary-logical-word-arrangement" else "alphabet-word-test"
        if ch == "similarity-and-differences":
            return {"classification-odd-one-out": "classification", "figural-non-verbal-analogy": "analogy",
                    "letter-alphabet-analogies": "analogy", "number-analogies": "analogy"}.get(concept, "miscellaneous-reasoning")
        if ch in ("miscellaneous-other-possibilities", "number-digit-operations"):
            return "miscellaneous-reasoning"
        return REAS_MAP.get(ch)
    # English
    direct = {"antonym": "antonyms", "synonym": "synonyms", "one-word-substitution": "one-word-substitution",
              "spelling": "spelling", "idioms": "idioms-phrases", "homonym": "fill-in-the-blanks",
              "error-detection": "spotting-errors", "sentence-improvement": "sentence-improvement",
              "fill-in-the-blanks": "fill-in-the-blanks", "reading-comprehension": "reading-comprehension",
              "para-jumbles": "para-jumbles"}
    if ch == "cloze-test":
        return "cloze-test"
    if ch == "comprehension":
        return "reading-comprehension"
    if ch == "voice-change":
        return "active-passive-voice"
    if ch == "para-jumble":
        return "para-jumbles"
    if ch == "narration":
        return "direct-indirect-speech"
    if concept == "sentence-conversion":
        return "active-passive-voice" if re.search(r"\b(passive|active)\b", t) else "direct-indirect-speech"
    if concept in direct:
        return direct[concept]
    return english_by_text(t)


def english_by_text(t: str) -> str | None:
    rules = [
        (r"antonym|opposite in meaning|opposite of", "antonyms"),
        (r"synonym|same meaning|similar in meaning|closest in meaning", "synonyms"),
        (r"\bidiom", "idioms-phrases"),
        (r"one word|group of words|single word", "one-word-substitution"),
        (r"spelt|spelling|misspelled", "spelling"),
        (r"\bpassive\b|\bactive voice", "active-passive-voice"),
        (r"narration|reported speech|indirect form|direct form|indirect speech|direct speech", "direct-indirect-speech"),
        (r"grammatical error|contains an error|identify the error|error in the", "spotting-errors"),
        (r"underlined segment|substitute the underlined|improve", "sentence-improvement"),
        (r"jumbled|correct order|logical sequence|coherent paragraph|arrange the", "para-jumbles"),
        (r"\bblank", "fill-in-the-blanks"),
    ]
    for rx, slug in rules:
        if re.search(rx, t):
            return slug
    return None


PASSAGE_RX = re.compile(r"blank\s*(?:no\.?\s*|number\s*)?\(?\d|(?:of|in|from) the (?:given |above |following )?passage"
                        r"|according to the (?:passage|text|author)|\bthe author\b|in the (?:first|second|third|fourth|last|final) paragraph",
                        re.I)

# ---------------------------------------------------------------- text tidying
SUP = str.maketrans("0123456789+-=()nxyabcik", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿˣʸᵃᵇᶜⁱᵏ")
SUB = str.maketrans("0123456789+-=()", "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎")
IMG_RX = re.compile(r"\[IMAGE:\s*([^\]]*?)\s*\]", re.S)
GOOD_URL = re.compile(r"^https?://[^\s\"'<>]+\.(?:png|jpe?g|gif|webp|svg)(?:\?[^\s\"'<>]*)?$", re.I)
TAGS = r"(?:span|p|div|td|tr|th|table|tbody|thead|strong|b|i|u|em|br|sup|sub|font|s|ul|ol|li|center|o:p|h\d)"


def _sup(m: re.Match, table) -> str:
    inner = re.sub(r"<[^>]+>", "", m.group(1))
    conv = inner.translate(table)
    return conv if all(ch not in conv for ch in inner if ch.isalnum() and ch not in "0123456789nxyabcik") else f"^({inner})"


def _table(m: re.Match) -> str:
    rows = []
    for tr in re.findall(r"<tr\b[^>]*>(.*?)</tr>", m.group(0), re.S | re.I):
        cells = [re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", c))).strip().replace("|", "/")
                 for c in re.findall(r"<t[dh]\b[^>]*>(.*?)</t[dh]>", tr, re.S | re.I)]
        if cells:
            rows.append(cells)
    if not rows:
        return "\n"
    w = max(len(r) for r in rows)
    rows = [r + [""] * (w - len(r)) for r in rows]
    out = ["| " + " | ".join(rows[0]) + " |", "|" + " --- |" * w] + ["| " + " | ".join(r) + " |" for r in rows[1:]]
    return "\n\n" + "\n".join(out) + "\n\n"


def tidy(s: str | None) -> tuple[str, list[str]]:
    """Make scraped text render cleanly as markdown. Returns (text, issues)."""
    issues: list[str] = []
    if not s:
        return "", issues
    s = s.replace("\r", "").replace("\u200b", "")
    s = re.sub(r"<table\b.*?</table>", _table, s, flags=re.S | re.I)
    s = re.sub(r"<sup\b[^>]*>(.*?)</sup>", lambda m: _sup(m, SUP), s, flags=re.S | re.I)
    s = re.sub(r"<sub\b[^>]*>(.*?)</sub>", lambda m: _sup(m, SUB), s, flags=re.S | re.I)
    s = re.sub(r"<span\b[^>]*top:\s*-[^>]*>(.*?)</span>", lambda m: _sup(m, SUP), s, flags=re.S | re.I)
    s = re.sub(r"<span\b[^>]*(?:top:\s*0?\.\d|vertical-align:\s*sub)[^>]*>(.*?)</span>", lambda m: _sup(m, SUB), s, flags=re.S | re.I)
    s = re.sub(r"<br\s*/?>|</p>|</div>|</li>", "\n", s, flags=re.I)
    s = re.sub(rf"</?{TAGS}\b[^>]*>", "", s, flags=re.I)
    s = html.unescape(s)
    # LaTeX remnants from the scrape
    s = re.sub(r"\\?hspace\{[^}]*\}", " ", s)
    has_tex = any("\\" in m for m in re.findall(r"\$[^$\n]+\$", s))
    if not has_tex:
        for _ in range(5):
            before = s
            s = re.sub(r"\\?sqrt\[3\]\{([^{}]+)\}", lambda m: "∛(" + m.group(1).strip() + ")", s)
            s = re.sub(r"\\?sqrt\{([^{}]+)\}", lambda m: "√" + (m.group(1).strip() if re.fullmatch(r"\s*\w+\s*", m.group(1)) else f"({m.group(1).strip()})"), s)
            s = re.sub(r"(?<!sqrt)(?<!\])\{\s*([^{}]*?)\s*\}", r"\1", s)  # LaTeX grouping braces carry no content
            if s == before:
                break
        if re.search(r"sqrt|\{|\}", s):
            issues.append("maths formatting damaged in source")
    s = s.replace("\\%", "%")
    math_spans = re.findall(r"\$[^$\n]+\$", s)
    if not any("\\" in m for m in math_spans):
        s = s.replace("$", "\\$")  # currency / literal dollar, not maths
    outside = re.sub(r"\$[^$\n]+\$", "", s)
    if re.search(r"\\(frac|dfrac|times|div|left|right|circ|theta|alpha|beta|angle|triangle|text|cdot|pi)(?![a-z])", outside):
        issues.append("maths formatting damaged in source")
    # bold/underline markers with inner spaces ("is** "8".**") don't render: trim them, drop empty pairs
    def _emph(m: re.Match) -> str:
        inner = m.group(2).strip()
        if not inner:
            return " "
        before = m.string[m.start() - 1] if m.start() else " "
        lead = " " if before.isalnum() and not inner[0].isalnum() else ""  # `is**"8"**` would not render as bold
        return f"{lead}{m.group(1)}{inner}{m.group(1)}"
    s = re.sub(r"(\*\*|__)([^\n]*?)\1", _emph, s)
    s = re.sub(r"[ \t]+\n", "\n", s)
    s = re.sub(r"\n{3,}", "\n\n", s).strip()
    return s, issues


def image_urls(s: str) -> list[str]:
    return [u for u in IMG_RX.findall(s or "")]


def as_list(v):
    if v is None or v == "":
        return []
    if isinstance(v, str):
        try:
            return ast.literal_eval(v)
        except (ValueError, SyntaxError):
            return json.loads(v)
    return v


def parse_date(s: str | None) -> date | None:
    if not s:
        return None
    s = re.sub(r"\s+", " ", s.strip().replace(",", ""))
    iso = re.match(r"(\d{4})-(\d{2})-(\d{2})", s)
    if iso:
        return date(int(iso.group(1)), int(iso.group(2)), int(iso.group(3)))
    m = re.match(r"(\d{1,2}) ([A-Za-z]+) (\d{4})", s)
    if not m:
        return None
    try:
        return datetime.strptime(f"{m.group(1)} {m.group(2)[:3]} {m.group(3)}", "%d %b %Y").date()
    except ValueError:
        return None


# ---------------------------------------------------------------- images
class Mirror:
    def __init__(self, storage: Storage, cache: Path, log) -> None:
        self.storage, self.log = storage, log
        self.manifest_path = cache / f"cgl-image-manifest-{storage.driver}.json"  # per storage target
        self.manifest: dict[str, str] = json.loads(self.manifest_path.read_text("utf-8")) if self.manifest_path.exists() else {}

    @staticmethod
    def key_for(url: str) -> str:
        ext = re.search(r"\.(png|jpe?g|gif|webp|svg)(?:\?|$)", url, re.I)
        return f"ext/cgl/{hashlib.sha1(url.encode()).hexdigest()[:24]}.{(ext.group(1) if ext else 'png').lower()}"

    def fetch(self, urls: set[str], workers: int = 16) -> None:
        todo = [u for u in sorted(urls) if self.manifest.get(u) is None]
        self.log(f"figures: {len(urls)} referenced, {len(todo)} to download")
        types = {"png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "gif": "image/gif", "webp": "image/webp", "svg": "image/svg+xml"}

        def one(u: str):
            key = self.key_for(u)
            if self.storage.exists(key):  # stored by an interrupted earlier run
                return u, key
            for attempt in range(3):
                try:
                    req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (personal study app; figure mirror)"})
                    with urllib.request.urlopen(req, timeout=20) as r:
                        data = r.read()
                    if len(data) < 50:
                        raise ValueError("empty file")
                    self.storage.put_bytes(key, data, types[key.rsplit(".", 1)[1]])
                    return u, key
                except Exception as e:  # noqa: BLE001
                    if getattr(e, "code", None) in (403, 404, 410):
                        return u, "missing"
                    time.sleep(1.5 * (attempt + 1))
            return u, None  # transient failure: retried on the next run

        done = 0
        with ThreadPoolExecutor(workers) as ex:
            for u, res in ex.map(one, todo):
                if res is not None:
                    self.manifest[u] = res
                done += 1
                if done % 500 == 0:
                    self.log(f"  figures {done}/{len(todo)}")
                    self.save()
        self.save()

    def save(self) -> None:
        self.manifest_path.parent.mkdir(parents=True, exist_ok=True)
        self.manifest_path.write_text(json.dumps(self.manifest), "utf-8")

    def link(self, url: str) -> str | None:
        k = self.manifest.get(url)
        if k and k != "missing":
            return "/api/files/" + k
        return None


# ---------------------------------------------------------------- import
def load_rows(dataset: Path, subjects: list[str]) -> list[dict]:
    rows = []
    for tier in ("pre", "mains"):
        for sub in subjects:
            f = dataset / "subjectwise-db" / "SSC-CGL" / tier / sub / "questions.jsonl"
            if f.exists():
                for line in f.open(encoding="utf-8"):
                    if line.strip():
                        rows.append(json.loads(line))
    return rows


def run_import(conn, dataset: Path, subjects: list[str], log, images: bool = True, cache: Path | None = None) -> dict:
    commit = _git_head(dataset)
    rows = load_rows(dataset, subjects)
    if not rows:
        raise SystemExit(f"no SSC-CGL rows found under {dataset}/subjectwise-db/SSC-CGL")
    rows = [r for r in rows if (r.get("exam") or "") == "SSC-CGL"]
    log(f"{len(rows)} SSC CGL questions in dataset ({Counter(r['subject'] for r in rows)})")

    # 1. figures
    all_urls: set[str] = set()
    for r in rows:
        for blob in [r.get("question"), r.get("solution")] + [o.get("text") for o in as_list(r.get("options"))]:
            all_urls.update(u for u in image_urls(blob) if GOOD_URL.match(u))
        for im in as_list(r.get("images")) + as_list(r.get("solution_images")):
            if isinstance(im, dict) and GOOD_URL.match(im.get("url", "")):
                all_urls.add(im["url"])
    mirror = Mirror(Storage(), cache or Path(".worker-cache"), log)
    if images:
        mirror.fetch(all_urls)

    def with_figures(s: str, issues: list[str], extra: list[str] = ()) -> tuple[str, bool]:
        seen: set[str] = set()

        def rep(m: re.Match) -> str:
            u = m.group(1).strip()
            if not GOOD_URL.match(u):
                issues.append("figure link broken in source")
                return "\n\n*(figure missing in source)*\n\n"
            seen.add(u)
            local = mirror.link(u)
            if not local:
                issues.append("figure could not be downloaded")
            return f"\n\n![figure]({local or u})\n\n"

        s2 = IMG_RX.sub(rep, s)
        for u in extra:
            if u not in seen and GOOD_URL.match(u):
                seen.add(u)
                s2 += f"\n\n![figure]({mirror.link(u) or u})\n\n"
        return re.sub(r"\n{3,}", "\n\n", s2).strip(), bool(seen)

    # 2. chapters
    chap = _chapters(conn)
    stats: Counter = Counter()
    flags: Counter = Counter()
    unmapped: Counter = Counter()
    used_codes: set[str] = set()
    today = date.today().isoformat()
    batch: list[tuple] = []

    for r in rows:
        subj = r["subject"]
        app_subj = SUBJECTS[subj]
        meta = as_list(r.get("paper_meta")) or {}
        title = (meta.get("title") or "").strip()
        tier = 2 if r.get("tier") == "mains" else 1
        held = parse_date(r.get("held_on") or meta.get("held_on"))
        shift = str(r.get("shift") or meta.get("shift") or "").strip() or None
        n = int(r.get("n") or 0)
        notes: list[str] = []

        q_text, q_issues = tidy(r.get("question"))
        q_extra = [im["url"] for im in as_list(r.get("images")) if isinstance(im, dict) and im.get("url")]
        q_text, q_fig = with_figures(q_text, q_issues, q_extra)
        opts, o_issues, o_fig = [], [], False
        for o in as_list(r.get("options")):
            t, iss = tidy(o.get("text"))
            t, f = with_figures(t, iss)
            o_fig = o_fig or f
            o_issues += iss
            opts.append({"key": str(o.get("label")).strip(), "text": t})
        sol, s_issues = tidy(r.get("solution"))
        sol_extra = [im["url"] for im in as_list(r.get("solution_images")) if isinstance(im, dict) and im.get("url")]
        sol, _ = with_figures(sol, s_issues, sol_extra) if sol else ("", False)

        keys = [o["key"] for o in opts]
        correct = str(r.get("correct") or "").strip()
        text_status = options_status = "EXTERNAL"
        answer_status = "EXTERNAL" if correct in keys else "MISSING"
        if correct not in keys:
            correct = None
            notes.append("answer key missing in source")
        if q_issues or not q_text:
            text_status = "NEEDS_REVIEW"
            notes += q_issues or ["question text empty"]
        if o_issues or any(not o["text"] for o in opts) or len(opts) != 4:
            options_status = "NEEDS_REVIEW"
            notes += o_issues or ["an option is empty in source"]
        # does the key agree with the site's own solution?
        if correct and sol:
            plain_sol = re.sub(r"[*_]", "", sol)
            m = (re.search(r"correct answer is\s*:?\s*option\s*\(?(\d)", plain_sol, re.I)
                 or re.search(r"Hence,?\s*(?:the\s*)?(?:correct\s*)?(?:answer\s*is\s*)?option\s*\(?(\d)", plain_sol, re.I))
            if m and m.group(1) in keys and m.group(1) != correct:
                answer_status = "NEEDS_REVIEW"
                notes.append(f"key says ({correct}) but the solution says option {m.group(1)}")
            else:
                m2 = re.search(r"correct answer is\s*[:\-]?\s*[\"“]?([^\n\"”]{1,80})", plain_sol, re.I)
                if m2 and not re.match(r"\s*option", m2.group(1), re.I):
                    val = m2.group(1).strip().rstrip(".").strip().lower()
                    hits = [o["key"] for o in opts if o["text"].strip().rstrip(".").lower() == val]
                    if len(hits) == 1 and hits[0] != correct:
                        answer_status = "NEEDS_REVIEW"
                        notes.append(f"key says ({correct}) but the solution's answer matches option {hits[0]}")
        slug = map_chapter(subj, r.get("chapter") or "", r.get("concept") or "", r.get("question") or "")
        if subj == "ENG" and (slug in ("cloze-test", "reading-comprehension") or PASSAGE_RX.search(r.get("question") or "")):
            text_status = "UNRESOLVED"
            notes.append("needs a passage that the source dataset does not include")
        elif subj == "ENG" and slug is None:
            text_status = "NEEDS_REVIEW"
            notes.append("question type unclear; may depend on a passage not in the source")
        chapter_id = chap.get((app_subj, slug)) if slug else None
        if slug and not chapter_id:
            unmapped[(app_subj, slug)] += 1
        if not slug:
            unmapped[(app_subj, r.get("chapter"))] += 1

        code = f"CGL{tier}-{held.strftime('%Y%m%d') if held else 'nodate'}{'-S' + shift if shift else ''}-{subj[0]}{n:02d}"
        if code in used_codes:
            code += "-" + str(r.get("qid", ""))[-5:]
        used_codes.add(code)
        cycle = re.search(r"CGL\s*\(?(\d{4})\)?", title)
        exam_name = f"SSC CGL {cycle.group(1) + ' ' if cycle else ''}Tier-{'II' if tier == 2 else 'I'}"
        ref = {"url": f"{REPO}/blob/{commit}/all-exam/{r.get('paper')}" if r.get("paper") else REPO,
               "title": f"{title or exam_name} · Q{n}",
               "note": "Imported from the public ssc-all-exam dataset (a scrape of a commercial test-series site). "
                       "Answer key and solution are that site's; not yet checked against SSC's official key.",
               "checkedAt": today}
        for x in notes:
            flags[x.split(" (")[0].split(" but")[0]] += 1
        stats[(app_subj, text_status, answer_status)] += 1
        batch.append(dict(
            code=code, subject=app_subj, chapter_id=chapter_id, number=n, text=q_text, options=opts, correct=correct,
            exam_raw=title or None, exam_name=exam_name, exam_date=held, exam_year=held.year if held else None,
            exam_shift=f"Shift {shift}" if shift else None, solution=sol or None,
            text_status=text_status, options_status=options_status, answer_status=answer_status,
            solution_status="EXTERNAL" if sol else "MISSING", review="; ".join(dict.fromkeys(notes)) or None,
            ref=ref, has_diagram=q_fig or o_fig, tier=tier))

    written = _write(conn, batch, log)
    return {"rows": len(rows), "written": written, "status": stats, "flags": flags, "unmapped": unmapped,
            "figures": len(all_urls), "figures_ok": sum(1 for u in all_urls if mirror.link(u))}


def _git_head(dataset: Path) -> str:
    head = dataset / ".git" / "HEAD"
    try:
        ref = head.read_text().strip()
        if ref.startswith("ref:"):
            p = dataset / ".git" / ref[5:]
            if p.exists():
                return p.read_text().strip()
            packed = (dataset / ".git" / "packed-refs").read_text()
            m = re.search(r"^([0-9a-f]{40}) " + re.escape(ref[5:]) + "$", packed, re.M)
            return m.group(1) if m else "main"
        return ref
    except OSError:
        return "main"


def _chapters(conn) -> dict[tuple[str, str], str]:
    from .db import new_id

    for (subj, slug), name in NEW_CHAPTERS.items():
        sid = conn.execute('SELECT id FROM "Subject" WHERE code=%s', (subj,)).fetchone()["id"]
        if not conn.execute('SELECT 1 FROM "Chapter" WHERE "subjectId"=%s AND slug=%s', (sid, slug)).fetchone():
            order = conn.execute('SELECT coalesce(max("order"),0)+1 AS o FROM "Chapter" WHERE "subjectId"=%s', (sid,)).fetchone()["o"]
            conn.execute('INSERT INTO "Chapter"(id,"subjectId",name,slug,"order") VALUES (%s,%s,%s,%s,%s)', (new_id(), sid, name, slug, order))
    conn.commit()
    return {(r["code"], r["slug"]): r["id"] for r in conn.execute(
        'SELECT c.id, c.slug, s.code FROM "Chapter" c JOIN "Subject" s ON s.id=c."subjectId"').fetchall()}


def _write(conn, batch: list[dict], log) -> int:
    from .db import jdump, new_id, now

    sids = {r["code"]: r["id"] for r in conn.execute('SELECT id, code FROM "Subject"').fetchall()}
    existing = {r["code"]: r for r in conn.execute(
        'SELECT id, code, "textStatus", "answerStatus", "solutionStatus", "solutionOrigin" FROM "Question" '
        'WHERE "sourceSection"=%s', ("dataset:ssc-all-exam",)).fetchall()}
    ts = now()
    ins, upd, kept = [], [], 0
    for q in batch:
        h = content_hash(q["text"], [o["text"] for o in q["options"]])
        e = existing.get(q["code"])
        common = (q["chapter_id"], q["text"], jdump(q["options"]), q["correct"], q["exam_raw"], q["exam_name"],
                  q["exam_date"], q["exam_year"], q["exam_shift"], q["solution"], "external" if q["solution"] else None,
                  q["text_status"], q["options_status"], q["answer_status"], q["solution_status"], "EXTERNAL",
                  q["review"], jdump([q["ref"]]), h, norm_for_hash(q["text"])[:2000], q["has_diagram"], q["tier"], ts)
        if e:
            if e["textStatus"] in LOCKED or e["answerStatus"] in LOCKED or e["solutionStatus"] in LOCKED or e["solutionOrigin"] == "manual":
                kept += 1  # a human verified or edited it: never overwrite
                continue
            upd.append(common + (e["id"],))
        else:
            ins.append((new_id(), q["code"], sids[q["subject"]], "dataset:ssc-all-exam", q["number"]) + common)
    with conn.cursor() as cur:
        cur.executemany(
            '''INSERT INTO "Question"(id, code, "subjectId", "sourceSection", "bookNumber", "chapterId", text, options,
                 "correctKey", "examRaw", "examName", "examDate", "examYear", "examShift", solution, "solutionOrigin",
                 "textStatus", "optionsStatus", "answerStatus", "solutionStatus", "sourceStatus", "reviewNote",
                 "externalRefs", "contentHash", "normText", "hasDiagram", "examTier", "updatedAt")
               VALUES (%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s,%s,%s,%s,%s)
               ON CONFLICT (code) DO NOTHING''', ins)
        cur.executemany(
            '''UPDATE "Question" SET "chapterId"=%s, text=%s, options=%s::jsonb, "correctKey"=%s, "examRaw"=%s,
                 "examName"=%s, "examDate"=%s, "examYear"=%s, "examShift"=%s, solution=%s, "solutionOrigin"=%s,
                 "textStatus"=%s, "optionsStatus"=%s, "answerStatus"=%s, "solutionStatus"=%s, "sourceStatus"=%s,
                 "reviewNote"=%s, "externalRefs"=%s::jsonb, "contentHash"=%s, "normText"=%s, "hasDiagram"=%s,
                 "examTier"=%s, "updatedAt"=%s WHERE id=%s''', upd)
    conn.commit()
    log(f"questions: {len(ins)} new, {len(upd)} updated, {kept} kept (human-verified)")
    return len(ins) + len(upd)
