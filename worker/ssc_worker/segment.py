"""Sequential segmentation of numbered question / explanation streams.

Kiran books number questions 1..N inside each "TYPE" section and restart at 1
for the next section. Stems often contain their own numbered statements
("1. … 2. …"), so a new number is only accepted as a new question when it is
the expected next number AND the current block already looks complete
(has its options or exam line). This is what keeps statement lists intact.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field

TYPE_RE = re.compile(r"^TYPE\s*[–\-—]?\s*([IVX]+|\d+)\s*$", re.I)
QNUM_RE = re.compile(r"^([1-9]\d{0,3})\s*(?:\.(?!\d)|[-–]\s)\s*(.*)$")  # "215- Who…" typos accepted
ENUM_RE = re.compile(r"^([1-9]\d{0,3})\s*\.(?!\d)\s*\(\s*([0-9a-dA-D\*,\s&]{1,12})\s*\)\s*(.*)$")


@dataclass
class Block:
    num: int
    page: int
    lines: list[str] = field(default_factory=list)
    answer: str | None = None  # explanations only


@dataclass
class Section:
    label: str
    blocks: list[Block] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)


def _complete(block: Block | None) -> bool:
    if block is None:
        return True
    body = "\n".join(block.lines)
    return bool(re.search(r"\(4\)|\(d\)", body)) or bool(re.search(r"\(SSC|\bExam\b|Sitting\)|Shift", body))


def _merge_number_lines(stream: list[tuple[str, int]]) -> list[tuple[str, int]]:
    """'69.' on its own line followed by text -> '69. text'."""
    out: list[tuple[str, int]] = []
    i = 0
    while i < len(stream):
        line, pg = stream[i]
        nxt = stream[i + 1][0].strip() if i + 1 < len(stream) else ""
        if re.fullmatch(r"[1-9]\d{0,3}\s*\.", line.strip()) and nxt and not re.match(r"^\d{1,4}\s*\.", nxt):
            out.append((line.strip() + " " + stream[i + 1][0].strip(), pg))
            i += 2
            continue
        out.append((line, pg))
        i += 1
    return out


def segment_questions(stream: list[tuple[str, int]]) -> list[Section]:
    stream = _merge_number_lines(stream)
    sections: list[Section] = []
    cur_sec: Section | None = None
    cur: Block | None = None
    pending_label: str | None = None
    expected = 1
    in_key = False  # inside an answer-key grid ("1. (3)  2. (4) …")

    def start_section(label: str) -> Section:
        s = Section(label=label)
        sections.append(s)
        return s

    for line, pg in stream:
        s = line.strip()
        if not s:
            continue
        tm = TYPE_RE.match(s)
        if tm:
            pending_label = f"TYPE-{tm.group(1).upper()}"
            continue
        if ENUM_RE.match(s) and len(s) < 40:
            in_key = True
            continue
        m = QNUM_RE.match(s)
        if m:
            k = int(m.group(1))
            if in_key:
                cur = None  # the previous question is closed; key lines never join it
            complete = _complete(cur)
            new_section = k == 1 and complete and (pending_label is not None or cur is None or (cur and cur.num >= 2))
            if new_section:
                cur_sec = start_section(pending_label or f"S{len(sections) + 1}")
                pending_label = None
                cur = Block(num=1, page=pg, lines=[m.group(2)])
                cur_sec.blocks.append(cur)
                expected = 2
                in_key = False
                continue
            damaged = cur is not None and len(cur.lines) >= 8 and expected >= 10 and k > expected  # broken text layer
            if cur_sec is not None and not in_key and (complete or damaged) and expected <= k <= expected + 12:
                if k != expected:
                    cur_sec.warnings.append(f"missing {expected}" + (f"–{k - 1}" if k - 1 > expected else "") + f" (numbering jumps to {k}) (page {pg})")
                cur = Block(num=k, page=pg, lines=[m.group(2)])
                cur_sec.blocks.append(cur)
                expected = k + 1
                continue
        if cur is not None and not in_key:
            cur.lines.append(s)
    return sections


def answer_grid(stream: list[tuple[str, int]]) -> list[Section]:
    """Short 'N. (k)' lines only — the answer-key grid printed after the questions."""
    return segment_explanations([(l, p) for l, p in stream if ENUM_RE.match(l.strip()) and len(l.strip()) < 40
                                 or TYPE_RE.match(l.strip())])


def segment_explanations(stream: list[tuple[str, int]]) -> list[Section]:
    stream = _merge_number_lines(stream)
    sections: list[Section] = []
    cur_sec: Section | None = None
    cur: Block | None = None
    pending_label: str | None = None
    expected = 1
    for line, pg in stream:
        s = line.strip()
        if not s:
            continue
        tm = TYPE_RE.match(s)
        if tm:
            pending_label = f"TYPE-{tm.group(1).upper()}"
            continue
        m = ENUM_RE.match(s)
        if m:
            k = int(m.group(1))
            if k == 1 and (pending_label is not None or cur is None or cur.num >= 2):
                cur_sec = Section(label=pending_label or f"S{len(sections) + 1}")
                sections.append(cur_sec)
                pending_label = None
                cur = Block(num=1, page=pg, lines=[m.group(3)], answer=m.group(2).replace(" ", ""))
                cur_sec.blocks.append(cur)
                expected = 2
                continue
            if cur_sec is not None and expected <= k <= expected + 12:
                if k != expected:
                    cur_sec.warnings.append(f"missing {expected}" + (f"–{k - 1}" if k - 1 > expected else "") + f" (numbering jumps to {k}) (page {pg})")
                cur = Block(num=k, page=pg, lines=[m.group(3)], answer=m.group(2).replace(" ", ""))
                cur_sec.blocks.append(cur)
                expected = k + 1
                continue
        if cur is not None:
            cur.lines.append(s)
    return sections
