"""Builds exports/SSC_CGL_Maths_Master_Notes.pdf and .docx from notes_build/chapters/*.md.

  notes_build\\.venv\\Scripts\\python.exe notes_build\\build.py          (both)
  notes_build\\.venv\\Scripts\\python.exe notes_build\\build.py pdf      (PDF only)

PDF : Markdown -> Pandoc (HTML + MathML) -> Edge headless print -> PyMuPDF (running header, page numbers,
      contents page numbers from the real layout, two passes).
DOCX: Markdown -> Pandoc (native Word equations, OMML) with a styled reference.docx; contents is a Word TOC
      field that Word fills in when the file is opened.
"""
from __future__ import annotations

import html
import json
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

import pymupdf
import pypandoc

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CH_DIR = HERE / "chapters"
OUT_DIR = ROOT / "exports"
TMP = HERE / "_out"
NAME = "SSC_CGL_Maths_Master_Notes"
TITLE = "SSC CGL 2027 Mathematics Master Notes"
PANDOC = pypandoc.get_pandoc_path()
EDGE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")
FONT = Path(r"C:\Windows\Fonts\segoeui.ttf")
FONT_B = Path(r"C:\Windows\Fonts\segoeuib.ttf")

PARTS = [
    ("Arithmetic", ["percentage", "profit-loss-discount", "simple-interest", "compound-interest", "ratio-proportion", "partnership",
                    "mixture-alligation", "average", "problems-on-ages", "time-work", "pipes-cisterns", "time-speed-distance", "boats-streams"]),
    ("Number System", ["number-system", "hcf-lcm", "simplification", "surds-indices"]),
    ("Algebra", ["algebra"]),
    ("Geometry", ["geometry", "coordinate-geometry"]),
    ("Mensuration", ["mensuration-2d", "mensuration-3d"]),
    ("Trigonometry", ["trigonometry", "heights-distances"]),
    ("Statistics, Probability & DI", ["statistics", "probability", "data-interpretation"]),
]
ORDER = [s for _, slugs in PARTS for s in slugs]
PART_OF = {s: p for p, slugs in PARTS for s in slugs}


def audit() -> dict:
    return {c["slug"]: c for c in json.loads((HERE / "db_audit.json").read_text(encoding="utf-8"))["chapters"]}


def chapter_files() -> list[tuple[int, str, Path]]:
    files = {re.sub(r"^\d+_", "", p.stem): p for p in CH_DIR.glob("*.md")}
    missing = [s for s in ORDER if s not in files]
    if missing:
        print("WARNING: no chapter file yet for:", ", ".join(missing))
    return [(i + 1, s, files[s]) for i, s in enumerate(ORDER) if s in files]


# ── raw blocks ─────────────────────────────────────────────────────────────
def raw(fmt: str, body: str) -> str:
    return f"\n```{{={fmt}}}\n{body}\n```\n"


def xml_esc(s: str) -> str:
    return html.escape(s, quote=False)


def notes_pages(label: str) -> str:
    h = "".join(f'<div class="notes-page"><div class="lbl">{html.escape(label)}</div><div class="rule">' + '<i></i>' * 32 + '</div></div>' for _ in range(2))
    rows = "".join('<w:tr><w:trPr><w:trHeight w:val="425" w:hRule="exact"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="5000" w:type="pct"/></w:tcPr><w:p/></w:tc></w:tr>' for _ in range(31))
    tbl = ('<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:right w:val="nil"/>'
           '<w:bottom w:val="single" w:sz="4" w:color="D9D9D9"/><w:insideH w:val="single" w:sz="4" w:color="D9D9D9"/><w:insideV w:val="nil"/></w:tblBorders>'
           '<w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="10000"/></w:tblGrid>' + rows + '</w:tbl>')
    page = ('<w:p><w:r><w:br w:type="page"/></w:r></w:p>'
            f'<w:p><w:pPr><w:pStyle w:val="NotesLabel"/></w:pPr><w:r><w:t xml:space="preserve">{xml_esc(label)}</w:t></w:r></w:p>' + tbl)
    return raw("html", h) + raw("openxml", page + page)


