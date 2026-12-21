"""Word styles for the book (navy, crimson, quiet blue) and small XML fixes after pandoc."""
import re, subprocess
import pypandoc
from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
NAVY, INK, MUT, RED, BLUE = (RGBColor.from_string(x) for x in ('1E2A4A', '1F2430', '4B5563', 'A11D33', '34568B'))


def make(ref, title):
    ref.write_bytes(subprocess.run([pypandoc.get_pandoc_path(), '--print-default-data-file', 'reference.docx'], capture_output=True, check=True).stdout)
    doc = Document(ref); s = doc.sections[0]; st = doc.styles; names = {x.name for x in st}
    s.page_width, s.page_height = Cm(21), Cm(29.7); s.top_margin = Cm(2); s.bottom_margin = Cm(1.8); s.left_margin = s.right_margin = Cm(1.9)
    s.header_distance = s.footer_distance = Cm(.9); s.different_first_page_header_footer = True

    def font(x, size=None, bold=None, color=None, italic=None, name='Calibri'):
        x.font.name = name; rp = x.element.get_or_add_rPr(); rf = rp.find(qn('w:rFonts'))
        for k in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'): rf.set(qn(k), name)
        for k in ('w:asciiTheme', 'w:hAnsiTheme', 'w:cstheme', 'w:eastAsiaTheme'): rf.attrib.pop(qn(k), None)
        if size: x.font.size = Pt(size)
        if bold is not None: x.font.bold = bold
        if italic is not None: x.font.italic = italic
        if color is not None: x.font.color.rgb = color

    def para(x, before=0, after=4, line=None, keep=False):
        p = x.paragraph_format; p.space_before, p.space_after = Pt(before), Pt(after)
        if line: p.line_spacing = line
        if keep: p.keep_with_next = True

    def panel(x, fill=None, bar=None):
        pp = x.element.get_or_add_pPr()
        if bar:
            b = OxmlElement('w:pBdr'); e = OxmlElement('w:left')
            for k, v in (('val', 'single'), ('sz', '18'), ('space', '6'), ('color', bar)): e.set(qn('w:' + k), v)
            b.append(e); pp.append(b)
        if fill:
            h = OxmlElement('w:shd'); h.set(qn('w:val'), 'clear'); h.set(qn('w:color'), 'auto'); h.set(qn('w:fill'), fill); pp.append(h)
        x.paragraph_format.left_indent = Cm(.3); x.paragraph_format.right_indent = Cm(.2)

    def new(n, base='Normal', kind=WD_STYLE_TYPE.PARAGRAPH):
        if n in names: return st[n]
        x = st.add_style(n, kind); names.add(n)
        if kind == WD_STYLE_TYPE.PARAGRAPH: x.base_style = st[base]
        return x
    for n in ('Normal', 'Body Text', 'First Paragraph'): font(st[n], 10.5, color=INK); para(st[n], 0, 5, 1.15)
    font(st['Compact'], 10, color=INK); para(st['Compact'], 0, 1.5, 1.08)
    font(st['Heading 1'], 21, True, NAVY); para(st['Heading 1'], 0, 8, keep=True); st['Heading 1'].paragraph_format.page_break_before = True
    font(st['Heading 2'], 14.5, True, NAVY); para(st['Heading 2'], 14, 5, keep=True)
    font(st['Heading 3'], 12, True, NAVY); para(st['Heading 3'], 13, 3, keep=True)
    font(st['Heading 4'], 10.5, True, BLUE, italic=False); para(st['Heading 4'], 7, 2, keep=True)
    for n, size, fill, bar, kw in (('Formula Text', 10.5, 'F3F5F9', '1E2A4A', {}), ('Trap Text', 10.5, None, 'A11D33', {}), ('Shortcut Text', 10.5, None, '34568B', {}), ('Recall Text', 10.5, 'F7F6F2', '8A8471', {}),
                                   ('Pattern Stats', 9.5, None, None, {'color': MUT}), ('PYQ Ref', 9, 'F3F5F9', None, {'color': BLUE, 'bold': True}), ('PYQ Text', 10.5, 'F3F5F9', None, {}), ('PYQ Options', 10, 'F3F5F9', None, {'color': MUT}), ('Answer Line', 10.5, None, None, {'color': NAVY})):
        x = new(n); font(x, size, color=kw.get('color', INK), bold=kw.get('bold')); para(x, 0, 3, 1.12); panel(x, fill, bar)
        if n in ('PYQ Ref', 'PYQ Text', 'Pattern Stats'): x.paragraph_format.keep_with_next = True
    for n in ('Pattern Stats', 'Answer Line'): st[n].paragraph_format.left_indent = Cm(0)
    para(st['PYQ Ref'], 6, 0); para(st['PYQ Text'], 0, 0, 1.12); para(st['PYQ Options'], 0, 6); para(st['Answer Line'], 0, 8)
    for n, col in (('Level VH', RED), ('Level HI', NAVY), ('Level MO', BLUE), ('Level LO', MUT)):
        x = new(n, kind=WD_STYLE_TYPE.CHARACTER); x.font.bold = True; x.font.color.rgb = col; x.font.size = Pt(9)
    for n in ('Image Caption', 'Table Caption'): font(st[n], 9, color=MUT, italic=True)
    font(new('TOC 1'), 11, color=INK); para(st['TOC 1'], 0, 3); font(new('TOC Heading', 'Heading 1'), 21, True, NAVY)
    x = new('IndexLetter'); font(x, 11, True, RED); para(x, 6, 1, keep=True)
    x = new('IndexLine'); font(x, 9.5, color=INK); para(x, 0, 1); x.paragraph_format.tab_stops.add_tab_stop(Cm(17.2), alignment=2, leader=1)
    tb = st['Table'].element; tp = tb.find(qn('w:tblPr'))
    if tp is None: tp = OxmlElement('w:tblPr'); tb.append(tp)
    b = OxmlElement('w:tblBorders')
    for side, c, z in (('top', '1E2A4A', '8'), ('bottom', '1E2A4A', '8'), ('insideH', 'D5DAE3', '4')):
        e = OxmlElement('w:' + side); e.set(qn('w:val'), 'single'); e.set(qn('w:sz'), z); e.set(qn('w:color'), c); b.append(e)
    tp.append(b); m = OxmlElement('w:tblCellMar')
    for side, v in (('top', '30'), ('left', '70'), ('bottom', '30'), ('right', '70')):
        e = OxmlElement('w:' + side); e.set(qn('w:w'), v); e.set(qn('w:type'), 'dxa'); m.append(e)
    tp.append(m)

    def field(p, instr):
        for k, t in (('begin', None), (None, instr), ('separate', None), (None, '1'), ('end', None)):
            r = OxmlElement('w:r')
            if k: c = OxmlElement('w:fldChar'); c.set(qn('w:fldCharType'), k)
            elif t == instr: c = OxmlElement('w:instrText'); c.set(qn('xml:space'), 'preserve'); c.text = f' {instr} '
            else: c = OxmlElement('w:t'); c.text = t
            r.append(c); p._p.append(r)
    hp = s.header.paragraphs[0]; hp.text = ''; hp.add_run(title).font.bold = True; hp.add_run('\t'); field(hp, 'STYLEREF "Heading 1"')
    hp.paragraph_format.tab_stops.add_tab_stop(Cm(17.2), alignment=2)
    fp = s.footer.paragraphs[0]; fp.text = ''; fp.alignment = 1; field(fp, 'PAGE')
    for p, z in ((hp, 8), (fp, 9)):
        for r in p.runs: r.font.size = Pt(z); r.font.color.rgb = MUT
    doc.save(ref); return ref


