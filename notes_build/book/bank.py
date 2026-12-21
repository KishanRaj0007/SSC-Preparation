import json,re,collections as C
from pathlib import Path
H=Path(__file__).resolve().parent.parent
ROOT=H.parent
ALL=[json.loads(l) for l in open(H/'_out/book_q.jsonl',encoding='utf-8')]
Q=[r for r in ALL if not r['dup'] and r['ts']!='UNRESOLVED' and r['sub']]
BY={r['code']:r for r in ALL}
TAX=json.load(open(ROOT/'prisma/seed-data/math-subpatterns.json',encoding='utf-8'))
PAT={};CHOF={}
for g in TAX:
    for p in g['patterns']: PAT[p['slug']]=p; CHOF[p['slug']]=g['slug']
def istext(r): return not re.search(r'!\[question as printed',r['text'])
