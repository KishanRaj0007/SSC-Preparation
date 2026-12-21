"""Builds exports/SSC_CGL_Mathematics_Master_Theory.pdf and .docx from notes_build/book/chapters/*.md.

  build.py check [slug ...]   validate chapters only (answers vs key, numbers vs bank, coverage)
  build.py pdf|docx|all [slug ...]
Chapter files use Markdown + LaTeX and these extras:
  {{HEAD}} {{CONCEPTS}} {{PRIORITY}}   generated analysis blocks
  ### [[slug]]                         pattern heading with its bank statistics
  ::: pyq CODE = ANSWER / question / -- / solution / :::   a real PYQ, checked against the key
  ::: f | trap | fast | recall         formula, trap, shortcut and recall panels
  {{FIG name "caption"}}   %chk expr   (expr must be true; not printed)   {{REF slug}}  pattern cross-reference
"""
from __future__ import annotations
import html, math, os, shutil, subprocess, sys, tempfile, zipfile
from fractions import Fraction
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from bank import *  # noqa
from index import CH, FOUNDATION, MERGE, NAMES, NUM, PARTS, PCH, PNUM
from concepts import CONCEPTS
from classify import clean
from stats import YRS, TOT, summary, level
import pypandoc, pymupdf

B = Path(__file__).resolve().parent; CHD = B / 'chapters'; TMP = B.parent / '_out' / 'bookbuild'; OUT = ROOT / 'exports'
NAME = 'SSC_CGL_Mathematics_Master_Theory'; TITLE = 'SSC CGL Mathematics Master Theory'
PANDOC = pypandoc.get_pandoc_path(); EDGE = Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
TAG = {k: MERGE.get(v[0], v[0]) for k, v in json.load(open(H / '_out/book_tags.json')).items()}
BYP = C.defaultdict(list); BYC = C.defaultdict(list)
for r in Q:
    BYP[TAG[r['code']]].append(r); BYC[PCH[TAG[r['code']]]].append(r)
PS = {p: summary(BYP[p]) for p in PNUM}
CS = {c: summary(BYC[c]) for c, *_ in CH}
T1P = {y: TOT[(y, 1)] / 25 for y in YRS}
LV = {'Very High': 'vh', 'High': 'hi', 'Moderate': 'mo', 'Low': 'lo'}
ERR: list[str] = []; WARN: list[str] = []; USED: dict[str, list[str]] = C.defaultdict(list); PICKEY: list = []


def chlevel(n): s = n / len(Q); return 'Very High' if s >= .05 else 'High' if s >= .03 else 'Moderate' if s >= .01 else 'Low'
def badge(l): return f'[{l.upper()}]{{.lv .{LV[l]} custom-style="Level {LV[l].upper()}"}}'
def div(cls, style, body): return f'\n::: {{.{cls} custom-style="{style}"}}\n{body}\n:::\n'
def yspan(s):
    ys = [y for y, n in zip(YRS, s['y']) if n]
    return f'{ys[0]}–{ys[-1]}' if len(ys) > 1 else str(ys[0]) if ys else 'none'


def ytable(s, label='PYQs'):
    return ('\n::: yrs\n\n| Year | ' + ' | '.join(map(str, YRS)) + ' |\n|:--|' + '--:|' * len(YRS) + f'\n| {label} | ' + ' | '.join(str(n) if n else '–' for n in s['y']) + ' |\n\n:::\n')


def pattern_head(slug):
    s = PS[slug]; f = ' · foundation for other topics' if slug in FOUNDATION else ''
    tr = {'Too few to judge': 'too few questions to judge a trend'}.get(s['trend'], 'trend ' + s['trend'].lower())
    line = f"{badge(s['level'])} **{s['n']} PYQ{'s' if s['n'] != 1 else ''}** · Tier-I {s['t1']}, Tier-II {s['t2']} · {yspan(s)} · {tr}{f}"
    return f"### {PNUM[slug]} {NAMES[slug]} {{#p-{slug}}}\n" + div('pstat', 'Pattern Stats', line) + ytable(s)