def polish(s):
    """Full-width tables, header rows that repeat, rows that do not split, small type in 12-column year tables."""
    def tbl(m):
        t = m.group(0)
        t = re.sub(r'<w:tblW [^>]*/>', '<w:tblW w:type="pct" w:w="5000"/>', t, count=1)
        first = re.search(r'<w:tr\b.*?</w:tr>', t, re.S).group(0); f2 = first.replace('<w:pStyle w:val="Compact" />', '<w:keepNext/>') if False else first
        f2 = re.sub(r'(<w:r>)(<w:rPr>)?', lambda k: '<w:r><w:rPr><w:b/>' + ('' if k.group(2) else '</w:rPr>'), f2)
        f2 = re.sub(r'<w:tcPr\s*/>|<w:tcPr>', lambda k: '<w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="E9EDF5"/>' + ('</w:tcPr>' if '/' in k.group(0) else ''), f2)
        t = t.replace(first, f2, 1)
        t = re.sub(r'<w:tr>(?!<w:trPr>)', '<w:tr><w:trPr><w:cantSplit/></w:trPr>', t)
        if first.count('<w:tc>') >= 12:
            t = re.sub(r'<w:r>(?!<w:rPr>)', '<w:r><w:rPr><w:sz w:val="16"/></w:rPr>', t); t = t.replace('<w:rPr><w:b/>', '<w:rPr><w:b/><w:sz w:val="16"/>')
        return t
    return re.sub(r'<w:tbl>.*?</w:tbl>', tbl, s, flags=re.S)


