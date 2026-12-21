"""Learning-quality audit: per pattern, worked PYQs and words; index terms that never appear in their section."""
import re, sys
from pathlib import Path
B = Path(__file__).parent; sec = {}; chap = {}
for f in sorted((B / 'chapters').glob('*.md')):
    s = f.read_text(encoding='utf-8'); chap[f.stem.split('_', 1)[1]] = s
    p = re.split(r'^### \[\[([\w-]+)\]\]\s*$', s, flags=re.M)
    for i in range(1, len(p), 2): sec[p[i]] = re.split(r'^## ', p[i + 1], flags=re.M)[0]
n = {k: len(re.findall(r'^::: pyq', v, re.M)) for k, v in sec.items()}
print('sections', len(sec), 'without PYQ:', [k for k, v in n.items() if not v])
print('PYQs total', sum(n.values()), 'one only', sum(v == 1 for v in n.values()))
print('very short', [(k, len(v.split())) for k, v in sec.items() if len(v.split()) < 70])
print('no trap box in chapter', [k for k, s in chap.items() if '::: trap' not in s and 'Common mistakes' not in s and '{{HEAD}}' in s])
for l in (B / 'index_terms.txt').read_text(encoding='utf-8').splitlines():
    t, p = [x.strip() for x in l.split('|')]; body = (sec.get(p) or chap.get(p) or '').lower()
    if not any(w[:5] in body for w in re.findall(r'[a-z]{5,}', t.lower())): print('index?', l)
codes = re.findall(r'^::: pyq (\S+)', ''.join(chap.values()), re.M); d = {c for c in codes if codes.count(c) > 1}
print('repeated PYQs', d)