def head(slug):
    s = CS[slug]; rank = sorted(CS, key=lambda c: -CS[c]['n']).index(slug) + 1
    ps = [p for c, _t, _p, pp in CH if c == slug for p in pp]
    out = [div('pstat', 'Pattern Stats', f"{badge(chlevel(s['n']))} **{s['n']:,} PYQs** · {100 * s['n'] / len(Q):.1f}% of the bank · rank {rank} of {len(CH)} chapters · Tier-I {s['t1']:,}, Tier-II {s['t2']}")]
    out.append(ytable(s))
    per = [f"{sum(r['yr'] == y and r['tier'] == 1 for r in BYC[slug]) / T1P[y]:.1f}" if T1P[y] else '–' for y in YRS]
    out.append('\n::: yrs\n\n| Per Tier-I paper | ' + ' | '.join(map(str, YRS)) + ' |\n|:--|' + '--:|' * len(YRS) + '\n| Average questions | ' + ' | '.join(per) + ' |\n\n:::\n')
    out.append('\n| No. | Pattern | PYQs | Importance | Trend |\n|:--|:-----------------------|--:|:-----|:------|\n' + '\n'.join(
        f"| {PNUM[p]} | [{NAMES[p]}](#p-{p}) | {PS[p]['n']} | {PS[p]['level']} | {PS[p]['trend'] if PS[p]['trend'] != 'Too few to judge' else '–'} |" for p in ps) + '\n')
    return '\n'.join(out)


def priority(slug):
    ps = [p for c, _t, _p, pp in CH if c == slug for p in pp]
    rows = []
    for l, w in (('Very High', 'Revise first'), ('High', 'Revise next'), ('Moderate', 'Then'), ('Low', 'Last, but do not skip')):
        g = sorted([p for p in ps if PS[p]['level'] == l], key=lambda p: -PS[p]['n'])
        if g: rows.append(f"| {w} | {l} | " + '; '.join(f"{PNUM[p]} {NAMES[p]} ({PS[p]['n']})" for p in g) + ' |')
    return '\n| Order | Importance | Patterns (PYQs in your bank) |\n|:----|:----|:---------------------------|\n' + '\n'.join(rows) + '\n'


_T = [(r, clean(r['text'])) for r in Q if istext(r)]
def concept_rows(slug):
    rows = []
    for home, name, rx, chs in CONCEPTS:
        if home != slug: continue
        c = re.compile(rx); cs = set(chs.split()) if chs else None
        hit = [r for r, t in _T if (cs is None or r['ch'] in cs) and c.search(t)]
        y = C.Counter(r['yr'] for r in hit); other = C.Counter(PCH[TAG[r['code']]] for r in hit if PCH[TAG[r['code']]] != slug).most_common(2)
        ot = ', '.join(f"{dict((a, b) for a, b, *_ in CH)[o]} ({n})" for o, n in other) or '–'
        rows.append((name, len(hit), ', '.join(str(k) for k in sorted(y)) if len(y) < 4 else f'{min(y)}–{max(y)} ({len(y)} years)', ot))
    return rows


def concepts(slug):
    rows = concept_rows(slug)
    return '\n| Concept | Questions | Years seen | Also met in |\n|:--------------|--:|:-------|:------------|\n' + '\n'.join(f'| {a} | {b} | {c} | {d} |' for a, b, c, d in rows) + '\n'


# ── PYQ blocks ─────────────────────────────────────────────────────────────
SUPM = dict(zip('⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ', '0123456789-n'))
def u2tex(t):
    t = html.unescape(t).strip()
    t = t.replace('^circ', '°')
    if re.search(r'!\[|<|frac|over|sqrt|\\|\*\*', t) or len(t) > 90: return None
    t = t.replace('∶', ':').replace('−', '-')
    t = re.sub(r'√\((\d+)\)|√(\d+)', lambda m: '√' + (m.group(1) or m.group(2)), t)
    t = re.sub('([⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ]+)', lambda m: '^{' + ''.join(SUPM[c] for c in m.group(1)) + '}', t)
    has = re.search(r'\([^()]+\)/\([^()]+\)|\^\{|√', t)
    if not has: return t.replace('$', r'\$').replace('*', r'\*').replace('_', r'\_')
    m = re.sub(r'\(([^()]+)\)/\(([^()]+)\)', r'\\frac{\1}{\2}', t); m = re.sub(r'√(\d+)', r'\\sqrt{\1}', m)
    if '√' in m or re.search(r'[^\x00-\x7F°π∶θαβ×÷≤≥₹]', m): return None
    m = re.sub(r'([A-Za-zé.,₹]{2,}\.?|₹)', lambda k: k.group(1) if k.string[max(0, k.start() - 1)] == '\\' or k.group(1) in ('sqrt', 'frac') else r'\text{ ' + k.group(1) + ' }', m)
    return '$' + m.replace('%', r'\%').replace('°', r'^{\circ}').replace('π', r'\pi ').replace('×', r'\times ').replace('₹', '₹') + '$'


