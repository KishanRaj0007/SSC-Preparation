"""Write the sub-patterns of Reasoning, English, GA and Computer to prisma/seed-data/subpatterns.json (read by db:seed)."""
import json
import re
from pathlib import Path

import tax_computer, tax_english, tax_ga, tax_reasoning

out, seen = [], set()
for m in (tax_reasoning, tax_english, tax_ga, tax_computer):
    chapters = []
    for c in m.T.chapters:
        pats = []
        for p in c["patterns"]:
            assert p["slug"] not in seen, p["slug"]
            seen.add(p["slug"])
            assert p["description"] and p["approach"], p["slug"]
            for k in ("any", "all", "none"):
                for r in p["rules"].get(k, []):
                    re.compile(re.sub(r"^(re|q):", "", r))
            pats.append(p)
        chapters.append({**c, "patterns": pats})
    out.append({"subject": m.T.subject, "chapters": chapters})
    print(m.T.subject, len(chapters), "chapters", sum(len(c["patterns"]) for c in chapters), "sub-patterns")
dst = Path(__file__).resolve().parents[2] / "prisma" / "seed-data" / "subpatterns.json"
dst.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
