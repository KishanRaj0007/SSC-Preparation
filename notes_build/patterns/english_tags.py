"""Work out the English sub-patterns that depend on the ANSWER, not on the wording: voice by tense, narration by
kind of sentence, and the grammar point of improvement / spotting-errors questions.

  python patterns/english_tags.py             writes patterns/answer_tags_english.txt (code slug), prints counts
  python patterns/english_tags.py todo KEY    lists questions whose grammar point is not settled (imp / err)

Voice and narration are read off the answer sentence. Grammar points come from grammar_read.txt (tagged by reading
the question) first, then from the worked solution. Anything unsettled stays in the "point not settled" bucket."""
import json, re, sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parents[1] / "worker")]
from ssc_worker.analysis import PAPER_SOURCES, Ranker, match_text  # noqa: E402
import tax_english  # noqa: E402

V3 = r"(?:\w+ed|\w+en|\w+wn|\w+ne|\w+lt|\w+nt|\w+pt|\w+ught|\w+id|\w+ad|\w+ung|\w+unk|\w+ut|\w+et|\w+it|\w+ound|\w+old|\w+eld|\w+ead|\w+un|\w+ost|\w+hot|\w+uck|\w+ck|\w+ot|\w+ept|\w+ode|made|come|won|heard|begun|sung|cast|read)"
MODAL = r"(?:will|would|shall|should|can|could|may|might|must|ought to|need|cannot|can't|won't)"