def nums(t):
    t = html.unescape(re.sub(r'<[^>]+>|!\[[^\]]*\]\([^)]*\)', ' ', t))
    t = re.sub(r'\\[cdt]?frac\s*(\d)\s*(\d)', r' \1 \2 ', t); t = re.sub(r'\\[cdt]?frac\s*(\d)', r' \1 ', t); t = re.sub(r'\\sqrt\s*(\d)(?=\d)', r' \1 ', t); t = re.sub(r'\^(\d)', r' \1 ', t)
    t = re.sub('([⁰¹²³⁴⁵⁶⁷⁸⁹]+)', lambda m: ' ' + ''.join(SUPM[c] for c in m.group(1)) + ' ', t)
    t = re.sub(r'(?<=\d),(?=\d)', '', re.sub(r'\{,\}|\\,|\\ ', '', t)).replace('₁', ' 1 ').replace('₂', ' 2 ').replace('₃', ' 3 ')
    return [re.sub(r'\.?0+$', '', x) if '.' in x else x for x in re.findall(r'\d+(?:\.\d+)?', t)]


def pyq(code, ans, question, sol, slug):
    code = code if code.startswith('CGL') else 'CGL' + code; r = BY.get(code)
    if not r: ERR.append(f'{slug}: no question {code}'); return ''
    if r['ts'] == 'UNRESOLVED': ERR.append(f'{slug}: {code} unresolved')
    USED[TAG.get(code, '?')].append(code)
    if istext(r):
        a, b = C.Counter(nums(r['text'])), C.Counter(nums(question)); miss = {k for k in (a - b) if a[k] > 0 and b[k] == 0}; extra = {k for k in (b - a) if a[k] == 0}
        if miss or extra: WARN.append(f'{slug} {code}: numbers in bank not printed {sorted(miss)}; printed but not in bank {sorted(extra)}')
    opts = [(o['key'], o['text']) for o in r['opts']]; key = next((t for k, t in opts if str(k) == str(r['key'])), '')
    if key and '![' not in key:
        ka, kb = nums(key), nums(ans)
        if ka != kb and C.Counter(ka) != C.Counter(kb): ERR.append(f'{slug} {code}: my answer {ans!r} vs key {key!r}')
        if not ka and not kb and re.sub(r'\W', '', key.lower())[:12] != re.sub(r'\W', '', re.sub(r'\\[a-z]+', '', ans.lower()))[:12]: WARN.append(f'{slug} {code}: compare answer {ans!r} with key {key!r}')
    elif key: PICKEY.append((slug, code, r['key'], ans))
    d = r['dt'][:10]; import datetime as dt
    day = dt.date.fromisoformat(d).strftime('%d %b %Y').lstrip('0')
    ex = re.sub(r'\s*Tier', ' Tier', r['exam'] or f"SSC CGL Tier-{'I' * r['tier']}")
    ref = f"{ex} · held {day}" + (f", {r['shift']}" if r['shift'] else '')
    ot = [u2tex(t) for _k, t in opts]; L = 'abcd'
    out = '\n:::: ex\n::: pyq\n' + div('ref', 'PYQ Ref', ref) + div('q', 'PYQ Text', question.strip())
    if all(ot) and len(ot) == 4 and all(re.sub(r'\W', '', t) for _k, t in opts): out += div('opts', 'PYQ Options', ' '.join(f'\\({L[i]}\\) {o}\u2003' for i, o in enumerate(ot)).strip())
    return out + '\n:::\n\n::: sol\n**Solution.** ' + sol.strip() + '\n' + div('ans', 'Answer Line', f'**Answer: {ans.strip()}**') + '\n:::\n::::\n'


FIG = re.compile(r'\{\{FIG\s+([\w,]+)(?:\s+"([^"]*)")?\}\}')
WIDE = {'solids_all': 94, 'four_centres': 92, 'lines_three_cases': 74, 'price_ladder': 66, 'sector_segment': 62, 'boats': 52, 'square_identity': 34, 'quadrants': 34, 'chord_distance': 36, 'pyramid': 40}
def figs(m):
    names = m.group(1).split(','); cap = m.group(2) or ''
    for n in names:
        if not (B / 'figs' / f'{n}.svg').exists(): ERR.append(f'missing figure {n}')
    if len(names) == 1: return f'\n![{cap}](figs/{names[0]}){{.f1 width={WIDE.get(names[0], 46)}%}}\n'
    return '\n::: figrow\n' + '\n\n'.join(f'![](figs/{n}){{width={int(92 / len(names))}%}}' for n in names) + '\n:::\n' + (f'\n::: {{.cap custom-style="Image Caption"}}\n{cap}\n:::\n' if cap else '')