def cover() -> str:
    h = (f'<section class="cover"><div class="k">SSC CGL 2027 · Quantitative Aptitude</div><h1 class="t">Mathematics<br>Master Notes</h1>'
         '<div class="s">Exam-ready theory, formulas, shortcuts and PYQ patterns<br>built from the Maths questions in your CGL Prep OS question bank</div>'
         '<div class="band">Arithmetic · Number System · Algebra · Geometry · Mensuration · Trigonometry · Statistics · Probability · DI</div></section>')

    def para(text: str, size: int, bold=False, color="111827", before=0, after=120) -> str:
        b = "<w:b/>" if bold else ""
        return (f'<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="{before}" w:after="{after}"/></w:pPr>'
                f'<w:r><w:rPr>{b}<w:color w:val="{color}"/><w:sz w:val="{size}"/></w:rPr><w:t xml:space="preserve">{xml_esc(text)}</w:t></w:r></w:p>')
    x = (para("SSC CGL 2027 · QUANTITATIVE APTITUDE", 24, True, "5B21B6", 3600) + para("Mathematics Master Notes", 64, True, "111827", 200, 240)
         + para("Exam-ready theory, formulas, shortcuts and PYQ patterns", 26, False, "4B5563")
         + para("built from the Maths questions in your CGL Prep OS question bank", 26, False, "4B5563")
         + para("Arithmetic · Number System · Algebra · Geometry · Mensuration · Trigonometry · Statistics · Probability · DI", 20, False, "4B5563", 600)
         + '<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
    return raw("html", h) + raw("openxml", x)


def toc_block(entries: list[tuple[str, str, str]], pages: dict[str, int] | None) -> str:
    """entries: (anchor, title, part). HTML gets real links (page numbers filled after pass 1); Word gets a TOC field."""
    rows, last = [], None
    for anchor, title, part in entries:
        if part != last:
            rows.append(f'<div class="part">{html.escape(part)}</div>')
            last = part
        pg = str(pages.get(anchor, "")) if pages else "000"
        rows.append(f'<a href="#{anchor}"><span class="t">{html.escape(title)}</span><span class="dots"></span><span class="pg">{pg}</span></a>')
    h = '<section class="toc"><h1 class="toc-title">Contents</h1>' + "".join(rows) + "</section>"
    x = ('<w:p><w:pPr><w:pStyle w:val="TOCHeading"/></w:pPr><w:r><w:t>Contents</w:t></w:r></w:p>'
         '<w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-1" \\h \\z \\u </w:instrText></w:r>'
         '<w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>Word fills in this table of contents when the file is opened (choose Yes to update fields). '
         'If it does not: right-click here → Update Field → Update entire table.</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>')
    return raw("html", h) + raw("openxml", x)


# ── markdown preprocessing ─────────────────────────────────────────────────
def stats_line(a: dict) -> str:
    t = a["tier"]
    yrs = (str(a['years'][0]) if a['years'][0] == a['years'][1] else f"{a['years'][0]}–{a['years'][1]}") if a.get("years") else "years not stated"
    pats = ", ".join(f"{p['name']} ({p['linked']})" for p in a["patterns"] if p["linked"]) or "no pattern tags yet"
    return (f"\n::: {{.chapter-meta custom-style=\"Chapter Meta\"}}\nYour bank: **{a['questions']} PYQ{'' if a['questions'] == 1 else 's'}** (Tier-I {t['I']}, Tier-II {t['II']}"
            f"{', tier not stated ' + str(t['unstated']) if t['unstated'] else ''}) · {yrs} · tagged patterns: {pats}\n:::\n")


FIG_RX = re.compile(r"\{\{FIG\s+([\w,]+)(?:\s+\"([^\"]*)\")?\}\}")


def figs_md(m: re.Match) -> str:
    names = m.group(1).split(",")
    cap = m.group(2) or ""
    imgs = []
    for n in names:
        if not (HERE / "figs" / f"{n}.svg").exists():
            raise SystemExit(f"missing figure {n}")
        imgs.append(f"![{cap if len(names) == 1 else ''}](figs/{n}){{width={'36%' if len(names) == 1 else str(int(92 / len(names))) + '%'}}}")
    if len(names) == 1:
        return "\n" + imgs[0] + "\n"
    body = "\n\n".join(imgs)
    capline = f"\n\n*{cap}*" if cap else ""
    return f"\n::: figrow\n{body}\n:::\n{capline}\n"


def prep_chapter(n: int, slug: str, path: Path, a: dict) -> tuple[str, str]:
    md = path.read_text(encoding="utf-8")
    m = re.search(r"^# (.+)$", md, re.M)
    if not m:
        raise SystemExit(f"{path.name}: needs a '# Title' line")
    name = m.group(1).strip()
    title = f"Chapter {n} — {name}"
    md = md.replace(m.group(0), f"# {title} {{#ch-{slug}}}", 1)
    md = md.replace("{{STATS}}", stats_line(a))
    md = re.sub(r"^::: *(box|trap) *$", lambda mm: f'::: {{.{mm.group(1)} custom-style="{"Box Text" if mm.group(1) == "box" else "Trap Text"}"}}', md, flags=re.M)
    md = FIG_RX.sub(figs_md, md)
    if "{{NOTES}}" not in md:
        md += "\n{{NOTES}}\n"
    md = md.replace("{{NOTES}}", notes_pages(f"Chapter {n} — Personal Notes"))
    return title, md


# ── quick revision sheet ───────────────────────────────────────────────────
def frac_pct() -> list[tuple[str, str]]:
    """1/2 ... 1/20 as percentages: exact decimals when they terminate within 2 places, else mixed fractions (12 1/2 style)."""
    from fractions import Fraction
    rows = []
    for d in range(2, 21):
        p = Fraction(100, d)
        if (p * 100).denominator == 1:
            s = f"{float(p):.2f}".rstrip("0").rstrip(".")
        else:
            whole, rem = divmod(p.numerator, p.denominator)
            s = f"${whole}\\frac{{{rem}}}{{{p.denominator}}}$"
        rows.append((f"1/{d}", s))
    return rows


def quick_revision() -> str:
    sq = [(n, n * n) for n in range(1, 51)]
    cu = [(n, n ** 3) for n in range(1, 26)]
    lines = ["# Master Quick-Revision Sheet {#quick-revision}", "", "::: qr", "",
             "## Squares 1–50", "", "::: cols3", ""]
    # squares as 3 small tables in columns
    for chunk in (sq[:17], sq[17:34], sq[34:]):
        lines += ["| $n$ | $n^2$ |", "|---:|---:|"] + [f"| {a} | {b} |" for a, b in chunk] + [""]
    lines += [":::", "", "## Cubes 1–25 · Square roots · Powers of 2 and 3", "", "::: cols3", ""]
    lines += ["| $n$ | $n^3$ |", "|---:|---:|"] + [f"| {a} | {b} |" for a, b in cu[:13]] + [""]
    lines += ["| $n$ | $n^3$ |", "|---:|---:|"] + [f"| {a} | {b} |" for a, b in cu[13:]] + [""]
    roots = [("$\\sqrt2$", "1.414"), ("$\\sqrt3$", "1.732"), ("$\\sqrt5$", "2.236"), ("$\\sqrt6$", "2.449"), ("$\\sqrt7$", "2.646"), ("$\\sqrt{10}$", "3.162"),
             ("$2^{10}$", "1024"), ("$3^5$", "243"), ("$3^6$", "729"), ("$5^4$", "625"), ("$\\pi$", "3.1416 ≈ 22/7")]
    lines += ["| Value | ≈ |", "|---|---:|"] + [f"| {a} | {b} |" for a, b in roots] + ["", ":::", ""]
    lines += ["## Fraction → Percentage", "", "::: cols3", ""]
    fp = frac_pct()
    for chunk in (fp[:7], fp[7:13], fp[13:]):
        lines += ["| Fraction | % |", "|---|---:|"] + [f"| {a} | {b}% |" for a, b in chunk] + [""]
    lines += [":::", "", "Also: $\\frac{3}{8}=37.5\\%$, $\\frac{5}{8}=62.5\\%$, $\\frac{7}{8}=87.5\\%$, $\\frac{2}{3}=66\\frac{2}{3}\\%$, "
              "$\\frac{5}{6}=83\\frac{1}{3}\\%$, $\\frac{4}{7}=57\\frac{1}{7}\\%$, $\\frac{6}{11}=54\\frac{6}{11}\\%$, $\\frac{7}{9}=77\\frac{7}{9}\\%$.", ""]
    lines += ["## Trigonometric values", "",
              "| $\\theta$ | $0^\\circ$ | $30^\\circ$ | $45^\\circ$ | $60^\\circ$ | $90^\\circ$ |", "|---|---|---|---|---|---|",
              "| $\\sin\\theta$ | 0 | $\\frac{1}{2}$ | $\\frac{1}{\\sqrt2}$ | $\\frac{\\sqrt3}{2}$ | 1 |",
              "| $\\cos\\theta$ | 1 | $\\frac{\\sqrt3}{2}$ | $\\frac{1}{\\sqrt2}$ | $\\frac{1}{2}$ | 0 |",
              "| $\\tan\\theta$ | 0 | $\\frac{1}{\\sqrt3}$ | 1 | $\\sqrt3$ | not defined |",
              "| $\\cot\\theta$ | not defined | $\\sqrt3$ | 1 | $\\frac{1}{\\sqrt3}$ | 0 |",
              "| $\\sec\\theta$ | 1 | $\\frac{2}{\\sqrt3}$ | $\\sqrt2$ | 2 | not defined |",
              "| $\\text{cosec}\\,\\theta$ | not defined | 2 | $\\sqrt2$ | $\\frac{2}{\\sqrt3}$ | 1 |", "",
              "$\\sin 15^\\circ=\\cos 75^\\circ=\\frac{\\sqrt3-1}{2\\sqrt2}$, $\\tan 15^\\circ=2-\\sqrt3$, $\\tan 75^\\circ=2+\\sqrt3$, "
              "$\\sin 18^\\circ=\\frac{\\sqrt5-1}{4}$, $\\cos 36^\\circ=\\frac{\\sqrt5+1}{4}$, $\\tan 22.5^\\circ=\\sqrt2-1$.", ""]
    trip = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (9, 40, 41), (12, 35, 37), (11, 60, 61), (13, 84, 85), (28, 45, 53), (33, 56, 65), (16, 63, 65), (39, 80, 89), (48, 55, 73), (36, 77, 85), (65, 72, 97)]
    lines += ["## Pythagorean triplets (and their multiples)", "", "| Triplet | Triplet | Triplet | Triplet |", "|---|---|---|---|"]
    for i in range(0, len(trip), 4):
        lines.append("| " + " | ".join(f"{a}, {b}, {c}" for a, b, c in trip[i:i + 4]) + " |")
    lines += ["", "Generator: for any $m>n$: $(m^2-n^2,\\ 2mn,\\ m^2+n^2)$. For odd $a$: $(a,\\ \\frac{a^2-1}{2},\\ \\frac{a^2+1}{2})$.", "", ":::", ""]
    return "\n".join(lines)


