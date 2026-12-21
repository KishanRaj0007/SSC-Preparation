"""q.py code...  full text, options and key of the given questions."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from bank import *
from classify import clean
for c in sys.argv[1:]:
    r=BY.get('CGL'+c)
    if not r: print('??',c); continue
    k=[o['text'] for o in r['opts'] if str(o['key'])==str(r['key'])]
    print(c,'|',re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',r['text'])),'=>',(k or ['?'])[0])
