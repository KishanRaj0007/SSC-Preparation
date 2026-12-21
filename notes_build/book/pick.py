"""pick.py N slug...  N readable, mutually different, key-checked questions per pattern, full text."""
import sys, random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from bank import *
T=json.load(open(H/'_out/book_tags.json')); N=int(sys.argv[1]); by=C.defaultdict(list)
for r in Q:
    if istext(r): by[T[r['code']][0]].append(r)
def w(r): return set(re.findall(r'[a-z]{4,}',r['text'].lower()))
for s in sys.argv[2:]:
    rows=[r for r in by[s] if len(r['text'])<330 and '![' not in r['text'] and 'frac' not in re.sub(r'\\frac','',r['text'])] or by[s]
    random.Random(3).shuffle(rows); print(f'\n## {s} ({len(by[s])} text)'); ch=rows[:1]
    while len(ch)<min(N,len(rows)):
        ch.append(max((r for r in rows if r not in ch),key=lambda r:min(len(w(r)^w(c))/(len(w(r)|w(c)) or 1) for c in ch)))
    for r in ch:
        k=[o['text'] for o in r['opts'] if str(o['key'])==str(r['key'])]
        print(r['code'][3:],'|',re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',r['text']))[:420],'=>',(k or ['?'])[0])
