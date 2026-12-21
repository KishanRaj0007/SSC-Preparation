"""view.py pdf out first last [cols] [dpi]  contact sheet of PDF pages."""
import sys, io, pymupdf
from PIL import Image
d=pymupdf.open(sys.argv[1]); a,b=int(sys.argv[3]),int(sys.argv[4]); c=int(sys.argv[5]) if len(sys.argv)>5 else 4; dpi=int(sys.argv[6]) if len(sys.argv)>6 else 80
ims=[Image.open(io.BytesIO(d[i-1].get_pixmap(dpi=dpi).tobytes('png'))) for i in range(a,min(b,len(d))+1)]
W,H=ims[0].size; s=Image.new('RGB',(W*c,H*((len(ims)+c-1)//c)),'gray')
for i,m in enumerate(ims): s.paste(m,((i%c)*W,(i//c)*H))
s.save(f'notes_build/_out/{sys.argv[2]}.png'); print(len(d),'pages')
