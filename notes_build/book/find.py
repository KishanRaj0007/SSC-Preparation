"""find.py  reads 'slug|regex|n' lines from stdin; prints matching readable questions (short first)."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from bank import *
T=json.load(open(H/'_out/book_tags.json'))
for l in sys.stdin:
    s,rx,n=l.rstrip('\n').split('@'); print(f'\n## {s} /{rx}/')
    m=[r for r in Q if istext(r) and T[r['code']][0].startswith(s) and re.search(rx,re.sub(r'<[^>]+>','',r['text']),re.I)]
    m.sort(key=lambda r:(len(r['text'])//120,r['code'][-3:]))
    for r in m[:int(n)]:
        k=[o['text'] for o in r['opts'] if str(o['key'])==str(r['key'])]
        print(r['code'][3:],'|',re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',r['text']))[:380],'=>',(k or ['?'])[0],f'({len(m)})')
