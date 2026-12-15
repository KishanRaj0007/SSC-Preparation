"""Step 1: audit the Maths questions in the local database -> notes_build/db_audit.json.

Run:  notes_build\\.venv\\Scripts\\python.exe notes_build\\audit.py
Reads DATABASE_URL from .env. Read-only (SELECT only).
"""
from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from pathlib import Path

import psycopg
from psycopg.rows import dict_row

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(__file__).resolve().parent / "db_audit.json"


def db_url() -> str:
    for line in (ROOT / ".env").read_text(encoding="utf-8").splitlines():
        m = re.match(r'\s*DATABASE_URL\s*=\s*"?([^"]+)"?', line)
        if m:
            return re.sub(r"[?&]schema=[^&]*", "", m.group(1))
    raise SystemExit("DATABASE_URL not found in .env")


# Concept checklist: name -> regex (case-insensitive). Counted over question text + options.
CONCEPTS: dict[str, str] = {
    # number system
    "divisibility": r"divisib|divided by|remainder", "unit digit": r"unit(?:'s)? digit|units? place", "last two digits": r"last two digits",
    "number of factors": r"number of (?:factors|divisors)|how many factors", "sum of factors": r"sum of (?:all )?(?:the )?(?:factors|divisors)",
    "prime": r"\bprime", "co-prime": r"co-?prime", "trailing zeros": r"zeros? at the end|trailing zero|number of zeroes",
    "recurring decimal": r"recurring|\\overline|\\bar\{|repeating decimal", "place value": r"place value|face value",
    "consecutive numbers": r"consecutive", "even/odd": r"\b(?:even|odd) number", "largest/smallest n-digit": r"(?:largest|smallest|greatest|least) (?:\w+ )?(?:\d|two|three|four|five|six)[- ]digit",
    "remainder theorem (power)": r"\^\{?\d{2,}|raised to the power", "factorial": r"factorial|\d!",
    # hcf lcm
    "hcf": r"\bhcf|\bh\.c\.f|highest common factor|greatest common", "lcm": r"\blcm|\bl\.c\.m|least common multiple|lowest common",
    "bells/traffic lights": r"bells?|toll|traffic", "hcf of fractions": r"hcf of .*?/|lcm of .*?/",
    # simplification
    "bodmas/vbodmas": r"simplify|simplified|bodmas|of\s*\d+\s*÷|÷.*×|×.*÷", "continued fraction": r"\\cfrac|1\s*\+\s*\\frac\{1\}\{1\s*\+", "square root": r"\\sqrt|square root",
    "cube root": r"cube root|\\sqrt\[3\]", "approximation": r"approximate|nearly|closest", "comparison of fractions": r"(?:largest|smallest|ascending|descending) (?:fraction|order)|which of the following is (?:the )?(?:largest|smallest)",
    # surds & indices
    "surds": r"surd|\\sqrt\{\d+\}\s*[+-]\s*\\sqrt", "exponents": r"\^\{?-?\d+/\d+|exponent|indices|power",
    "rationalise": r"rationali", "nested root": r"\\sqrt\{[^}]*\\sqrt",
    # percentage / P&L / interest
    "percentage change": r"increase[sd]? by|decrease[sd]? by|per ?cent", "successive change": r"successive|then (?:increased|decreased)",
    "population/depreciation": r"population|depreciat", "election/votes": r"vote|election|candidate", "expenditure/consumption": r"consumption|expenditure|spend",
    "marked price/discount": r"marked price|discount|list price", "successive discount": r"successive discount|two successive",
    "false weight": r"false weight|faulty|weighs? \d+ ?g(?:m|rams?)? (?:instead|for)|dishonest", "cost price/selling price": r"cost price|selling price|\bc\.?p\b|\bs\.?p\b",
    "profit/loss percent": r"profit|loss|gain", "simple interest": r"simple interest|\bs\.?i\.?\b", "compound interest": r"compound|compounded",
    "half-yearly/quarterly": r"half[- ]yearly|quarterly|half-year", "ci-si difference": r"difference between (?:the )?(?:compound|simple)",
    "instalment": r"instal?ment|equal annual", "doubles/triples": r"double|triple|becomes \d+ times",
    # ratio etc
    "ratio": r"\bratio\b|:\s*\d", "proportion (mean/third/fourth)": r"mean proportional|third proportional|fourth proportional|proportion",
    "income/expenditure ratio": r"income|savings?", "coins/notes": r"coins?|notes? of|rupee coins", "partnership": r"partner|invest|capital",
    "mixture/alligation": r"mixture|alligation|milk|water|alloy|solution|concentration", "replacement": r"replaced|drawn off|taken out and",
    "average": r"\baverage|\bmean\b", "average age/weight/runs": r"average (?:age|weight|score|run|salary|marks)", "batting average": r"innings|batsman|wicket",
    "ages": r"\bage\b|years? (?:ago|hence)|older|younger",
    # time & work / tsd
    "time and work": r"can (?:complete|finish|do)|work|job|days", "efficiency": r"efficien|as efficient", "wages": r"wage|earn|paid|payment",
    "men-days (MDH)": r"men|women|boys|children", "pipes/cisterns": r"pipe|tap|cistern|tank|leak", "speed/distance/time": r"speed|km/h|km/hr|m/s|distance",
    "trains": r"train|platform|pole|bridge", "relative speed": r"opposite direction|same direction|towards each other|overtake", "average speed": r"average speed",
    "boats & streams": r"boat|stream|upstream|downstream|current", "races": r"\brace\b|start of|beats|dead heat", "circular track": r"circular (?:track|path|field)",
    "late/early": r"late|early|reaches? \d+ minutes",
    # algebra
    "identities a+b": r"a\s*\+\s*b|\(a\+b\)", "x + 1/x": r"x\s*\+\s*\\frac\{1\}\{x\}|x\s*\+\s*1/x", "cubes identity": r"\^3|\^\{3\}|cube",
    "a^3+b^3+c^3-3abc": r"3abc|a\^3\s*\+\s*b\^3\s*\+\s*c\^3", "quadratic equation": r"quadratic|roots?|x\^2|x\^\{2\}", "linear equations": r"linear equation|simultaneous|system of equations|lines? represented",
    "polynomial/remainder": r"polynomial|divided by \(x|factor of|zeroes? of", "inequality/min-max": r"minimum value|maximum value|least value|greatest value",
    "value putting": r"if a \+ b \+ c = 0|a\+b\+c=0", "graphs of lines": r"graph|intersect|x-axis|y-axis",
    # geometry
    "triangle angles": r"triangle|\\triangle|Δ|∆", "angle bisector": r"bisector|bisects", "centroid": r"centroid|median", "incentre": r"incent(?:re|er)|incircle|inradius|in-radius",
    "circumcentre": r"circumcent(?:re|er)|circumcircle|circumradius|circum-radius", "orthocentre": r"orthocent(?:re|er)|altitude",
    "similar triangles": r"similar|\\sim|∼", "congruence": r"congruent|\\cong", "pythagoras": r"right[- ]angled|right angle|hypotenuse|pythag",
    "isosceles/equilateral": r"isosceles|equilateral", "circle chord": r"chord", "tangent": r"tangent", "secant/power of point": r"secant|produced to meet|PA\s*×\s*PB",
    "cyclic quadrilateral": r"cyclic", "angle in semicircle/arc": r"semicircle|subtend|arc", "common tangent": r"(?:direct|transverse) common tangent|common tangent",
    "polygon": r"polygon|hexagon|pentagon|octagon|decagon|interior angle|exterior angle|diagonals", "quadrilateral": r"parallelogram|rhombus|trapezium|square|rectangle|kite",
    "parallel lines/transversal": r"parallel|transversal", "midpoint theorem": r"mid-?point", "area ratio": r"ratio of (?:the )?areas?", "external bisector": r"external(?:ly)? bisect",
    # mensuration
    "area of triangle/heron": r"heron|semi-?perimeter|area of (?:the |a )?triangle", "circle area/circumference": r"circumference|area of (?:the |a )?circle|radius|diameter",
    "sector/arc length": r"sector|arc length|length of (?:the )?arc", "ring/path": r"\bpath\b|\bring\b|circular track|border|veranda", "wire bent": r"wire|bent|reshaped|melted|recast",
    "cube/cuboid": r"\bcube\b|cuboid|cubical|rectangular box|room", "cylinder": r"cylind", "cone": r"\bcone|conical", "sphere/hemisphere": r"sphere|hemispher|ball",
    "frustum": r"frustum|bucket", "prism/pyramid": r"prism|pyramid|tetrahedron", "surface area": r"surface area|curved surface|total surface|lateral",
    "volume": r"volume|capacity|litres", "rolling/painting cost": r"cost of (?:painting|polishing|fencing|plastering|carpeting|levelling)|per sq",
    # trig
    "trig ratios": r"\\(?:sin|cos|tan)\b|\b(?:sin|cos|tan)\s*(?:\^|²|\(|θ|\\theta|[A-Z]\b|\d)", "sec/cosec/cot": r"\\(?:sec|csc|cot)\b|\bcosec|\b(?:sec|cot)\s*(?:\^|²|\(|θ|\\theta|[A-Z]\b|\d)", "trig identities (squares)": r"\\(?:sin|cos|tan|sec|csc|cot)\^\{?2|\b(?:sin|cos|tan|sec|cosec|cot)\s*(?:\^\{?2|²)",
    "complementary angles": r"90\s*°?\s*-|\(90|complementary", "standard angle values": r"30\s*°|45\s*°|60\s*°|30\^\\circ|45\^\\circ|60\^\\circ",
    "max/min of trig": r"maximum value of .*(?:sin|cos)|minimum value of .*(?:sin|cos)", "compound angle": r"\\sin\s*\(?A\s*[+-]\s*B|sin\(a\s*[+-]\s*b|\\tan\s*\(?A\s*[+-]", "radian/degree": r"radian|\\pi\s*/|degree",
    "heights & distances": r"angle of elevation|angle of depression|elevation|depression|tower|pole|building|kite",
    # coord / stats / prob / DI
    "coordinates/slope": r"slope|coordinates?|\(\s*-?\d+\s*,\s*-?\d+\s*\)", "distance/section formula": r"section formula|divides the line|distance between the points",
    "mean/median/mode": r"\bmedian|\bmode\b|\bmean\b", "range/variance/sd": r"range|variance|standard deviation|deviation", "frequency distribution": r"frequency|class interval|cumulative",
    "probability": r"probabilit|dice|die\b|coin|cards?\b|drawn at random", "table DI": r"table|following data", "bar/pie/line DI": r"bar graph|pie chart|pie-chart|line graph|histogram|chart",
}
CONCEPT_RX = {k: re.compile(v, re.I) for k, v in CONCEPTS.items()}