def glossary() -> str:
    src = (HERE / "glossary.md").read_text(encoding="utf-8")
    items = []
    for line in src.splitlines():
        m = re.match(r"^- \*\*(.+?)\*\*\s*[—-]\s*(.+?)\s*\((Ch\. [^)]+)\)\s*$", line.strip())
        if m:
            items.append(m.groups())
    items.sort(key=lambda t: re.sub(r"[^a-z0-9 ]", "", t[0].lower()))
    out = ["# Glossary {#glossary}", "", "::: gloss", ""]
    letter = None
    for term, defn, ref in items:
        first = re.sub(r"[^A-Za-z]", "", term)[:1].upper() or "#"
        if first != letter:
            out += [f"::: letter", first, ":::", ""]
            letter = first
        out += [f"**{term}** — {defn} *({ref})*", ""]
    out += [":::", ""]
    return "\n".join(out), len(items)


# ── book assembly ──────────────────────────────────────────────────────────
def assemble(pages: dict[str, int] | None) -> tuple[str, list[tuple[str, str, str]], dict[str, str]]:
    aud = audit()
    parts, entries, names = [], [], {}
    for n, slug, path in chapter_files():
        title, md = prep_chapter(n, slug, path, aud[slug])
        entries.append((f"ch-{slug}", title, f"Part — {PART_OF[slug]}"))
        names[f"ch-{slug}"] = title
        parts.append(md)
    qr = quick_revision()
    gl, _ = glossary()
    entries += [("quick-revision", "Master Quick-Revision Sheet", "Back matter"), ("glossary", "Glossary", "Back matter")]
    names["quick-revision"] = "Master Quick-Revision Sheet"; names["glossary"] = "Glossary"
    body = cover() + toc_block(entries, pages) + "\n\n".join(parts) + "\n\n" + qr + "\n\n" + gl
    return body, entries, names