def clean(t):
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)|<[^>]+>|[*_\\]", " ", t or "")
    return re.sub(r"\s+", " ", t.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')).strip()


def parts(r):
    """(sentence, right option, other options) of a question."""
    opts = json.loads(r["opts"])
    right = next((clean(o["text"]) for o in opts if o["key"] == r["ans"]), "")
    return clean(r["text"]), right, [clean(o["text"]) for o in opts if o["key"] != r["ans"]]


def body(t):
    """The sentence without the instruction line(s) before it."""
    keep = [s for s in re.split(r"(?<=[.:?!])\s+(?=[\"'A-Z(])", t)
            if not re.search(r"\b(?:select|choose|following question|alternatives|options?|convert|change the|sentence has been given|sentence is provided|button|given sentence|below)\b", s, re.I)]
    return " ".join(keep) or t


def voice(r):
    t, right, _ = parts(r)
    if not right:
        return None
    b = body(t)
    be = r"\b(?:is|are|am|was|were|be|been|being)\b(?: \w+){0,3} " + V3 + r"\b"
    to_active = re.search(r"in(?:to)? (?:the |an? )?active|active (?:form|voice) of|passive (?:to|into) active|from its passive", t, re.I)
    to_passive = re.search(r"in(?:to)? (?:the |an? )?passive|passive (?:form|voice) of|active (?:to|into) passive", t, re.I)
    passive = b if to_active and not to_passive else right if to_passive else (right if re.search(be, right, re.I) and not re.search(be + r"[^.]* by\b", b, re.I) else b)
    active = right if passive is b else b
    p = " " + passive.lower() + " "
    if re.match(r"\W*(?:let|please|kindly|do not|don't)\b", p) or re.search(r"you are (?:\w+ )?(?:requested|advised|ordered|asked|told|forbidden|warned)", p) or re.match(r"\W*(?:let|please|kindly|do not|don't|never)\b", active.lower()):
        return "eng-voice-imperative"
    if passive.rstrip(" \"'").endswith("?") or active.rstrip(" \"'").endswith("?"):
        return "eng-voice-question"
    if re.search(r"\bit (?:is|was|has been|had been) (?:\w+ )?(?:said|believed|thought|hoped|known|reported|rumou?red|expected|claimed|alleged|considered|assumed|feared|time)|\bto (?:be|have been) " + V3 + r"|\bbeing " + V3, p) and not re.search(r"\b(?:is|are|am|was|were) (?:\w+ ){0,3}being\b", p) and not re.search(r"ought to be|(?:has|have|had) to be", p):
        return "eng-voice-special"
    if re.search(rf"\b{MODAL}\b(?: \w+){{0,3}} be(?:en)?\b|\b(?:has|have|had|is|are|was|were|used|going) to be\b", p):
        return "eng-voice-modal"
    if re.search(r"\b(?:is|are|am|was|were)\b(?: \w+){0,3} being\b", p):
        return "eng-voice-continuous"
    if re.search(r"\b(?:has|have|had|'s|'ve|'d)\b(?: \w+){0,3} been\b", p):
        return "eng-voice-perfect"
    if re.search(r"\b(?:is|are|am|was|were|get|gets|got)\b", p):
        return "eng-voice-simple"
    return None


CMD = r"\b(?:ordered|commanded|requested|advised|forbade|urged|instructed|warned|begged|suggested|proposed|implored|cautioned|directed|encouraged|reminded|pleaded|entreated|invited|told|asked)\b[^.?]{0,45}?\b(?:not )?to (?!me\b|him\b|her\b|us\b|them\b|the\b)\w+|\b(?:suggested|proposed)\b|\bforbade\b|let us|let's"


def narration(r):
    t, right, _ = parts(r)
    b = body(t)
    qd = lambda x: bool(re.search(r"\"|(?:^|[\s,])'(?=\w)|'$", x))  # noqa: E731
    td = re.search(r"in(?:to)? direct|direct (?:speech|form|narration) (?:of|conversion)|indirect (?:to|into) direct|provided in indirect", t, re.I)
    ti = re.search(r"in(?:to)? (?:indirect|reported)|(?:indirect|reported) (?:speech|form|narration) (?:of|conversion)|direct (?:to|into) indirect|provided in direct", t, re.I)
    if td and not re.search(r"direct/indirect|direct / indirect|indirect/direct", t, re.I) and not ti:
        return "eng-narr-todirect"
    if qd(right) and not qd(b):
        return "eng-narr-todirect"
    if not right:
        return None
    direct, ind = b, right.lower()
    m = re.search(r"\"(.*)\"|\"(.*)$|(?:^|[\s,])'(.*)'|^(.*)\"", direct)
    said = next((g for g in (m.groups() if m else ()) if g), direct)
    if re.search(r"!|\b(?:hurrah|alas|bravo|wow|good (?:morning|evening|night|afternoon)|may (?:you|god|she|he)|long live|congratulations|welcome|thank you|happy)\b", said, re.I) and re.search(r"exclaim|wish|pray|bade|greet|congratulat|thank|bless|joy|sorrow|great|very|regret", ind):
        return "eng-narr-exclaim"
    if re.search(r"\b(?:asked|enquired|inquired|wondered|wanted to know|asks|questioned|demanded)\b.{0,40}\b(?:if|whether|what|why|when|where|who|whom|whose|which|how)\b", ind) or (said.rstrip(" .,").endswith("?") and not re.search(r"request", ind)):
        return "eng-narr-question"
    if re.search(CMD, re.sub(r"\b(?:had|have|has|wanted|going|used|ought|able) to \w+", " ", ind)):
        return "eng-narr-command"
    head = direct.replace(said, " ").lower()
    if re.search(r"\b(?:says?|will say|tells?|has said|have said)\b", head):
        return "eng-narr-present"
    if re.search(rf"\b{MODAL}\b|'ll\b", said, re.I):
        return "eng-narr-modal"
    return "eng-narr-statement"


# ---------------------------------------------------------------- grammar points, from the worked solution
SOL = [
    ("order", r"question tag|tag question|redundan|superfluous|repetit|inversion|inverted|word order|order of (?:the )?(?:words|adjectives)|double negative|unnecessary (?:use|repetition)"),
    ("cond", r"conditional|subjunctive|had better|would rather|\bif[- ]clause|\bmodals?\b"),
    ("sva", r"subject[- –]*verb|verb (?:must|should|to|has to) agree|agree(?:s|ment)? with (?:the |its )?(?:singular|plural|subject)|singular verb|plural verb|singular subject|plural subject|subject.{0,60}(?:is|being) (?:singular|plural|third person)|third person singular"),
    ("adj", r"superlative|comparative|degree of comparison|adverb|adjective"),
    ("pronoun", r"pronoun|relative clause|possessive case|reflexive|antecedent"),
    ("article", r"\barticles?\b|determiner|quantifier|uncountable noun.{0,80}(?:much|little)|countable nouns?.{0,60}(?:many|few)|'(?:much|many|few|little|an?|the)'"),
    ("nonfinite", r"gerund|infinitive|participle|base form|bare|\+ ?v-?ing|\bing form|'-?ing' form|verb \+ ing|first form"),
    ("prep", r"preposition"),
    ("conj", r"conjunction|parallel|correlative|connector|no sooner|hardly|scarcely|not only|linker"),
    ("noun", r"uncountable|plural (?:form|noun)|singular (?:form|noun)|one of the|collective noun|apostrophe|noun form|\bnouns?\b"),
    ("tense", r"\btenses?\b|past form|past participle|present perfect|simple past|past simple|third form|second form|continuous|perfect"),
]
RX = [(k, re.compile(p, re.I)) for k, p in SOL]
W = re.compile(r"[a-z']+")
PREPS = set("in on at by to for of off with from into onto upon over under about above below across after against along among amongst around before behind beneath beside besides between beyond down during except near out since through throughout till until toward towards up within without".split())
ARTS = set("a an the much many few little some any less fewer".split())
PRON = set("i me my mine myself he him his himself she her hers herself it its itself we us our ours ourselves they them their theirs themselves you your yours yourself who whom whose which that one oneself".split())
BE = set("is are was were am be been being has have had do does did will would shall should can could may might must not".split())
CONJ = set("and but or nor so because as although though if unless while whereas than then when that yet lest whether either neither not only also".split())


def stem(w):
    return re.sub(r"(?:ied|ies|ying|ing|ed|es|s|en|e|d|y)$", "", w)


def by_diff(old, new):
    """Grammar point from the words that changed; None if the change is not clear-cut."""
    a, b = Counter(W.findall(old.lower())), Counter(W.findall(new.lower()))
    gone, came = a - b, b - a
    ch = set(gone) | set(came)
    if not ch:
        return "order"
    if ch <= PREPS: return "prep"
    if ch <= ARTS: return "article"
    if ch <= PRON: return "pronoun"
    if ch <= CONJ and ch - {"not"}: return "conj"
    num = [{"is", "are"}, {"was", "were"}, {"has", "have"}, {"does", "do"}]
    if ch in num: return "sva"
    if ch <= BE: return "tense"
    c = ch - BE
    st = {stem(w) for w in c}
    if len(st) == 1:
        if any(w.endswith("ly") for w in c): return "adj"
        return "tense" if (ch & BE) or any(w.endswith(("ed",)) for w in c) and not any(w.endswith("ing") for w in c) else None
    return None


def grammar(r, key):
    t, right, others = parts(r)
    if re.search(r"no (?:improvement|substitution|error|correction|change)|^(?:the )?original", right, re.I) or re.match(r"\W*no\W*$", right, re.I):
        return "none"
    if key == "err":  # options are only the labels of the parts: "(D) No error"
        k = re.sub(r"\W", "", right)
        after = re.search(r"no error\W*([1-4a-e])\W*$", t, re.I)  # "... No error (D)"
        if len(k) == 1 and (after.group(1).lower() == k.lower() if after else re.search(rf"\(?\b{k}\)\W*no error", t, re.I)):
            return "none"
    if key == "imp":
        raw = (r["text"] or "").replace("’", "'")
        ex = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", raw)
        spans = [m for m in re.findall(r"__\W*(.+?)\W*__|<u>(.+?)</u>|\*\*\*(.+?)\*\*\*|\(([^)]{3,})\)", ex)]
        spans = [clean(x) for m in spans for x in m if x]
        if spans:
            g = by_diff(spans[-1], right)
            if g:
                return g
    s = clean(r["sol"])
    if len(s) > 60:
        s = re.split(r"Additional Information|Hence, the|Mistake Points", s)[0][:900]
        hits = []
        for i, (k, p) in enumerate(RX):
            f = list(p.finditer(s))
            if f:
                hits.append((-len(f) + f[0].start() / 300, i, k))
        if hits:
            return min(hits)[2]
        if key == "imp" and re.search(r"\bmeans?\b|meaning|refers to|idiom|phrase", s, re.I):
            return "vocab"
    return None


def load():
    seq, pats = 0, []
    for ch in tax_english.T.chapters:
        for p in ch["patterns"]:
            seq += 1
            pats.append({"id": p["slug"], "chapter": ch["slug"], "rules": {**p["rules"], "seq": seq}})
    rk = Ranker(pats)
    for line in (HERE.parent / "_out" / "other_questions.jsonl").open(encoding="utf-8"):
        r = json.loads(line)
        if r["subj"] == "ENGLISH":
            yield r, rk.pick(r["ch"], match_text(r["text"], r["opts"], r["norm"]), r["src"] in PAPER_SOURCES)["id"]


def main():
    read = {}
    f = HERE / "grammar_read.txt"
    if f.exists():
        for line in f.read_text(encoding="utf-8").splitlines():
            if line.strip() and line[0] != "#":
                code, g = line.split()[:2]
                read[code] = g
    slugs = {p["slug"] for c in tax_english.T.chapters for p in c["patterns"]}
    out, todo = {}, {"imp": [], "err": []}
    for r, slug in load():
        tag = None
        if slug == "eng-voice-any": tag = voice(r)
        elif slug == "eng-narr-any": tag = narration(r)
        elif slug in ("eng-imp-any", "eng-err-any"):
            key = slug[4:7]
            g = read.get(r["code"]) or grammar(r, key)
            if g: tag = f"eng-{key}-{g}" if g in {"none", *(x[0] for x in tax_english.GRAMMAR)} else g
            else: todo[key].append(r)
        if tag:
            assert tag in slugs, (r["code"], tag)
            out[r["code"]] = tag
    if len(sys.argv) > 2 and sys.argv[1] == "check":  # everything not read yet, with the guess
        todo = {k: [r for r, s in load() if s == f"eng-{k}-any" and r["code"] not in read and not out.get(r["code"], "").endswith("-none")] for k in todo}
    if len(sys.argv) > 2 and sys.argv[1] in ("todo", "check"):
        for r in todo[sys.argv[2]]:
            t, right, _ = parts(r)
            b = body(re.sub(r"(?i)^.*?(?:no improvement[^A-Za-z]*(?:option)?|no error[^A-Za-z(]*(?:option)?|no substitution[^A-Za-z]*)\s*[.:]\s*", "", t) if len(t) > 170 else t) or t
            if sys.argv[2] == "err":
                k = re.sub(r"\W", "", right)
                ps = re.split(r"\(?\b([1-4A-Ea-e])\)\W*", b)
                if len(k) == 1 and len(ps) > 4:
                    b = "".join((f"[[{ps[i].strip()}]]" if ps[i + 1].lower() == k.lower() else ps[i]) for i in range(0, len(ps) - 1, 2)); right = ""
                elif right in b:
                    b = b.replace(right, f"[[{right}]]"); right = ""
            print(r["code"], "|", out.get(r["code"], "--?")[8:], "|", b[-210:], "=>", right)
        return
    if len(sys.argv) > 2 and sys.argv[1] == "show":
        import random
        random.seed(3)
        by = {}
        for r, _ in load():
            if r["code"] in out: by.setdefault(out[r["code"]], []).append(r)
        for s in sys.argv[2].split(","):
            print("##", s, len(by.get(s, [])))
            for r in random.sample(by.get(s, []), min(len(by.get(s, [])), int(sys.argv[3]))):
                t, right, _ = parts(r)
                print("-", r["code"], body(t)[-190:], "=>", right[:120])
        return
    (HERE / "answer_tags_english.txt").write_text("".join(f"{c} {s}\n" for c, s in sorted(out.items())), encoding="utf-8")
    for s, n in sorted(Counter(out.values()).items()): print(f"{n:5} {s}")
    print("todo", {k: len(v) for k, v in todo.items()})


if __name__ == "__main__":
    main()