ENV = {k: getattr(math, k) for k in ('sqrt', 'pi', 'sin', 'cos', 'tan', 'radians', 'gcd', 'lcm', 'factorial', 'comb', 'log')} | {'F': Fraction, 'near': lambda a, b, t=1e-2: abs(a - b) <= t, 'sum': sum, 'range': range, 'abs': abs, 'round': round, 'all': all, 'any': any, 'len': len, 'str': str, 'set': set, 'sorted': sorted, 'int': int, 'max': max, 'min': min, 'float': float}
BOX = {'f': ('formula', 'Formula Text'), 'trap': ('trap', 'Trap Text'), 'fast': ('fast', 'Shortcut Text'), 'recall': ('recall', 'Recall Text'), 'key': ('formula', 'Formula Text')}
NCHK = [0]


TITLE_OF = {s: t for s, t, *_ in CH}


def prep(slug, path):
    md = path.read_text(encoding='utf-8'); cur = [slug]
    def chk(m):
        NCHK[0] += 1
        try: ok = eval(m.group(1), {'__builtins__': {}}, dict(ENV)) if ' for ' not in m.group(1) else eval(m.group(1), dict(ENV))
        except Exception as e: ok = False; ERR.append(f'{slug}: check error {m.group(1)}: {e}'); return ''
        if not ok: ERR.append(f'{slug}: FALSE check {m.group(1)}')
        return ''
    md = re.sub(r'^%chk (.+)$\n?', chk, md, flags=re.M)
    out = []; lines = md.split('\n'); i = 0
    while i < len(lines):
        l = lines[i]; m = re.match(r'^### \[\[([\w-]+)\]\]\s*$', l)
        if m:
            if m.group(1) not in PNUM: ERR.append(f'{slug}: unknown pattern {m.group(1)}'); i += 1; continue
            cur[0] = m.group(1); TAUGHT.append(m.group(1)); out.append(pattern_head(m.group(1))); i += 1; continue
        m = re.match(r'^::: pyq (\S+) = (.+)$', l)
        if m:
            j = i + 1; body = []
            while lines[j].strip() != ':::': body.append(lines[j]); j += 1
            k = body.index('--') if '--' in body else ERR.append(f'{slug}: {m.group(1)} has no --') or 0
            out.append(pyq(m.group(1), m.group(2), '\n'.join(body[:k]), '\n'.join(body[k + 1:]), cur[0])); i = j + 1; continue
        m = re.match(r'^::: (f|trap|fast|recall|key)\s*$', l)
        if m: c, s = BOX[m.group(1)]; out.append(f'\n::: {{.{c} custom-style="{s}"}}'); i += 1; continue
        out.append(l); i += 1
    md = '\n'.join(out)
    t = next((t for s, t, *_ in CH if s == slug), None)
    if t: md = re.sub(r'^# .+$', f'# Chapter {NUM[slug]}: {t} {{#ch-{slug}}}', md, count=1, flags=re.M)
    md = md.replace('{{HEAD}}', head(slug) if t else '').replace('{{PRIORITY}}', priority(slug) if t else '').replace('{{CONCEPTS}}', concepts(slug) if t else '')
    md = re.sub(r'\{\{REF ([\w-]+)\}\}', lambda m: f'[{PNUM[m.group(1)]} {NAMES[m.group(1)]}](#p-{m.group(1)})' if m.group(1) in PNUM else f'[{TITLE_OF[m.group(1)] + " (" + str(NUM[m.group(1)]) + ")" if slug in ("links", "revision") else "Chapter " + str(NUM[m.group(1)])}](#ch-{m.group(1)})' if m.group(1) in NUM else ERR.append(f'{slug}: bad REF {m.group(1)}') or '', md)
    return FIG.sub(figs, md)


TAUGHT: list[str] = []


def raw(f, b): return f'\n```{{={f}}}\n{b}\n```\n'
def px(text, size, bold=False, color='1E2A4A', before=0, after=120):
    return (f'<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="{before}" w:after="{after}"/></w:pPr><w:r><w:rPr>{"<w:b/>" if bold else ""}<w:color w:val="{color}"/><w:sz w:val="{size}"/></w:rPr><w:t xml:space="preserve">{html.escape(text, quote=False)}</w:t></w:r></w:p>')


def cover():
    sub = f'Theory, formulas, shortcuts and problem patterns built from the {len(Q):,} Mathematics questions in your 2016–2026 bank'
    parts = ' · '.join(p for p, _ in PARTS)
    h = f'<section class="cover"><div class="k">SSC CGL · Tier-I and Tier-II</div><h1 class="t">Mathematics<br>Master Theory</h1><div class="s">{sub}</div><div class="band">{parts}</div></section>'
    x = px('SSC CGL · TIER-I AND TIER-II', 24, True, 'A11D33', 3800) + px('Mathematics Master Theory', 68, True, '1E2A4A', 200, 240) + px(sub, 24, False, '4B5563', 0, 500) + px(parts, 20, False, '4B5563') + '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'
    return raw('html', h) + raw('openxml', x)


