"""Pattern x year counts, importance and trend -> _out/book_stats.json. All from the bank; nothing typed in."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from bank import *
T=json.load(open(H/'_out/book_tags.json')); YRS=list(range(2016,2027))
TOT=C.Counter((r['yr'],r['tier']) for r in Q); YT=C.Counter(r['yr'] for r in Q)
E1=[2016,2017,2019]; L1=[2022,2023,2024,2025]   # Tier-I only, so the mix of tiers cannot fake a trend
def trend(rows):
    a=sum(r['tier']==1 and r['yr'] in E1 for r in rows); b=sum(r['tier']==1 and r['yr'] in L1 for r in rows)
    na=sum(TOT[(y,1)] for y in E1); nb=sum(TOT[(y,1)] for y in L1)
    if a+b<20: return 'Too few to judge',a,b
    pa,pb=a/na,b/nb; p=(a+b)/(na+nb); z=(pb-pa)/((p*(1-p)*(1/na+1/nb))**.5)
    return ('Rising' if z>2 and pb>1.3*pa else 'Falling' if z<-2 and pb<pa/1.3 else 'Stable'),a,b
def level(n,ny):
    return 'Very High' if n>=100 and ny>=8 else 'High' if n>=45 and ny>=7 else 'Moderate' if n>=15 and ny>=4 else 'Low'
def summary(rows):
    y=C.Counter(r['yr'] for r in rows); full=[k for k in y if k!=2026]
    t=trend(rows)
    return {'n':len(rows),'t1':sum(r['tier']==1 for r in rows),'t2':sum(r['tier']==2 for r in rows),'y':[y.get(k,0) for k in YRS],'ny':len(full),'level':level(len(rows),len(full)),'trend':t[0],'early':t[1],'late':t[2]}
if __name__=='__main__':
    by=C.defaultdict(list)
    for r in Q: by[T[r['code']][0]].append(r)
    S={k:summary(v) for k,v in by.items()}
    json.dump(S,open(H/'_out/book_stats.json','w'))
    print('totals',{y:YT[y] for y in YRS}); print(C.Counter(v['level'] for v in S.values()),C.Counter(v['trend'] for v in S.values()),len(S))
    for k,v in sorted(S.items()): print(k,v['n'],v['t1'],v['t2'],v['ny'],v['level'],v['trend'],v['early'],v['late'],sep=' ')
