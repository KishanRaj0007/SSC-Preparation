"""Settle the topic of every GA question.

Paper questions were filed by a keyword guess, so rules alone would repeat its mistakes. Here a text model is
trained on (a) rule hits in book questions, whose chapter the book itself gives, (b) rule hits in paper questions
and (c) questions tagged by reading (ga_read.txt), then every question gets the best topic: a book question inside
its own chapter, a paper question in any chapter.
  python patterns/ga_tags.py            writes patterns/answer_tags_ga.txt, prints accuracy on the hand-read sample
  python patterns/ga_tags.py low N      lists the N least certain paper questions not read yet
"""
import json, re, sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
from scipy.sparse import csr_matrix, hstack

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "_out"
sys.path[:0] = [str(HERE), str(HERE.parents[1] / "worker")]
from ssc_worker.analysis import _match, match_text  # noqa: E402
import tax_ga  # noqa: E402

PATS = [(c["slug"], p["slug"], p["rules"]) for c in tax_ga.T.chapters for p in c["patterns"]]
CH = {s: c for c, s, _ in PATS}
SLUGS = [s for _, s, _ in PATS]
ALPHA = .4
OTHER = {s for s in SLUGS if s.endswith("-other")}


def load():
    rows = []
    for l in (OUT / "other_questions.jsonl").open(encoding="utf-8"):
        r = json.loads(l)
        if r["subj"] == "GA":
            opts = json.loads(r["opts"])
            r["a"] = next((o["text"] for o in opts if o["key"] == r["ans"]), "")
            r["t"] = match_text(r["text"], r["opts"], r["norm"])
            q = r["t"].split('[{"key"')[0]
            r["q"] = re.sub(r"!\[[^\]]*\]\([^)]*\)|\d{5,}|[*_]", " ", q)
            r["o"] = " ".join(o["text"] for o in opts)
            r["paper"] = r["src"] == "pdf:official-paper"
            rows.append(r)
    return rows


def gold():
    g = {}
    codes = [l.split("\t")[1] for l in (HERE / "ga_sample.txt").open(encoding="utf-8")]
    tags = (HERE / "ga_gold.txt").read_text().split()
    assert len(codes) == len(tags), (len(codes), len(tags))
    for c, t in zip(codes, tags):
        g[c] = ["ga-" + x for x in t.split("|")]
        assert all(x in CH for x in g[c]), g[c]
    return g


def read():
    f = HERE / "ga_read.txt"
    return dict(l.split()[:2] for l in f.read_text(encoding="utf-8").splitlines() if l.strip() and l[0] != "#") if f.exists() else {}


STOP = set("the of in is was are were a an and or to by for on with from as at which following who what among one it its be has have had that this these those select correct option statement statements consider given identify regarding choose not incorrect true both neither only".split())


def tfidf(texts, ngrams, min_df=2):
    docs = []
    for t in texts:
        ws = [re.sub(r"(?:ies|es|s)$", "", x) if len(x) > 4 else x for x in re.findall(r"[a-z0-9\u00c0-\u024f]+", t.lower()) if x not in STOP]
        docs.append(Counter(ws + ([f"{a} {b}" for a, b in zip(ws, ws[1:])] if ngrams else [])))
    df = Counter(w for d in docs for w in d)
    voc = {w: i for i, w in enumerate(w for w, n in df.items() if n >= min_df)}
    I, J, V = [], [], []
    for i, d in enumerate(docs):
        it = [(voc[w], (1 + np.log(c)) * (np.log(len(docs) / df[w]) + 1)) for w, c in d.items() if w in voc]
        z = np.sqrt(sum(v * v for _, v in it)) or 1
        for j, v in it: I.append(i); J.append(j); V.append(v / z)
    return csr_matrix((V, (I, J)), shape=(len(docs), len(voc)), dtype=np.float32)


def softmax(Z):
    Z = Z - Z.max(1, keepdims=True); E = np.exp(Z)
    return E / E.sum(1, keepdims=True)


