"""Dry-run a taxonomy with the worker's own Ranker (no database writes).
  python test_all.py SUBJECT                       counts per sub-pattern and chapter moves
  python test_all.py SUBJECT slug[,slug2] [n] [len]   sample questions of a sub-pattern ("none" = unmatched)
  python test_all.py SUBJECT from>to [n] [len]     sample questions moved between two chapters
"""
import importlib
import json
import random
import re
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parents[1] / "worker")]
from ssc_worker.analysis import PAPER_SOURCES, Ranker, match_text  # noqa: E402

MOD = {"REASONING": "tax_reasoning", "ENGLISH": "tax_english", "GA": "tax_ga", "COMPUTER": "tax_computer"}


def load(subject):
    T = importlib.import_module(MOD[subject]).T
    pats, seq = [], 0
    for c in T.chapters:
        for p in c["patterns"]:
            seq += 1
            pats.append({"id": p["slug"], "chapter": c["slug"], "rules": {**p["rules"], "seq": seq}, "name": p["name"]})
    assert len({p["id"] for p in pats}) == len(pats), "duplicate slug"
    with (HERE.parent / "_out" / "other_questions.jsonl").open(encoding="utf-8") as f:
        rows = [json.loads(l) for l in f]
    return T, pats, [r for r in rows if r["subj"] == subject]


def show(r, L):
    try:
        o = " | ".join(x["text"] for x in json.loads(r["opts"]))
    except Exception:
        o = ""
    t = r["text"]
    if t.lstrip().startswith("![") and r["norm"]:
        t = "~" + r["norm"]
    return re.sub(r"\s+", " ", re.sub(r"\(/api[^)]*\)", "", t))[:L] + "  [" + o[:60] + "]"


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    subj, mode = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ""
    T, pats, rows = load(subj)
    rk = Ranker(pats)
    hit = {r["id"]: rk.pick(r["ch"], match_text(r["text"], r["opts"], r["norm"]), r["src"] in PAPER_SOURCES) for r in rows}
    if not mode:
        cnt = Counter(h["id"] if h else None for h in hit.values())
        t2 = Counter(hit[r["id"]]["id"] for r in rows if r["tier"] == 2 and hit[r["id"]])
        for c in T.chapters:
            print("##", c["slug"], sum(r["ch"] == c["slug"] for r in rows), "->", sum(cnt[p["slug"]] for p in c["patterns"]))
            print("   " + "  ".join(f"{p['slug'].split('-', 1)[1]}={cnt[p['slug']]}/{t2[p['slug']]}" for p in c["patterns"]))
        print("unmatched", cnt[None], "of", len(rows))
        mv = Counter((r["ch"], hit[r["id"]]["chapter"]) for r in rows if hit[r["id"]] and hit[r["id"]]["chapter"] != r["ch"])
        print("moves", sum(mv.values()), " ".join(f"{a}>{b}={n}" for (a, b), n in mv.most_common(40)))
    else:
        n = int(sys.argv[3]) if len(sys.argv) > 3 else 12
        L = int(sys.argv[4]) if len(sys.argv) > 4 else 150
        for m in mode.split(","):
            a, _, b = m.partition(">")
            if b:
                sel = [r for r in rows if r["ch"] == a and hit[r["id"]] and hit[r["id"]]["chapter"] == b]
            else:
                sel = [r for r in rows if (hit[r["id"]]["id"] if hit[r["id"]] else "none") == a]
            random.seed(4)
            print("##", m, len(sel))
            for r in random.sample(sel, min(n, len(sel))):
                print("-", (hit[r["id"]]["id"] + ": " if b else "") + show(r, L))
