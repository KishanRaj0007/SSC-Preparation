"""contact.py out slug...  contact sheets of picture questions of these book tags."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from bank import *
from PIL import Image,ImageDraw,ImageFont
T=json.load(open(H/'_out/book_tags.json')); IMG=ROOT/'.localdb/storage/ext/cgl-pdf'
rows=[r for r in Q if not istext(r) and T[r['code']][0] in sys.argv[2:]]
F=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',15); W=640
cells=[]
for i,r in enumerate(rows):
    p=IMG/f"{r['code']}.png"
    if not p.exists(): print('missing',r['code']); continue
    im=Image.open(p).convert('RGB'); s=min(W/im.width,1.0,210/im.height*1.0 if im.height>420 else 1.0); im=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))))
    c=Image.new('RGB',(W,im.height+20),'white'); d=ImageDraw.Draw(c); d.text((3,1),f"{i}: {r['code'][3:]} [{T[r['code']][0]}]",fill='red',font=F); c.paste(im,(0,19)); d.line((0,c.height-1,W,c.height-1),fill='gray'); cells.append(c)
n=0; sheet=None; cols=[0,0]; pg=[]
def flush():
    global n,sheet,cols
    if sheet: sheet.crop((0,0,W*2+10,max(cols))).save(H/f'_out/{sys.argv[1]}_{n}.png'); print(f'{sys.argv[1]}_{n}.png'); n+=1
    sheet=Image.new('RGB',(W*2+10,1560),'white'); cols=[0,0]
sheet=None; flush()
for c in cells:
    k=0 if cols[0]+c.height<=1560 else 1
    if cols[k]+c.height>1560: flush(); k=0
    sheet.paste(c,(k*(W+10),cols[k])); cols[k]+=c.height
flush()
print(len(cells),'cells')
