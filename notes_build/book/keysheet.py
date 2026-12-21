"""keysheet.py out [chapter-file-prefix]  question picture (small) + keyed option picture beside my answer, for checking by eye."""
import sys, json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from bank import *
from PIL import Image,ImageDraw,ImageFont
IMG=ROOT/'.localdb/storage/ext/cgl-pdf'; F=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',17); cells=[]
for slug,c,k,a in json.load(open(H/'_out/pickeys.json')):
    if len(sys.argv)>2 and not any(slug.startswith(x) for x in sys.argv[2:]): continue
    p=IMG/f'{c}-o{k}.png'; o=Image.open(p).convert('RGB') if p.exists() else Image.new('RGB',(40,20),'pink')
    if o.width>300: o=o.crop((0,0,260,o.height))
    s=min(230/o.width,60/o.height,3); o=o.resize((max(1,int(o.width*s)),max(1,int(o.height*s))))
    cv=Image.new('RGB',(560,66),'white'); d=ImageDraw.Draw(cv); d.text((3,2),c[3:],fill='red',font=F); d.text((3,24),f'{a}'[:34],fill='black',font=F); cv.paste(o,(320,2)); d.line((0,65,560,65),fill='gray'); cells.append(cv)
n=(len(cells)+2)//3; sh=Image.new('RGB',(1690,66*max(n,1)),'white')
for i,c in enumerate(cells): sh.paste(c,(565*(i//n),66*(i%n)))
sh.save(H/f'_out/{sys.argv[1]}.png'); print(len(cells))
