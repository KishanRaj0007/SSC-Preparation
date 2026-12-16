"""File English questions under the chapter their instruction line names.

SSC English questions state their type in the instruction ("Select the correct indirect form…",
"Select the most appropriate option to fill in blank number 3", "Improve the bracketed part…").
Rules are tried in order; a question that no rule matches keeps its chapter.

  python patterns/english_chapters.py --dry-run   # show what would move
  python patterns/english_chapters.py             # apply
"""
import collections
import re
import sys

import psycopg

sys.path.insert(0, ".")
from audit import db_url  # noqa: E402

# (chapter slug, where to look, phrases) — first match wins
RULES = [
    ("cloze-test", "all", ["blank number", "blank no.", "fill in blank", "fill in each blank", "in the place of blank",
                           "have been left out", "has been left out", "have been deleted", "cloze"]),
    ("reading-comprehension", "head", ["answer the question", "questions that follow", "questions given after",
                                      "questions following it", "best answer to each question", "according to the passage",
                                      "tone of the passage", "title of the passage", "from the passage",
                                      "comprehension"]),
    ("active-passive-voice", "head", ["active to passive", "passive to active", "active/passive", "active / passive",
                                      "change the voice", "passive form", "active form", "passive voice", "active voice"]),
    ("direct-indirect-speech", "head", ["indirect form", "direct form", "indirect speech", "direct speech",
                                        "narration", "reported speech", "direct/indirect"]),
    ("idioms-phrases", "head", ["idiom"]),
    ("antonyms", "head", ["antonym", "opposite in meaning", "opposite in the meaning", "opposite meaning", "opposite of"]),
    ("synonyms", "head", ["synonym", "similar in meaning", "same meaning as the", "meaning of the given word",
                          "meaning of the underlined word", "meaning of the highlighted word"]),
    ("one-word-substitution", "head", ["group of words", "one-word substitut", "one word substitut", "one word for",
                                       "single word for"]),
    ("spelling", "head", ["spelt", "spelled", "spelling", "misspelt"]),
    ("para-jumbles", "head", ["jumbled", "rearrange", "logical sequence", "meaningful paragraph", "coherent paragraph",
                              "sequence from the given options", "correct order"]),
    ("spotting-errors", "head", ["identify the segment", "contains an error", "contains a grammatical error",
                                 "grammatical error", "spot the error", "has an error", "with an error"]),
    ("sentence-improvement", "head", ["improve the", "underlined segment", "underlined part", "bracketed part",
                                      "highlighted part", "substitute the underlined", "replace the underlined",
                                      "replace the highlighted", "replace the bracketed", "no improvement",
                                      "no substitution"]),
    ("fill-in-the-blanks", "head", ["fill in the blank", "fill the blank", "fill in the blanks"]),
]


def norm(s: str) -> str:
    s = s.replace("ﬁ", "fi").replace("ﬂ", "fl").replace("**", "").lower()
    return re.sub(r"\s+", " ", s)


def target(text: str) -> str | None:
    t = norm(text)
    head = t[:300]
    for slug, where, phrases in RULES:
        hay = t if where == "all" else head
        if any(p in hay for p in phrases):
            return slug
    return None


def main() -> None:
    dry = "--dry-run" in sys.argv
    c = psycopg.connect(db_url())
    chapters = dict(c.execute('''SELECT c.slug, c.id FROM "Chapter" c JOIN "Subject" s ON s.id=c."subjectId"
                                 WHERE s.code='ENGLISH' ''').fetchall())
    names = {v: k for k, v in chapters.items()}
    missing = [slug for slug, _, _ in RULES if slug not in chapters]
    if missing:
        sys.exit(f"unknown chapter slugs: {missing}")
    rows = c.execute('''SELECT q.id, q.code, q."chapterId", q.text FROM "Question" q JOIN "Subject" s ON s.id=q."subjectId"
                        WHERE s.code='ENGLISH' ''').fetchall()
    moves, keep = [], 0
    matrix = collections.Counter()
    for qid, code, ch, text in rows:
        slug = target(text or "")
        if not slug or chapters[slug] == ch:
            keep += 1
            continue
        moves.append((chapters[slug], qid))
        matrix[(names.get(ch, "—"), slug)] += 1
    print(f"{len(rows)} English questions: {keep} stay, {len(moves)} move")
    for (a, b), n in matrix.most_common():
        print(f"  {n:5}  {a} -> {b}")
    if not dry and moves:
        with c.cursor() as cur:
            cur.executemany('UPDATE "Question" SET "chapterId"=%s WHERE id=%s', moves)
        c.commit()
        print("applied")


if __name__ == "__main__":
    main()
