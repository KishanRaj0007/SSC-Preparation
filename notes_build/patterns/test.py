"""Dry-run: apply taxonomy (first match wins, own chapter then `chapters` extras) to the dumped questions."""
import json, re, sys, random
from collections import Counter, defaultdict
sys.path.insert(0, 'patterns')
import taxonomy as T

def has(t, text):
    t = t.lower()
    return re.search(t[3:], text) is not None if t.startswith("re:") else t in text

def match(r, text):
    a, al, n = r.get("any", []), r.get("all", []), r.get("none", [])
    if not a and not al: return False
    if a and not any(has(t, text) for t in a): return False
    if al and not all(has(t, text) for t in al): return False
    return not any(has(t, text) for t in n)

own = defaultdict(list); extra = defaultdict(list)
for c in T.CH:
    for p in c["patterns"]:
        own[c["slug"]].append(p)
        for s in p["rules"].get("chapters", []): extra[s].append(p)

rows = [json.loads(l) for l in open('_out/math_questions.jsonl', encoding='utf-8')]
assign = {}
for r in rows:
    text = " " + (r["text"] + " " + (r["opts"] or "")).lower() + " "
    for p in own.get(r["ch"], []) + extra.get(r["ch"], []):
        if match(p["rules"], text):
            assign[r["id"]] = p["slug"]; break
    else:
        assign[r["id"]] = None

if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "summary"
    if mode == "summary":
        for c in T.CH:
            rs = [r for r in rows if r["ch"] == c["slug"]]
            cnt = Counter(assign[r["id"]] for r in rs)
            t2 = Counter(assign[r["id"]] for r in rs if r["tier"] == 2)
            print(f"\n## {c['chapter']} ({len(rs)})  unmatched={cnt.get(None,0)}")
            for p in c["patterns"]:
                print(f"   {cnt.get(p['slug'],0):4} (T2 {t2.get(p['slug'],0):2})  {p['slug']}")
            for k, v in cnt.items():
                if k and k not in [p['slug'] for p in c['patterns']]: print(f"   {v:4}  -> {k}")
    else:  # show samples for a pattern slug
        n = int(sys.argv[2]) if len(sys.argv) > 2 else 15
        sel = [r for r in rows if assign[r["id"]] == mode] if mode != "none" else [r for r in rows if assign[r["id"]] is None]
        random.seed(3)
        for r in random.sample(sel, min(n, len(sel))): print("-", (r["ch"] or "-")[:6], r["text"][:170].replace("\n", " "))