def text_of(q: dict) -> str:
    opts = q.get("options") or []
    return q["text"] + " " + " ".join(str(o.get("text", "")) for o in opts if isinstance(o, dict))


def short(s: str | None, n: int) -> str:
    s = re.sub(r"\s+", " ", s or "").strip()
    return s if len(s) <= n else s[: n - 1] + "…"


def main() -> None:
    with psycopg.connect(db_url(), row_factory=dict_row) as conn:
        chapters = conn.execute('''
            SELECT c.id, c."order", c.name, c.slug FROM "Chapter" c JOIN "Subject" s ON s.id=c."subjectId"
            WHERE s.code='MATH' ORDER BY c."order"''').fetchall()
        qs = conn.execute('''
            SELECT q.id, q.code, q."chapterId", q.text, q.options, q."correctKey", q."examYear", q."examTier", q."examRaw",
                   q."hasDiagram", q.difficulty, q."textStatus"::text ts, q."duplicateOfId" IS NOT NULL dup,
                   (q.solution IS NOT NULL AND q.solution <> '') has_sol,
                   COALESCE(array_agg(p.slug) FILTER (WHERE p.slug IS NOT NULL), '{}') pats
            FROM "Question" q JOIN "Subject" s ON s.id=q."subjectId"
            LEFT JOIN "QuestionPattern" qp ON qp."questionId"=q.id LEFT JOIN "Pattern" p ON p.id=qp."patternId"
            WHERE s.code='MATH' GROUP BY q.id''').fetchall()
        pats = conn.execute('''
            SELECT p.id, p.slug, p.name, p."chapterId", p.description, p.approach, p.shortcuts, p.traps, p."parentId",
                   (SELECT count(*) FROM "QuestionPattern" qp WHERE qp."patternId"=p.id) linked
            FROM "Pattern" p JOIN "Subject" s ON s.id=p."subjectId" WHERE s.code='MATH' ORDER BY linked DESC''').fetchall()

    by_ch: dict[str | None, list[dict]] = defaultdict(list)
    for q in qs:
        by_ch[q["chapterId"]].append(q)
    pat_name = {p["slug"]: p["name"] for p in pats}

    out_chapters = []
    for c in chapters:
        rows = by_ch.get(c["id"], [])
        usable = [q for q in rows if q["correctKey"] and q["ts"] != "UNRESOLVED"]
        years = [q["examYear"] for q in rows if q["examYear"]]
        concept_hits: Counter = Counter()
        concept_example: dict[str, str] = {}
        for q in rows:
            t = text_of(q)
            for k, rx in CONCEPT_RX.items():
                if rx.search(t):
                    concept_hits[k] += 1
                    concept_example.setdefault(k, q["code"])
        pat_counts = Counter(s for q in rows for s in q["pats"])
        ch_pats = [p for p in pats if p["chapterId"] == c["id"] or p["slug"] in pat_counts]
        # samples: one per linked pattern, Tier-II, hardest, diagram-based, unlinked edge cases, newest
        picked: list[dict] = []
        seen: set[str] = set()

        def take(cands: list[dict], n: int, why: str) -> None:
            for q in cands:
                if len([x for x in picked if x["why"] == why]) >= n:
                    break
                if q["id"] in seen:
                    continue
                seen.add(q["id"])
                picked.append({"why": why, "code": q["code"], "year": q["examYear"], "tier": q["examTier"], "exam": short(q["examRaw"], 80),
                               "patterns": [pat_name.get(s, s) for s in q["pats"]], "text": short(q["text"], 420),
                               "options": [short(str(o.get("text", "")), 80) for o in (q["options"] or []) if isinstance(o, dict)],
                               "correct": q["correctKey"], "hasDiagram": q["hasDiagram"]})

        newest = sorted(usable, key=lambda q: (q["examYear"] or 0), reverse=True)
        for slug, _ in pat_counts.most_common():
            take([q for q in newest if slug in q["pats"]], 1, f"pattern:{pat_name.get(slug, slug)}")
        take([q for q in newest if q["examTier"] == 2], 3, "tier-2")
        take(sorted(usable, key=lambda q: -(q["difficulty"] or 0)), 2, "hardest")
        take([q for q in newest if q["hasDiagram"]], 2, "diagram")
        take([q for q in newest if not q["pats"]], 4, "no-pattern edge case")
        take(newest, 2, "newest")

        out_chapters.append({
            "order": c["order"], "name": c["name"], "slug": c["slug"], "questions": len(rows), "usable": len(usable),
            "tier": {"I": sum(q["examTier"] == 1 for q in rows), "II": sum(q["examTier"] == 2 for q in rows), "unstated": sum(q["examTier"] is None for q in rows)},
            "years": [min(years), max(years)] if years else None,
            "withDiagram": sum(q["hasDiagram"] for q in rows), "duplicates": sum(q["dup"] for q in rows),
            "withoutSolution": sum(not q["has_sol"] for q in rows), "unlinkedToPattern": sum(not q["pats"] for q in rows),
            "patterns": [{"name": p["name"], "slug": p["slug"], "linked": pat_counts.get(p["slug"], 0), "description": short(p["description"], 300),
                          "approach": short(p["approach"], 600), "shortcuts": short(p["shortcuts"], 400), "traps": short(p["traps"], 400)}
                         for p in sorted(ch_pats, key=lambda p: -pat_counts.get(p["slug"], 0))],
            "concepts": [{"concept": k, "questions": n, "example": concept_example[k]} for k, n in concept_hits.most_common() if n >= 1],
            "samples": picked,
        })

    orphan = by_ch.get(None, [])
    audit = {
        "subject": "MATH",
        "totals": {"chapters": len(chapters), "questions": len(qs), "usable": sum(c["usable"] for c in out_chapters),
                   "patterns": len(pats), "questionsWithoutChapter": len(orphan)},
        "questionsWithoutChapter": [{"code": q["code"], "text": short(q["text"], 300)} for q in orphan],
        "chapters": out_chapters,
    }
    OUT.write_text(json.dumps(audit, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(chapters)} chapters, {len(qs)} questions, {len(pats)} patterns -> {OUT}")
    for c in out_chapters:
        top = ", ".join(f"{x['concept']}({x['questions']})" for x in c["concepts"][:8])
        print(f"{c['order']:>2} {c['name']:<26} {c['questions']:>4} q  pats {len(c['patterns'])}  | {top}")


if __name__ == "__main__":
    main()