def train(X, Y, w, k, l2=2e-6, steps=260, lr=0.25):
    """Weighted multinomial logistic regression, full-batch Adam."""
    n, d = X.shape
    W, b = np.zeros((d, k), np.float32), np.zeros(k, np.float32)
    m = v = 0.0; mb = vb = 0.0
    T = np.zeros((n, k), np.float32); T[np.arange(n), Y] = 1
    w = (w / w.sum())[:, None].astype(np.float32); Xt = X.T.tocsr()
    for t in range(1, steps + 1):
        G = (softmax(X @ W + b) - T) * w
        g, gb = Xt @ G + l2 * W, G.sum(0)
        m, v = .9 * m + .1 * g, .99 * v + .01 * g * g
        mb, vb = .9 * mb + .1 * gb, .99 * vb + .01 * gb * gb
        a = lr * (1 - t / (steps + 1)); c1, c2 = 1 - .9 ** t, 1 - .99 ** t
        W -= a * (m / c1) / (np.sqrt(v / c2) + 1e-7); b -= a * (mb / c1) / (np.sqrt(vb / c2) + 1e-7)
    return W, b


def split_alt(rx):
    out, d, cur = [], 0, ""
    for ch in rx:
        d += (ch in "([") - (ch in ")]")
        if ch == "|" and d == 0: out.append(cur); cur = ""
        else: cur += ch
    return [x for x in out + [cur] if x]


def evidence(rows):
    """Score of every topic for every question: rare words that mostly occur in the topic's own chapter count most;
    a hit in the question or the right answer counts far more than one in a wrong option."""
    S = np.zeros((len(rows), len(SLUGS)), np.float32)
    qs, ans, ops = [r["q"].lower() for r in rows], [" " + r["a"].lower() + " " for r in rows], [r["o"].lower() for r in rows]
    book = np.array([not r["paper"] for r in rows]); chs = np.array([r["ch"] or "" for r in rows])
    for j, (c, s, ru) in enumerate(PATS):
        if "fallback" in ru: continue
        for kw in {k for rule in ru["any"] for k in split_alt(rule.split(":", 1)[1])}:
            f = re.compile(kw if kw.startswith(("\\b", "(", "[")) else r"\b" + kw).search
            hq = np.array([f(t) is not None for t in qs]); ha = np.array([f(t) is not None for t in ans]); ho = np.array([f(t) is not None for t in ops])
            hit = hq | ha
            n = hit.sum()
            if not n and not ho.any(): continue
            nb, own = (hit & book).sum(), (hit & book & (chs == c)).sum()
            wt = np.log(len(rows) / (n + 3)) * (0.12 + (own + .5) / (nb + 1.5))
            S[:, j] += wt * (hq + .7 * (ha & ~hq) + .12 * (ho & ~hq & ~ha))
    return S