def fld(instr, shown='…'):
    return f'<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> {instr} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>{shown}</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>'


def wtoc(entries):
    # a real TOC field whose stored result is already complete, so the contents show even before fields are updated
    g = lambda t: f'<w:r><w:fldChar w:fldCharType="{t}"/></w:r>'; ps = []
    for i, (a, t, _p, _l) in enumerate(entries):
        pre = g('begin') + '<w:r><w:instrText xml:space="preserve"> TOC \\o "1-1" \\h \\z \\u </w:instrText></w:r>' + g('separate') if not i else ''
        ps.append(('' if not i else '<w:p>') + '<w:pPr><w:pStyle w:val="TOC1"/><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9750"/></w:tabs></w:pPr>' + pre + f'<w:hyperlink w:anchor="{a}"><w:r><w:t xml:space="preserve">{html.escape(t, quote=False)}</w:t></w:r><w:r><w:tab/></w:r>' + fld(f'PAGEREF {a} \\h', '') + '</w:hyperlink>' + (g('end') if i == len(entries) - 1 else '') + '</w:p>')
    return ''.join(ps)


def toc(entries, pages):
    rows, last = [], None
    for a, t, part, lvl in entries:
        if part != last: rows.append(f'<div class="part">{html.escape(part)}</div>'); last = part
        rows.append(f'<a class="l{lvl}" href="#{a}"><span class="t">{html.escape(t)}</span><span class="dots"></span><span class="pg">{(pages or {}).get(a, "000")}</span></a>')
    x = '<w:p><w:pPr><w:pStyle w:val="TOCHeading"/></w:pPr><w:r><w:t>Contents</w:t></w:r></w:p><w:p>' + wtoc(entries)
    return raw('html', '<section class="toc"><h1 class="toc-title">Contents</h1>' + ''.join(rows) + '</section>') + raw('openxml', x)


def index_block(pages):
    items = [(NAMES[p], f'p-{p}', PNUM[p]) for p in PNUM]
    ex = B / 'index_terms.txt'
    if ex.exists():
        for l in ex.read_text(encoding='utf-8').splitlines():
            if '|' in l:
                t, p = [x.strip() for x in l.split('|')]
                if p in PNUM: items.append((t, f'p-{p}', PNUM[p]))
                elif p in NUM: items.append((t, f'ch-{p}', f'Ch. {NUM[p]}'))
                else: ERR.append(f'index term {t}: unknown {p}')
    items = sorted(set(items), key=lambda x: re.sub(r'[^a-z0-9 ]', '', x[0].lower()))
    h, x, let = [], [], None
    for t, a, n in items:
        f = (re.sub(r'[^A-Za-z]', '', t)[:1] or '#').upper()
        if f != let:
            let = f; h.append(f'<div class="letter">{f}</div>'); x.append(f'<w:p><w:pPr><w:pStyle w:val="IndexLetter"/></w:pPr><w:r><w:t>{f}</w:t></w:r></w:p>')
        h.append(f'<a href="#{a}"><span>{html.escape(t)} <i>{n}</i></span><b>{(pages or {}).get(a, "000")}</b></a>')
        x.append(f'<w:p><w:pPr><w:pStyle w:val="IndexLine"/></w:pPr><w:hyperlink w:anchor="{a}"><w:r><w:t xml:space="preserve">{html.escape(t, quote=False)} ({n})</w:t></w:r></w:hyperlink><w:r><w:tab/></w:r>' + fld(f'PAGEREF {a} \\h', '') + '</w:p>')
    return '\n# Index {#index}\n\nPattern numbers are in brackets; the last figure is the page.\n' + raw('html', '<div class="idx">' + ''.join(h) + '</div>') + raw('openxml', ''.join(x))


FRONT = [('00_overview', 'overview'), ('01_prereq', 'prereq')]
BACK = [('90_links', 'links'), ('91_formulas', 'formulas'), ('92_revision', 'revision'), ('93_glossary', 'glossary')]


