"""Structural sampling: farthest-first over number-masked word vectors; each rep shows how many questions sit nearest to it."""
import sys,math
sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
from bank import *
import numpy as np
def norm(t):
    t=re.sub(r'!\[[^\]]*\]\([^)]*\)','IMG',t.lower()); t=re.sub(r'<[^>]+>',' ',t)
    t=re.sub(r'\d+(?:[.,]\d+)*','#',t)
    return re.findall(r'[a-z]+|#|[^\sa-z#]',t)
def reps(rows,k):
    toks=[C.Counter(norm(r['text'])) for r in rows]; vocab={}
    for t in toks:
        for w in t: vocab.setdefault(w,len(vocab))
    X=np.zeros((len(rows),len(vocab)))
    for i,t in enumerate(toks):
        for w,c in t.items(): X[i,vocab[w]]=1+math.log(c)
    df=(X>0).sum(0); X*=np.log(1+len(rows)/df); X/=np.linalg.norm(X,axis=1,keepdims=True)+1e-9
    S=X@X.T; cur=int(S.sum(1).argmax()); ch=[cur]; best=S[cur].copy()
    while len(ch)<min(k,len(rows)):
        j=int(best.argmin()); 
        if best[j]>.97: break
        ch.append(j); best=np.maximum(best,S[j])
    own=S[:,ch].argmax(1); n=C.Counter(own.tolist())
    return [(rows[c],n[i]) for i,c in enumerate(ch)]
if __name__=='__main__':
    div=float(sys.argv[1]); L=int(sys.argv[2])
    for a in sys.argv[3:]:
        for s in ([p['slug'] for g in TAX if g['slug']==a for p in g['patterns']] or [a]):
            rows=[r for r in Q if r['sub']==s]; t=[r for r in rows if istext(r)]
            print(f"\n### {s} | {PAT[s]['name']} | all {len(rows)} text {len(t)}")
            if not t: continue
            for r,n in sorted(reps(t,int(min(20,max(5,3+len(t)/div)))),key=lambda x:-x[1]):
                tx=re.sub(r'\s+',' ',re.sub(r'!\[[^\]]*\]\([^)]*\)','[IMG]',r['text']))[:L]
                k=[o['text'] for o in r['opts'] if str(o['key'])==str(r['key'])]
                print(f"{r['code'][3:]}~{n} {tx} => {(k or ['?'])[0][:40]}")