def main():
    rows, G, R = load(), gold(), read()
    S = evidence(rows)
    chapn = np.array([CH[s] for s in SLUGS])
    y, w = [], []
    for i, r in enumerate(rows):
        e = S[i].copy()
        if r["ch"]: e[chapn != r["ch"]] *= 0 if not r["paper"] else .75
        k = int(e.argmax()); top = float(e[k]); e[k] = 0; gap = top - float(e.max())
        r["ev"], r["own"] = (SLUGS[k] if top > 0 else None), []
        if r["code"] in R: y.append(R[r["code"]]); w.append(4.0)
        elif top > 1.2: y.append(SLUGS[k]); w.append(min(1, .15 + gap / 4) * (1 if not r["paper"] else .6))
        elif not r["paper"] and r["ch"]: y.append(next(s for s in SLUGS if CH[s] == r["ch"] and s in OTHER)); w.append(.2)
        else: y.append(None); w.append(0)
    g = [(r["ev"] in G[r["code"]]) for r in rows if r["code"] in G]
    print(f"keyword evidence alone: {sum(g)/len(g):.1%}")
    X = hstack([tfidf([r["q"] for r in rows], True), 0.8 * tfidf([r["a"] for r in rows], False),
                0.5 * tfidf([r["o"] for r in rows], False)]).tocsr().astype(np.float32)

    def fit(skip):
        idx = [i for i, r in enumerate(rows) if y[i] and r["code"] not in skip]
        W, b = train(X[idx], np.array([SLUGS.index(y[i]) for i in idx]), np.array([w[i] for i in idx]), len(SLUGS))
        P = softmax(X @ W + b)
        return P

    chap = np.array([CH[s] for s in SLUGS])

    def choose(P):
        out = []
        for i, r in enumerate(rows):
            p = P[i].copy()
            e = S[i]; p = p ** .7 * np.exp(ALPHA * (e - e.max()))
            if not r["paper"] and r["ch"]: p[chap != r["ch"]] = 0
            p[[j for j, s in enumerate(SLUGS) if s in OTHER]] *= 0.5
            j = int(p.argmax()); out.append((SLUGS[j], float(p[j] / p.sum())))
        return out

    P0 = fit(set(G))
    global ALPHA
    for ALPHA in (0, .2, .4, .7, 1.0):
        t = choose(P0); print(ALPHA, f"{sum(s in G[r['code']] for r, (s, p) in zip(rows, t) if r['code'] in G)/len(G):.1%}")
    ALPHA = .4
    ev = choose(P0)
    n = ok = okc = base = 0
    wrong = []
    for r, (s, p) in zip(rows, ev):
        if r["code"] in G:
            n += 1; ok += s in G[r["code"]]; okc += CH[s] in {CH[x] for x in G[r["code"]]}
            base += r["ch"] in {CH[x] for x in G[r["code"]]}
            if s not in G[r["code"]]: wrong.append((round(p, 2), s[3:], G[r["code"]][0][3:], r["q"].strip()[:90]))
    print(f"held-out sample {n}: topic {ok/n:.1%}, chapter {okc/n:.1%} (chapter on import {base/n:.1%})")
    if "wrong" in sys.argv: [print(*x) for x in sorted(wrong, reverse=True)]
    un = [(s in G[r["code"]], CH[s] in {CH[x] for x in G[r["code"]]}) for r, (s, p) in zip(rows, ev) if r["code"] in G and r["code"] not in R]
    print(f"sample questions never read ({len(un)}): topic {sum(a for a, _ in un)/len(un):.1%}, chapter {sum(b for _, b in un)/len(un):.1%}; read share of paper questions {sum(r['code'] in R for r in rows)/sum(r['paper'] for r in rows):.0%}")
    for i, r in enumerate(rows):
        if r["code"] in G and r["code"] not in R: R[r["code"]] = y[i] = G[r["code"]][0]; w[i] = 4.0
    P = fit(set()) if R else None
    final = choose(P) if R else ev
    tags = {}
    for r, (s, p) in zip(rows, final):
        r["s"], r["p"] = s, p
        tags[r["code"]] = R.get(r["code"], s)
    if "low" in sys.argv:
        k = int(sys.argv[sys.argv.index("low") + 1])
        lo = sorted((r for r in rows if r["paper"] and not r["dup"] and r["code"] not in R and len(r["q"]) > 25), key=lambda r: r["p"])[:k]
        with (OUT / "ga_low.txt").open("w", encoding="utf-8") as f:
            for r in lo: f.write(f"{r['code']}\t{r['s'][3:]}\t{r['q'].strip()[:130]} => {r['a'][:35]}\n".replace("\n ", " "))
    print("paper below 0.35:", sum(r["paper"] and r["p"] < .35 for r in rows), " 0.5:", sum(r["paper"] and r["p"] < .5 for r in rows))
    print("book below 0.35:", sum((not r["paper"]) and r["p"] < .35 for r in rows))
    (HERE / "answer_tags_ga.txt").write_text("".join(f"{c} {s}\n" for c, s in sorted(tags.items())), encoding="utf-8")
    c = Counter(tags.values())
    print(" ".join(f"{s[3:]}={c[s]}" for s in SLUGS))


if __name__ == "__main__":
    main()