def overview_tables(md):
    tn = {s: t for s, t, *_ in CH}; order = sorted(CS, key=lambda c: -CS[c]['n'])
    a = '\n| Rank | Chapter | PYQs | Share | Tier-I | Tier-II | Importance | Trend |\n|--:|:-------------------|--:|--:|--:|--:|:------|:-----|\n' + '\n'.join(f"| {i + 1} | [{NUM[c]}. {tn[c]}](#ch-{c}) | {CS[c]['n']:,} | {100 * CS[c]['n'] / len(Q):.1f}% | {CS[c]['t1']:,} | {CS[c]['t2']} | {chlevel(CS[c]['n'])} | {CS[c]['trend'] if CS[c]['trend'] != 'Too few to judge' else '–'} |" for i, c in enumerate(order)) + '\n'
    top = sorted(PS, key=lambda p: -PS[p]['n'])[:30]
    b = '\n| Rank | Pattern | Chapter | PYQs | Years (of 10) | Trend |\n|--:|:--------------------------|:----------------|--:|--:|:-----|\n' + '\n'.join(f"| {i + 1} | [{PNUM[p]} {NAMES[p]}](#p-{p}) | {tn[PCH[p]]} | {PS[p]['n']} | {PS[p]['ny']} | {PS[p]['trend']} |" for i, p in enumerate(top)) + '\n'
    cr = sorted([(n.replace(' anywhere in the bank', ''), k, y, tn[c]) for c, *_ in CH for n, k, y, _o in concept_rows(c) if n != 'Average inside data interpretation'], key=lambda x: -x[1])[:20]
    k = '\n| Concept | Questions | Years seen | Taught in |\n|:-----------------|--:|:-------|:----------|\n' + '\n'.join(f'| {n} | {q} | {y} | {c} |' for n, q, y, c in cr) + '\n'
    rows = []
    for y in YRS:
        d = C.Counter((r['tier'], (r['dt'] or '')[:10] + (r['shift'] or '')) for r in Q if r['yr'] == y)
        rows.append(f"| {y} | {sum(1 for t, _ in d if t == 1) or '–'} | {TOT[(y, 1)] or '–'} | {sum(1 for t, _ in d if t == 2) or '–'} | {TOT[(y, 2)] or '–'} | {TOT[(y, 1)] + TOT[(y, 2)]:,} |")
    yt = '\n| Year held | Tier-I papers | Tier-I questions | Tier-II papers | Tier-II questions | Total |\n|:--|--:|--:|--:|--:|--:|\n' + '\n'.join(rows) + f"\n| **All** | | **{sum(TOT[(y, 1)] for y in YRS):,}** | | **{sum(TOT[(y, 2)] for y in YRS):,}** | **{len(Q):,}** |\n"
    cy = '\n::: yrs\n\n| Chapter | ' + ' | '.join(map(str, YRS)) + ' |\n|:-----------|' + '--:|' * len(YRS) + '\n' + '\n'.join(f"| {tn[c]} | " + ' | '.join(str(n) if n else '–' for n in CS[c]['y']) + ' |' for c, *_ in CH) + '\n\n:::\n'
    lv = C.Counter(PS[p]['level'] for p in PS); tr = C.Counter(PS[p]['trend'] for p in PS)
    ris = sorted([p for p in PS if PS[p]['trend'] == 'Rising'], key=lambda p: -PS[p]['late'])[:12]; fal = sorted([p for p in PS if PS[p]['trend'] == 'Falling'], key=lambda p: -PS[p]['early'])[:12]
    na = sum(TOT[(y, 1)] for y in (2016, 2017, 2019)) / 25; nb = sum(TOT[(y, 1)] for y in (2022, 2023, 2024, 2025)) / 25
    tt = '\n| Rising pattern | Before → now | Falling pattern | Before → now |\n|:----------------|:-----|:----------------|:-----|\n' + '\n'.join('| ' + ' | '.join(f"{PNUM[p]} {NAMES[p]} | {PS[p]['early'] / na:.2f} → {PS[p]['late'] / nb:.2f}" for p in pr) + ' |' for pr in zip(ris, fal)) + '\n'
    smap = '\n| Ch. | Chapter | Patterns taught |\n|--:|:-------|:------------------------------|\n' + '\n'.join(f"| {NUM[s]} | [{t}](#ch-{s}) | " + '; '.join(NAMES[p] for p in ps) + ' |' for s, t, _p, ps in CH) + '\n'
    for key, v in {'T_CHAPTERS': a, 'T_TOP': b, 'T_CONCEPTS': k, 'T_YEARS': yt, 'T_CHYEAR': cy, 'T_TREND': tt, 'T_MAP': smap, 'N': f'{len(Q):,}', 'NP': str(len(PNUM)), 'NC': str(len(CH)), 'NTEXT': f'{len(_T):,}', 'NPIC': f'{len(Q) - len(_T):,}', 'LV_VH': str(lv['Very High']), 'LV_H': str(lv['High']), 'LV_M': str(lv['Moderate']), 'LV_L': str(lv['Low'])}.items(): md = md.replace('{{' + key + '}}', v)
    return md


