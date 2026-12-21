"""pagecheck.py pdf : short pages, text outside margins, pages starting with an answer line, unrendered markup."""
import pymupdf, re, sys
d=pymupdf.open(sys.argv[1]); short=[]
for i,p in enumerate(d):
    H,W=p.rect.height,p.rect.width; b=[x for x in p.get_text('blocks') if 45<x[1] and x[3]<H-45]; 
    y=max([x[3] for x in b]+[r.y1 for x in p.get_images() for r in p.get_image_rects(x[0])]+[0]); r=max([x[2] for x in b]+[0])
    if y<H*.7: short.append((i+1,round(y/H,2)))
    if r>W-25: print('wide',i+1,round(r),round(W))
    t=p.get_text()
    if b and min(b,key=lambda x:x[1])[4].startswith('Answer'): print('starts with answer',i+1)
    if re.search(r'\\[a-z]{3,}|\{\{|\^circ|:::|\[\[|&quo|\$[a-z\\]',t): print('markup',i+1,re.search(r'.{0,20}(\\[a-z]{3,}|\{\{|\^circ|:::|\[\[|&quo|\$[a-z\\]).{0,20}',t).group(0))
print(len(d),'pages; short pages',short)