def pandoc(md: str, to: str, out: Path, extra: list[str]) -> None:
    src = TMP / f"book_{to}.md"
    src.write_text(md, encoding="utf-8")
    cmd = [PANDOC, str(src), "-f", "markdown+tex_math_dollars+pipe_tables+fenced_divs+raw_attribute+implicit_figures", "-t", to, "-o", str(out),
           "--resource-path", str(HERE), *extra]
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        raise SystemExit(f"pandoc {to} failed:\n{r.stderr}")
    if r.stderr.strip():
        print(f"pandoc {to} warnings:\n{r.stderr.strip()[:3000]}")


def edge_pdf(html_file: Path, pdf: Path) -> None:
    prof = Path(tempfile.mkdtemp(prefix="edgeprint-"))
    try:
        cmd = [str(EDGE), "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", f"--user-data-dir={prof}",
               "--no-pdf-header-footer", "--virtual-time-budget=20000", "--run-all-compositor-stages-before-draw",
               f"--print-to-pdf={pdf}", html_file.as_uri()]
        subprocess.run(cmd, capture_output=True, timeout=300)
    finally:
        shutil.rmtree(prof, ignore_errors=True)
    if not pdf.exists() or pdf.stat().st_size < 1000:
        raise SystemExit("Edge did not produce a PDF")


