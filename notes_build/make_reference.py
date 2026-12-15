"""Creates notes_build/reference.docx: the Word styles used by the .docx build (imported by build.py)."""
from __future__ import annotations

import subprocess
from pathlib import Path

import pypandoc
from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

HERE = Path(__file__).resolve().parent
REF = HERE / "reference.docx"
ACC, INK, MUTED = RGBColor(0x5B, 0x21, 0xB6), RGBColor(0x11, 0x18, 0x27), RGBColor(0x4B, 0x55, 0x63)

with open(REF, "wb") as f:
    f.write(subprocess.run([pypandoc.get_pandoc_path(), "--print-default-data-file", "reference.docx"], capture_output=True, check=True).stdout)

doc = Document(REF)
sec = doc.sections[0]
sec.page_width, sec.page_height = Cm(21), Cm(29.7)
sec.top_margin = sec.bottom_margin = Cm(1.6)
sec.left_margin = sec.right_margin = Cm(1.5)
sec.header_distance = sec.footer_distance = Cm(0.7)
sec.different_first_page_header_footer = True  # no header/footer on the cover

st = doc.styles


def font(style, size=None, bold=None, color=None, name="Calibri", italic=None):
    style.font.name = name
    rpr = style.element.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts"); rpr.append(rf)
    for k in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rf.set(qn(k), name)
    for k in ("w:asciiTheme", "w:hAnsiTheme", "w:cstheme", "w:eastAsiaTheme"):
        if rf.get(qn(k)) is not None:
            del rf.attrib[qn(k)]
    if size: style.font.size = Pt(size)
    if bold is not None: style.font.bold = bold
    if italic is not None: style.font.italic = italic
    if color is not None: style.font.color.rgb = color


def spacing(style, before=0, after=2, line=None):
    pf = style.paragraph_format
    pf.space_before, pf.space_after = Pt(before), Pt(after)
    if line: pf.line_spacing = line


def shade(style, fill, border_color=None, left_only=False):
    ppr = style.element.get_or_add_pPr()
    shd = OxmlElement("w:shd"); shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), fill)
    if border_color:
        bdr = OxmlElement("w:pBdr")
        for side in (["left"] if left_only else ["top", "left", "bottom", "right"]):
            e = OxmlElement(f"w:{side}"); e.set(qn("w:val"), "single"); e.set(qn("w:sz"), "18" if side == "left" else "4")
            e.set(qn("w:space"), "4"); e.set(qn("w:color"), border_color); bdr.append(e)
        ppr.append(bdr)
    ppr.append(shd)


for name in ("Normal", "Body Text", "First Paragraph", "Compact"):
    if name in [s.name for s in st]:
        font(st[name], 10, color=INK)
        spacing(st[name], 0, 3, 1.08)
font(st["Heading 1"], 18, True, INK); spacing(st["Heading 1"], 0, 4)
st["Heading 1"].paragraph_format.page_break_before = True
h1 = st["Heading 1"].element.get_or_add_pPr()
b = OxmlElement("w:pBdr"); e = OxmlElement("w:bottom"); e.set(qn("w:val"), "single"); e.set(qn("w:sz"), "12"); e.set(qn("w:space"), "2"); e.set(qn("w:color"), "5B21B6"); b.append(e); h1.append(b)
font(st["Heading 2"], 12, True, ACC); spacing(st["Heading 2"], 8, 3); shade(st["Heading 2"], "F5F3FF", "5B21B6", left_only=True)
font(st["Heading 3"], 10.5, True, INK); spacing(st["Heading 3"], 5, 2)
for s in ("Title", "Subtitle"):
    if s in [x.name for x in st]:
        font(st[s], 28, True, INK)


def para_style(name, base="Normal"):
    if name in [s.name for s in st]:
        return st[name]
    s = st.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
    s.base_style = st[base]
    return s


box = para_style("Box Text"); font(box, 10, color=INK); spacing(box, 0, 2); shade(box, "F5F3FF", "8B5CF6", left_only=True)
trap = para_style("Trap Text"); font(trap, 10, color=INK); spacing(trap, 0, 2); shade(trap, "FEF2F2", "B91C1C", left_only=True)
meta = para_style("Chapter Meta"); font(meta, 8.5, color=MUTED, italic=True); spacing(meta, 0, 6)
lbl = para_style("NotesLabel"); font(lbl, 8.5, color=RGBColor(0x9C, 0xA3, 0xAF)); spacing(lbl, 0, 4)
lbl.element.get_or_add_pPr()
for s in ("Image Caption", "Table Caption"):
    if s in [x.name for x in st]:
        font(st[s], 8.5, color=MUTED, italic=True)
toc1 = para_style("TOC 1"); font(toc1, 10.5, color=INK); spacing(toc1, 0, 1)
toch = para_style("TOC Heading", "Heading 1") if "TOC Heading" not in [x.name for x in st] else st["TOC Heading"]
font(toch, 18, True, INK)

# tables: pandoc uses the "Table" style -> light grid
tbl = st["Table"]
tblPr = tbl.element.find(qn("w:tblPr"))
if tblPr is None:
    tblPr = OxmlElement("w:tblPr"); tbl.element.append(tblPr)
borders = OxmlElement("w:tblBorders")
for side in ("top", "left", "bottom", "right", "insideH", "insideV"):
    e = OxmlElement(f"w:{side}"); e.set(qn("w:val"), "single"); e.set(qn("w:sz"), "4"); e.set(qn("w:color"), "D1D5DB"); borders.append(e)
tblPr.append(borders)
mar = OxmlElement("w:tblCellMar")
for side, v in (("left", "70"), ("right", "70"), ("top", "15"), ("bottom", "15")):
    e = OxmlElement(f"w:{side}"); e.set(qn("w:w"), v); e.set(qn("w:type"), "dxa"); mar.append(e)
tblPr.append(mar)


def field(par, instr):
    for kind, text in (("begin", None), (None, instr), ("separate", None), (None, "1"), ("end", None)):
        r = OxmlElement("w:r")
        if kind:
            fc = OxmlElement("w:fldChar"); fc.set(qn("w:fldCharType"), kind); r.append(fc)
        elif text == instr:
            it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve"); it.text = f" {instr} "; r.append(it)
        else:
            t = OxmlElement("w:t"); t.text = text; r.append(t)
        par._p.append(r)


# running header: book title | current chapter (STYLEREF Heading 1); footer: page number
hp = sec.header.paragraphs[0]
hp.text = ""
r = hp.add_run("SSC CGL 2027 · Maths Master Notes"); r.font.size = Pt(7.5); r.font.bold = True; r.font.color.rgb = ACC
hp.add_run("\t\t").font.size = Pt(7.5)
field(hp, 'STYLEREF "Heading 1"')
for run in hp.runs:
    run.font.size = Pt(7.5)
tabs = hp.paragraph_format.tab_stops
tabs.add_tab_stop(Cm(9)); tabs.add_tab_stop(Cm(18), alignment=2)  # 2 = right
fp = sec.footer.paragraphs[0]
fp.text = ""; fp.alignment = 1
field(fp, "PAGE")
for run in fp.runs:
    run.font.size = Pt(8.5)
doc.save(REF)
print("reference.docx written")
