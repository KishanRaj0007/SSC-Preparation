"""Read-only: per sub-pattern Tier-I / Tier-II counts -> patterns/coverage.md."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from audit import db_url
import psycopg
from psycopg.rows import dict_row

SQL = '''SELECT c."order" co, c.name ch, p.slug, p.name, (p.rules->>'seq')::int seq,
  count(q.id) FILTER (WHERE q."examTier"=1) t1, count(q.id) FILTER (WHERE q."examTier"=2) t2, max(q."examYear") last
  FROM "Pattern" p JOIN "Chapter" c ON c.id=p."chapterId"
  LEFT JOIN "QuestionPattern" qp ON qp."patternId"=p.id LEFT JOIN "Question" q ON q.id=qp."questionId" AND q."duplicateOfId" IS NULL
  WHERE p.rules ? 'seq' GROUP BY 1,2,3,4,5 ORDER BY co, seq'''
with psycopg.connect(db_url(), row_factory=dict_row) as conn:
    rows = conn.execute(SQL).fetchall()
lines = ["# Maths sub-pattern coverage", "", "Unique questions (near-duplicates excluded). Tier-II status: 🔴 < 5 · 🟠 5–9 · 🟢 ≥ 10.", ""]
cur = None; red = amber = green = 0
for r in rows:
    if r["ch"] != cur:
        cur = r["ch"]; lines += ["", f"## {cur}", "", "| Sub-pattern | Tier-I | Tier-II | Latest | Tier-II status |", "|---|---:|---:|---:|---|"]
    s = "🔴" if r["t2"] < 5 else "🟠" if r["t2"] < 10 else "🟢"
    red += s == "🔴"; amber += s == "🟠"; green += s == "🟢"
    lines.append(f"| {r['name']} | {r['t1']} | {r['t2']} | {r['last'] or '—'} | {s} |")
lines[2] += f"  \nTotals: {len(rows)} sub-patterns — 🔴 {red} · 🟠 {amber} · 🟢 {green}."
out = Path(__file__).resolve().parent / "coverage.md"
out.write_text("\n".join(lines) + "\n", encoding="utf-8")
print(out, len(rows), "red", red, "amber", amber, "green", green)
zero = [r["name"] for r in rows if r["t1"] + r["t2"] == 0]
print("no questions at all:", zero)