def toc_targets(pdf: Path, entries) -> dict[str, int]:
    """Read the contents-page links (in order) -> 1-based page number of each target."""
    doc = pymupdf.open(pdf)
    links = []
    for pno in range(1, min(6, doc.page_count)):
        for l in doc[pno].get_links():
            if l.get("kind") in (pymupdf.LINK_GOTO, pymupdf.LINK_NAMED) and l.get("page", -1) >= 0:
                links.append((pno, l["from"].y0, l["page"]))
    links.sort()
    if len(links) != len(entries):
        raise SystemExit(f"contents links: found {len(links)}, expected {len(entries)}")
    return {e[0]: l[2] + 1 for e, l in zip(entries, links)}


def build_html(md: str, out: Path) -> None:
    pandoc(md, "html5", out, ["--standalone", "--mathml", "--css", "style.css", "--default-image-extension=svg",
                              "--metadata", f"pagetitle={TITLE}", "--metadata", "lang=en"])


def build_pdf() -> Path:
    TMP.mkdir(exist_ok=True)
    shutil.copy(HERE / "style.css", TMP / "style.css")
    if (TMP / "figs").exists():
        shutil.rmtree(TMP / "figs")
    shutil.copytree(HERE / "figs", TMP / "figs")
    pages = None
    for attempt in range(4):
        md, entries, names = assemble(pages)
        h = TMP / "book.html"
        build_html(md, h)
        pdf = TMP / f"pass{attempt}.pdf"
        if pdf.exists():
            pdf.unlink()
        edge_pdf(h, pdf)
        found = toc_targets(pdf, entries)
        if found == pages:
            break
        pages = found
    else:
        raise SystemExit("contents page numbers did not settle")
    final = OUT_DIR / f"{NAME}.pdf"
    decorate(pdf, final, pages, names)
    return final