W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
ORDER = {
 'rPr': 'rStyle rFonts b bCs i iCs caps smallCaps strike dstrike outline shadow emboss imprint noProof snapToGrid vanish webHidden color spacing w kern position sz szCs highlight u effect bdr shd fitText vertAlign rtl cs em lang eastAsianLayout specVanish oMath'.split(),
 'pPr': 'pStyle keepNext keepLines pageBreakBefore framePr widowControl numPr suppressLineNumbers pBdr shd tabs suppressAutoHyphens kinsoku wordWrap overflowPunct topLinePunct autoSpaceDE autoSpaceDN bidi adjustRightInd snapToGrid spacing ind contextualSpacing mirrorIndents suppressOverlap jc textDirection textAlignment textboxTightWrap outlineLvl divId cnfStyle rPr sectPr pPrChange'.split(),
 'tcPr': 'cnfStyle tcW gridSpan hMerge vMerge tcBorders shd noWrap tcMar textDirection tcFitText vAlign hideMark'.split(),
 'tblPr': 'tblStyle tblpPr tblOverlap bidiVisual tblStyleRowBandSize tblStyleColBandSize tblW jc tblCellSpacing tblInd tblBorders shd tblLayout tblCellMar tblLook tblCaption tblDescription'.split()}


def strict(s):
    """Word rejects or repairs files whose property elements are doubled or out of schema order, so put them right."""
    from lxml import etree
    root = etree.fromstring(s.encode('utf-8')); q = lambda t: f'{{{W}}}{t}'
    for tag, order in ORDER.items():
        for e in root.iter(q(tag)):
            seen, kids = set(), list(e)
            for k in kids:
                if k.tag in seen: e.remove(k)
                seen.add(k.tag)
            e[:] = sorted(e, key=lambda k: order.index(etree.QName(k).localname) if etree.QName(k).localname in order else 99)
    ok = lambda n: re.sub(r'[^A-Za-z0-9_]', '_', n)[:40]
    ids = 0
    ends = {}
    for e in root.iter(q('bookmarkStart'), q('bookmarkEnd')):
        if e.tag == q('bookmarkStart'): ids += 1; ends.setdefault(e.get(q('id')), []).append(str(ids)); e.set(q('id'), str(ids)); e.set(q('name'), ok(e.get(q('name'))))
        else:
            v = ends.get(e.get(q('id')))
            if v: e.set(q('id'), v.pop())
    for e in root.iter(q('hyperlink')):
        if e.get(q('anchor')): e.set(q('anchor'), ok(e.get(q('anchor'))))
    for e in root.iter(q('instrText')):
        if e.text and 'PAGEREF' in e.text: e.text = re.sub(r'(PAGEREF )(\S+)', lambda m: m.group(1) + ok(m.group(2)), e.text)
    return etree.tostring(root, xml_declaration=True, encoding='UTF-8', standalone=True)


def settings(d):
    """updateFields must sit in its schema place: after defaultTabStop-type items is tolerated, before is not."""
    from lxml import etree
    root = etree.fromstring(d); q = lambda t: f'{{{W}}}{t}'; u = root.find(q('updateFields'))
    if u is not None:
        root.remove(u); after = ['footnotePr', 'endnotePr', 'compat', 'docVars', 'rsids', 'attachedSchema', 'themeFontLang', 'clrSchemeMapping', 'shapeDefaults', 'decimalSymbol', 'listSeparator', 'hdrShapeDefaults']
        i = next((k for k, e in enumerate(root) if etree.QName(e).localname in after or 'math' in str(etree.QName(e).namespace)), len(root)); root.insert(i, u)
    return etree.tostring(root, xml_declaration=True, encoding='UTF-8', standalone=True)
