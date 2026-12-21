"""Structural audit of the finished .docx (no Word on this machine to view it)."""
import zipfile,re,sys,collections
from lxml import etree
W='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'; M='{http://schemas.openxmlformats.org/officeDocument/2006/math}'
z=zipfile.ZipFile(sys.argv[1]); print('zip',z.testzip()); 
for n in z.namelist():
    if n.endswith(('.xml','.rels')): etree.fromstring(z.read(n))
r=etree.fromstring(z.read('word/document.xml')); st=etree.fromstring(z.read('word/styles.xml'))
sid={s.get(W+'styleId') for s in st.iter(W+'style')}; used={e.get(W+'val') for t in ('pStyle','rStyle','tblStyle') for e in r.iter(W+t)}; print('missing styles',used-sid)
bm=[e.get(W+'name') for e in r.iter(W+'bookmarkStart')]; print('bookmarks',len(bm),'dups',[k for k,v in collections.Counter(bm).items() if v>1][:5])
an={e.get(W+'anchor') for e in r.iter(W+'hyperlink') if e.get(W+'anchor')}; pr={m for e in r.iter(W+'instrText') for m in re.findall(r'PAGEREF (\S+)',e.text or '')}
print('dead links',(an|pr)-set(bm)); f=collections.Counter(e.get(W+'fldCharType') for e in r.iter(W+'fldChar')); print('fields',dict(f))
rel=etree.fromstring(z.read('word/_rels/document.xml.rels')); t={x.get('Id'):x.get('Target') for x in rel}; print('images',sum('media' in v for v in t.values()),'missing',[v for v in t.values() if 'media' in v and 'word/'+v not in z.namelist()])
print('drawings',len(list(r.iter(W+'drawing'))),'equations',len(list(r.iter(M+'oMath'))),'tables',len(list(r.iter(W+'tbl'))),'paragraphs',len(list(r.iter(W+'p'))))
tx=''.join(e.text or '' for e in r.iter(W+'t',M+'t')); print('raw markup',re.findall(r'.{10}(?:\\[a-z]{3,}|\{\{|\^circ|:::|&quo).{10}',tx)[:5]); print('pages setup',[dict(e.attrib) for e in r.iter(W+'pgSz')]); print('words',len(tx.split()))
bad=[t for t in r.iter(W+'tbl') if len({sum(int((c.find(f'{W}tcPr/{W}gridSpan').get(W+'val')) if c.find(f'{W}tcPr/{W}gridSpan') is not None else 1) for c in row.iter(W+'tc')) for row in t.iter(W+'tr')})>1]; print('uneven tables',len(bad))