def decorate(src: Path, dst: Path, pages: dict[str, int], names: dict[str, str]) -> None:
    doc = pymupdf.open(src)
    starts = sorted((p, a) for a, p in pages.items())
    font = pymupdf.Font(fontfile=str(FONT))
    fontb = pymupdf.Font(fontfile=str(FONT_B))
    for i, page in enumerate(doc):
        if i == 0:
            continue
        page.wrap_contents()  # Edge leaves its scaling transform open; isolate it before stamping
        no = i + 1
        cur = "Contents"
        for p, a in starts:
            if p <= no:
                cur = names[a]
        w, h = page.rect.width, page.rect.height
        tw = pymupdf.TextWriter(page.rect, color=(0.36, 0.13, 0.71))
        tw.append((37, 26), "SSC CGL 2027 · Maths Master Notes", font=fontb, fontsize=7.5)
        tw.write_text(page)
        tw = pymupdf.TextWriter(page.rect, color=(0.29, 0.33, 0.39))
        x = w - 37 - font.text_length(cur, fontsize=7.5)
        tw.append((x, 26), cur, font=font, fontsize=7.5)
        s = str(no)
        tw.append(((w - font.text_length(s, fontsize=8.5)) / 2, h - 18), s, font=font, fontsize=8.5)
        tw.write_text(page)
        page.draw_line((37, 30.5), (w - 37, 30.5), color=(0.85, 0.85, 0.9), width=0.5)
    # PDF bookmarks for chapters
    doc.set_toc([[1, names[a], p] for p, a in starts])
    doc.set_metadata({"title": TITLE, "author": "CGL Prep OS", "subject": "SSC CGL Mathematics notes"})
    dst.parent.mkdir(exist_ok=True)
    doc.save(dst, garbage=3, deflate=True)


# ── DOCX ────────────────────────────────────────────────────────────────────
def build_docx() -> Path:
    TMP.mkdir(exist_ok=True)
    ref = HERE / "reference.docx"
    if not ref.exists():
        import make_reference  # noqa: F401  (creates reference.docx)
    md, _, _ = assemble(None)
    out = OUT_DIR / f"{NAME}.docx"
    out.parent.mkdir(exist_ok=True)
    pandoc(md, "docx", out, ["--reference-doc", str(ref), "--default-image-extension=png", "--metadata", f"title={TITLE}",
                             "--metadata", "title-meta=" + TITLE])
    # ask Word to refresh the contents field (page numbers) on open; drop pandoc's title paragraph
    tmp = out.with_suffix(".tmp")
    with zipfile.ZipFile(out) as zin, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            if item.filename == "word/settings.xml":
                s = data.decode("utf-8")
                if "updateFields" not in s:
                    s = s.replace("</w:settings>", '<w:updateFields w:val="true"/></w:settings>')
                data = s.encode("utf-8")
            if item.filename == "word/document.xml":
                s = data.decode("utf-8")
                s = re.sub(r'<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr>.*?</w:p>', "", s, count=1, flags=re.S)
                data = s.encode("utf-8")
            zout.writestr(item, data)
    tmp.replace(out)
    return out


if __name__ == "__main__":
    sys.path.insert(0, str(HERE))
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    if what in ("all", "pdf"):
        print("PDF  ->", build_pdf())
    if what in ("all", "docx"):
        print("DOCX ->", build_docx())
