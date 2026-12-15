import json,random,sys
random.seed(int(sys.argv[3]) if len(sys.argv)>3 else 1)
rows=[json.loads(l) for l in open('_out/math_questions.jsonl',encoding='utf-8')]
ch=sys.argv[1]; n=int(sys.argv[2])
sel=[r for r in rows if r['ch']==ch]
for r in random.sample(sel,min(n,len(sel))): print('-',r['text'][:200].replace('\n',' '))