def assemble(pages, only=None):
    TAUGHT.clear(); USED.clear(); PICKEY.clear(); ERR.clear(); WARN.clear(); NCHK[0] = 0
    ent, parts = [], []
    def add(fn, slug, part):
        p = CHD / f'{fn}.md'
        if not p.exists(): WARN.append(f'no file {fn}'); return
        md = prep(slug, p); md = overview_tables(md) if slug == 'overview' else md; parts.append(md)
        for m in re.finditer(r'^# (.+?) \{#([\w-]+)\}\s*$', md, re.M): ent.append((m.group(2), m.group(1), part, 1))
    if not only:
        for f, s in FRONT: add(f, s, 'Start here')
    for s, t, part, _ in CH:
        if only and s not in only: continue
        add(f'{NUM[s] + 9:02d}_{s}', s, part)
    if not only:
        for f, s in BACK: add(f, s, 'Reference')
        parts.append(index_block(pages)); ent.append(('index', 'Index', 'Reference', 1))
    return cover() + toc(ent, pages) + '\n\n'.join(parts), ent


_FN = r'(?:\\(?:sin|cos|tan|cot|sec|log)(?![a-z])|\\operatorname\{cosec\})'
def fixmath(md):
    md = re.sub(r'([\^_])(\d)(?=\d)', r'\1{\2}', md)                       # x^230 means (x^2)30 in TeX but not to pandoc
    def before(m):
        c = m.group(1)
        return m.group(0) if c and c not in GREEK else (c or m.group(2)) + r'\,' + m.group(3)
    md = re.sub(r'(?:(\\[A-Za-z]+)\s*|([A-Za-z0-9})])\s*)(' + _FN + ')', before, md)
    return re.sub(r'(' + _FN + r'(?:\^\{[^{}]*\}|\^\d)?)\s*(?=[A-Za-z0-9]|\\(?:theta|alpha|beta|frac|dfrac))', r'\1\\,', md)
GREEK = {'\\theta', '\\alpha', '\\beta', '\\circ', '\\pi'}


def pandoc(md, to, out, extra):
    md = re.sub(r'\$\$.+?\$\$|(?<![\\$])\$(?!\$).+?(?<!\\)\$', lambda m: fixmath(m.group(0)), md, flags=re.S)
    src = TMP / f'book_{to}.md'; src.write_text(md, encoding='utf-8')
    r = subprocess.run([PANDOC, str(src), '-f', 'markdown+tex_math_dollars+pipe_tables+fenced_divs+bracketed_spans+raw_attribute+implicit_figures-yaml_metadata_block', '-t', to, '-o', str(out), '--resource-path', str(B), *extra], capture_output=True, text=True, encoding='utf-8')
    if r.returncode: raise SystemExit(r.stderr)
    if to == 'html5':   # Edge does not stretch an accent bar over a block
        h = Path(out).read_text(encoding='utf-8'); h, n = re.subn(r'<mover[^>]*>((?:(?!<mover).)*?)<mo[^>]*>(?:‾|¯|&#8254;|\u0305)</mo></mover>', r'<mrow class="ov">\1</mrow>', h, flags=re.S); print('overbars', n); Path(out).write_text(h, encoding='utf-8')
    if r.stderr.strip(): print('pandoc:', r.stderr.strip()[:3000])


def wait_pdf(pdf, limit=240):
    import time; t = time.time(); last = -1
    while time.time() - t < limit:   # Edge may return before its child has finished writing
        n = pdf.stat().st_size if pdf.exists() else 0
        if n and n == last and pdf.read_bytes()[-1024:].rstrip().endswith(b'%%EOF'): return
        last = n; time.sleep(.6)


def edge(h, pdf):
    prof = Path(tempfile.mkdtemp(prefix='edgeprint-'))
    try: subprocess.run([str(EDGE), '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', f'--user-data-dir={prof}', '--no-pdf-header-footer', '--generate-pdf-document-outline=false', f'--print-to-pdf={pdf}', h.as_uri()], capture_output=True, timeout=280); wait_pdf(pdf)
    finally: shutil.rmtree(prof, ignore_errors=True)
    if not pdf.exists(): raise SystemExit('Edge did not produce a PDF')


def build_pdf(only=None, out=None):
    TMP.mkdir(parents=True, exist_ok=True); shutil.copy(B / 'style.css', TMP / 'style.css'); shutil.copytree(B / 'figs', TMP / 'figs', dirs_exist_ok=True)
    pages = None
    for k in range(3):
        md, ent = assemble(pages, only); h = TMP / 'book.html'
        pandoc(md, 'html5', h, ['--standalone', '--mathml', '--css', 'style.css', '--default-image-extension=svg', '--metadata', f'pagetitle={TITLE}', '--metadata', 'lang=en'])
        pdf = TMP / f'pass{k}.pdf'; pdf.unlink(missing_ok=True); edge(h, pdf)
        names = pymupdf.open(pdf).resolve_names(); found = {n: d['page'] + 1 for n, d in names.items() if d.get('page', -1) >= 0}
        if pages is not None and all(found.get(a) == pages.get(a) for a, *_ in ent) and all(found.get(f'p-{p}') == pages.get(f'p-{p}') for p in PNUM): break
        pages = found
    dst = out or OUT / f'{NAME}.pdf'; decorate(pdf, dst, found, ent); return dst


