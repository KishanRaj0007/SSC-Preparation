"""chartsheet.py out code...  charts of readable questions, with key."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from bank import *
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',14); W=560; cells=[]
for c in sys.argv[2:]:
    r=BY['CGL'+c]
    for f in re.findall(r'/api/files/(ext/cgl/\w+\.\w+)',r['text']):
        im=Image.open(ROOT/'.localdb/storage'/f).convert('RGBA'); bg=Image.new('RGB',im.size,'white'); bg.paste(im,mask=im.split()[3])
        s=min(W/bg.width,1.0); bg=bg.resize((int(bg.width*s),int(bg.height*s))); cv=Image.new('RGB',(W,bg.height+22),'white'); cv.paste(bg,(0,20)); ImageDraw.Draw(cv).text((2,1),c+' KEY='+str(r['key']),fill='red',font=F); cells.append(cv)
cols=[0,0,0]; sh=Image.new('RGB',(W*3+20,6000),'white')
for c in cells:
    k=cols.index(min(cols)); sh.paste(c,(k*(W+10),cols[k])); cols[k]+=c.height
sh.crop((0,0,W*3+20,max(cols))).save(H/f'_out/{sys.argv[1]}.png')
