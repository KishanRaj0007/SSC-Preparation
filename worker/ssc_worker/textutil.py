"""Text normalisation and generic MCQ block parsing shared by all parsers."""
from __future__ import annotations

import hashlib
import re
import unicodedata
from dataclasses import dataclass, field
from datetime import date

LIGATURES = {"ﬁ": "fi", "ﬂ": "fl", " ": " ", " ": " ", " ": " ", "​": ""}


def clean(s: str) -> str:
    for a, b in LIGATURES.items():
        s = s.replace(a, b)
    return unicodedata.normalize("NFC", s)


def join_lines(lines: list[str]) -> str:
    """Join wrapped lines, repairing words hyphenated at the line end."""
    out = ""
    for raw in lines:
        line = raw.strip()
        if not line:
            continue
        if not out:
            out = line
        elif out.endswith("-") and len(out) > 1 and out[-2].isalpha() and line[:1].islower():
            out = out[:-1] + line
        else:
            out += " " + line
    return re.sub(r"\s+", " ", out).strip()


def norm_for_hash(s: str) -> str:
    s = clean(s).lower()
    s = re.sub(r"[^a-z0-9ऀ-ॿ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def content_hash(stem: str, options: list[str]) -> str:
    base = norm_for_hash(stem) + "||" + "|".join(sorted(norm_for_hash(o) for o in options))
    return hashlib.sha1(base.encode("utf-8")).hexdigest()


def shingles(s: str, k: int = 3) -> set[str]:
    w = norm_for_hash(s).split()
    if len(w) < k:
        return {" ".join(w)} if w else set()
    return {" ".join(w[i : i + k]) for i in range(len(w) - k + 1)}


def jaccard(a: set[str], b: set[str]) -> float:
    if not a or not b:
        return 0.0
    return len(a & b) / len(a | b)


# ───────────────────────── exam line parsing ─────────────────────────

ROMAN_SHIFT = {
    "ist": "1st", "1st": "1st", "first": "1st", "iind": "2nd", "2nd": "2nd", "second": "2nd",
    "iiird": "3rd", "3rd": "3rd", "third": "3rd", "ivth": "4th", "4th": "4th", "morning": "Morning",
    "evening": "Evening", "afternoon": "Afternoon",
}


@dataclass
class ExamInfo:
    raw: str
    name: str | None = None
    exam_date: date | None = None
    year: int | None = None
    shift: str | None = None


def parse_exam(raw: str) -> ExamInfo:
    raw = re.sub(r"\s+", " ", raw).strip()
    info = ExamInfo(raw=raw)
    m = re.search(r"(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*((?:19|20)\d{2})", raw)
    if m:
        d, mo, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
        try:
            info.exam_date = date(y, mo, d)
        except ValueError:
            info.exam_date = None
        info.year = y
    else:
        y = re.search(r"\b((?:19|20)\d{2})\b", raw)
        if y:
            info.year = int(y.group(1))
    sm = re.search(r"\(?\s*([A-Za-z0-9]+)\s+(Sitting|Shift)\s*\)?", raw, re.I)
    if sm:
        k = sm.group(1).lower()
        info.shift = f"{ROMAN_SHIFT.get(k, sm.group(1))} {sm.group(2).title()}"
    else:
        sm = re.search(r"Shift\s*[-–:]?\s*([IV]+|\d)", raw, re.I)
        if sm:
            info.shift = f"Shift {sm.group(1)}"
    nm = re.split(r"\bExam\b", raw.strip("() "), maxsplit=1)[0].strip(" ()-–")
    info.name = nm or None
    return info


# ───────────────────────── MCQ block parsing ─────────────────────────

@dataclass
class ParsedMCQ:
    stem: str
    options: list[tuple[str, str]]
    exam_raw: str | None
    problems: list[str] = field(default_factory=list)


OPT_RE = re.compile(r"\((\d|[a-dA-D])\)")


EXAM_START_RE = re.compile(
    r"\(\s*(?:SSC|S\.S\.C|Combined|CGL|CHSL|FCI|CPO|Delhi Police|Tax Assistant|Statistical|Section Officer|Multi[- ]?Tasking|"
    r"Stenographer|Data Entry|Junior|Matric|Graduate|Constable|Sub[- ]Inspector|Investigator|Assistant|Selection Post)", re.I)


def split_mcq(lines: list[str]) -> ParsedMCQ:
    """Split a question block (number already removed) into stem, options and exam line.

    Options are located by finding the LAST ordered sequence (1)…(4) so that
    references such as "Article 21(1)" in the stem do not confuse the split.
    """
    problems: list[str] = []
    # 1) exam line: last line that starts with "(" but is not an option marker
    exam_idx = None
    for i in range(len(lines) - 1, -1, -1):
        ln = lines[i].strip()
        if ln.startswith("(") and not re.match(r"^\((\d|[a-dA-D])\)", ln):
            # exam lines usually mention SSC / Exam / a year
            window = " ".join(x.strip() for x in lines[i : i + 4])
            if re.search(r"SSC|Exam|Examination|Sitting|Shift|\b(19|20)\d{2}\b|FCI|CPO|CGL|CHSL|MTS|Police|Steno", window):
                exam_idx = i
                break
    # an exam reference can span several "(…" lines, e.g. "(SSC CGL Exam. 13.11.2005" + "(IInd Sitting)"
    while exam_idx is not None and exam_idx > 0:
        prev = lines[exam_idx - 1].strip()
        if prev.startswith("(") and not re.match(r"^\((\d|[a-dA-D])\)", prev) and EXAM_START_RE.match(prev):
            exam_idx -= 1
        else:
            break
    body_lines = lines if exam_idx is None else lines[:exam_idx]
    exam_raw = None if exam_idx is None else join_lines(lines[exam_idx:])

    body = "\n".join(body_lines)
    # 2) find ordered option markers
    marks = [(m.start(), m.end(), m.group(1)) for m in OPT_RE.finditer(body)]
    keys_num = ["1", "2", "3", "4"]
    keys_alpha = ["a", "b", "c", "d"]
    chosen = None
    for keys in (keys_num, keys_alpha):
        seq = []
        pos = len(body) + 1
        for k in reversed(keys):
            cand = [m for m in marks if m[2].lower() == k and m[0] < pos]
            if not cand:
                seq = []
                break
            m = cand[-1]
            seq.append(m)
            pos = m[0]
        if seq:
            chosen = list(reversed(seq))
            break
    if not chosen:
        problems.append("options-not-found")
        return ParsedMCQ(join_lines(body_lines), [], exam_raw, problems)
    stem = join_lines(body[: chosen[0][0]].split("\n"))
    opts: list[tuple[str, str]] = []
    for i, (s, e, k) in enumerate(chosen):
        end = chosen[i + 1][0] if i + 1 < len(chosen) else len(body)
        txt = join_lines(body[e:end].split("\n"))
        key = str(keys_alpha.index(k.lower()) + 1) if k.lower() in keys_alpha else k
        if i == len(chosen) - 1:
            # two-column text often glues the start of the exam reference onto the last option
            m = EXAM_START_RE.search(txt)
            if m and m.start() > 0 and re.search(r"SSC|Exam|Sitting|Shift|\b(19|20)\d{2}\b", txt[m.start():]):
                exam_raw = (txt[m.start():].strip() + (" " + exam_raw if exam_raw else "")).strip()
                txt = txt[: m.start()].strip()
                problems = [p for p in problems if p != "exam-line-missing"]
        opts.append((key, txt))
        if not txt:
            problems.append(f"empty-option-{key}")
    if not stem:
        problems.append("empty-stem")
    if exam_raw is None:
        problems.append("exam-line-missing")
    return ParsedMCQ(stem, opts, exam_raw, problems)


def answer_consistency(expl: str, options: list[tuple[str, str]], key: str | None) -> tuple[float, str | None]:
    """Cheap sanity check of a book answer against its own explanation.

    Returns (score, note). score 1.0 = chosen option text appears in the
    explanation, 0.5 = inconclusive, 0.0 = explanation names a different option only.
    """
    if not key or not expl:
        return 0.5, None
    e = norm_for_hash(expl)
    def present(t: str) -> bool:
        n = norm_for_hash(t)
        return len(n) >= 4 and not n.isdigit() and n in e
    chosen = next((t for k, t in options if k == key), None)
    if chosen is None:
        return 0.0, f"answer key ({key}) is not one of the options"
    others = [k for k, t in options if k != key and present(t)]
    if present(chosen):
        return 1.0, None
    if others and len(others) == 1:
        return 0.0, f"explanation mentions option ({others[0]}) but the key says ({key})"
    return 0.5, None
