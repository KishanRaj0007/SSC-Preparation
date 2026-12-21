"""peek.py N SEED LEN [slug-prefix ...]  random text questions with their book tag."""
import sys, random
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from bank import *
from classify import clean
T = json.load(open(H / '_out/book_tags.json'))
n, seed, L = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); pre = tuple(sys.argv[4:])
rows = [r for r in Q if istext(r) and (not pre or T[r['code']][0].startswith(pre))]
random.seed(seed)
if n < len(rows): rows = random.sample(rows, n)
last = None
for r in sorted(rows, key=lambda r: (T[r['code']][0], r['code'])):
    s = T[r['code']][0]
    if s != last: print('##', s); last = s
    k = [o['text'] for o in r['opts'] if str(o['key']) == str(r['key'])]
    print(r['code'][3:], clean(r['text'])[:L], '=>', (k or ['?'])[0][:24])