def decorate(src, dst, pages, ent):
    doc = pymupdf.open(src); st = sorted((pages[a], t) for a, t, *_ in ent if a in pages)
    f = pymupdf.Font(fontfile=r'C:\Windows\Fonts\segoeui.ttf'); fb = pymupdf.Font(fontfile=r'C:\Windows\Fonts\segoeuib.ttf')
    for i, pg in enumerate(doc):
        if not i: continue
        pg.wrap_contents(); cur = 'Contents'
        for p, t in st:
            if p <= i + 1: cur = t
        w, h = pg.rect.width, pg.rect.height
        tw = pymupdf.TextWriter(pg.rect, color=(.12, .16, .29)); tw.append((45, 30), TITLE, font=fb, fontsize=7.5); tw.write_text(pg)
        tw = pymupdf.TextWriter(pg.rect, color=(.29, .33, .39)); tw.append((w - 45 - f.text_length(cur, 7.5), 30), cur, font=f, fontsize=7.5)
        s = str(i + 1); tw.append(((w - f.text_length(s, 9)) / 2, h - 22), s, font=f, fontsize=9); tw.write_text(pg)
        pg.draw_line((45, 35), (w - 45, 35), color=(.8, .83, .88), width=.5)
    toc_ = [[1, t, p] for p, t in st]
    for p in PNUM:
        if f'p-{p}' in pages: toc_.append([2, f'{PNUM[p]} {NAMES[p]}', pages[f'p-{p}']])
    toc_.sort(key=lambda x: (x[2], x[0])); doc.set_toc(toc_)
    doc.set_metadata({'title': TITLE, 'subject': 'SSC CGL Mathematics theory by PYQ pattern'}); dst.parent.mkdir(exist_ok=True); doc.save(dst, garbage=3, deflate=True)


def build_docx(only=None, out=None):
    TMP.mkdir(parents=True, exist_ok=True); import make_reference; ref = make_reference.make(TMP / 'reference.docx', TITLE)
    md, _ = assemble(None, only); o = out or OUT / f'{NAME}.docx'
    pandoc(md, 'docx', o, ['--reference-doc', str(ref), '--default-image-extension=png', '--metadata', f'title={TITLE}'])
    tmp = o.with_suffix('.tmp')
    with zipfile.ZipFile(o) as zi, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zo:
        for it in zi.infolist():
            d = zi.read(it.filename)
            if it.filename == 'word/document.xml':
                s = d.decode('utf-8'); s = re.sub(r'<w:p><w:pPr><w:pStyle w:val="Title"\s*/></w:pPr>.*?</w:p>', '', s, count=1, flags=re.S)
                s = make_reference.polish(s); d = make_reference.strict(s)
            if it.filename == 'word/settings.xml' and b'updateFields' not in d: d = re.sub(rb'(<w:settings[^>]*>)', rb'\1<w:updateFields w:val="true"/>', d, count=1); d = make_reference.settings(d)
            zo.writestr(it, d)
    tmp.replace(o); return o


def report(only=None):
    want = [p for s, _t, _p, ps in CH for p in ps if not only or s in only]
    miss = [p for p in want if p not in TAUGHT]; noex = [p for p in want if p in TAUGHT and not SEC_EX.get(p)]
    print(f'patterns taught {len(set(TAUGHT))}/{len(want)}; PYQs worked {sum(map(len, USED.values()))}; numeric checks {NCHK[0]}')
    if miss: print('NOT TAUGHT:', miss)
    if noex: print('no worked PYQ in section:', noex)
    (B.parent / '_out/pickeys.json').write_text(json.dumps(PICKEY)); print(f'{len(PICKEY)} picture keys to check by eye')
    print(f'{len(ERR)} errors'); [print('  ERR', e) for e in ERR]; print(f'{len(WARN)} warnings'); [print('  warn', w) for w in WARN]


SEC_EX: dict[str, int] = {}
_p0 = pyq
def pyq(code, ans, q, sol, slug):  # noqa
    SEC_EX[slug] = SEC_EX.get(slug, 0) + 1; return _p0(code, ans, q, sol, slug)


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'check'; only = set(sys.argv[2:]) or None
    if what == 'check': assemble(None, only)
    if what in ('pdf', 'all'): print('PDF ', build_pdf(only, TMP / 'part.pdf' if only else None))
    if what in ('docx', 'all'): print('DOCX', build_docx(only, TMP / 'part.docx' if only else None))
    report(only)
