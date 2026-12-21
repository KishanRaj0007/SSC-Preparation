"""sheet.py out code...  picture questions with their options and key, for reading."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from bank import *
from PIL import Image,ImageDraw,ImageFont
IMG=ROOT/'.localdb/storage/ext/cgl-pdf'; F=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',15); W=700; cells=[]
def load(p,w):
    im=Image.open(p).convert('RGB'); s=min(w/im.width,1); return im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))))
for c in sys.argv[2:]:
    r=BY['CGL'+c]; im=load(IMG/f'CGL{c}.png',W); ops=[]
    for i in range(1,5):
        p=IMG/f'CGL{c}-o{i}.png'; ops.append(load(p,170) if p.exists() else None)
    h=im.height+20+max([o.height for o in ops if o] or [0])+4; cv=Image.new('RGB',(W,h),'white'); d=ImageDraw.Draw(cv)
    txt=' | '.join(o['text'][:25] for o in r['opts'] if '![' not in o['text'])
    d.text((3,1),f"{c} KEY={r['key']} {txt}",fill='red',font=F); cv.paste(im,(0,19))
    for i,o in enumerate(ops):
        if o: cv.paste(o,(i*175,im.height+20))
    d.line((0,h-1,W,h-1),fill='gray'); cells.append(cv)
cols=[0,0]; sh=Image.new('RGB',(W*2+10,4000),'white')
for c in cells:
    k=0 if cols[0]<=cols[1] else 1; sh.paste(c,(k*(W+10),cols[k])); cols[k]+=c.height
sh.crop((0,0,W*2+10,max(cols))).save(H/f'_out/{sys.argv[1]}.png')
