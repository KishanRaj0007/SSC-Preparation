"""Show stems for a subject/chapter: python peek.py SUBJ chapter [n] [regex] [-regex to exclude]"""
import json, re, sys, random
rows=[json.loads(l) for l in open('_out/other_questions.jsonl',encoding='utf-8')]
s,ch,n=sys.argv[1],sys.argv[2],int(sys.argv[3])
rx=sys.argv[4] if len(sys.argv)>4 else ''; nx=sys.argv[5] if len(sys.argv)>5 else None
L=int(sys.argv[6]) if len(sys.argv)>6 else 170
def body(r):
    t=r['text']
    if t.lstrip().startswith('![') and r['norm'] and not r['norm'].startswith('api files'): t='~'+r['norm']
    try: o=' | '.join(x['text'] for x in json.loads(r['opts']))
    except Exception: o=''
    return re.sub(r'\s+',' ',t)[:L]+'  ['+o[:60]+']'
sel=[r for r in rows if r['subj']==s and r['ch']==ch]
sel=[r for r in sel if re.search(rx,body(r).lower()) and not(nx and re.search(nx,body(r).lower()))]
print(ch,len(sel)); random.seed(5)
for r in random.sample(sel,min(n,len(sel))): print('-',body(r))
