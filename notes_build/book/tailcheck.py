"""Does the worked solution really end at the printed answer? Lists PYQs whose answer numbers are missing from the solution."""
import re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent)); sys.argv = ['x', 'none']
import importlib.util
src = (Path(__file__).parent / 'build.py').read_text(encoding='utf-8')
ns = {'re': re}; import html; ns['html'] = html
m = re.search(r"^SUPM.*$", src, re.M); exec(m.group(0), ns); exec(re.search(r'^def nums\(t\):.*?(?=^\S)', src, re.M | re.S).group(0), ns)
nums = ns['nums']; n = 0
for f in sorted((Path(__file__).parent / 'chapters').glob('*.md')):
    for code, ans, body in re.findall(r'^::: pyq (\S+) = (.+?)\n(.*?)^:::', f.read_text(encoding='utf-8'), re.M | re.S):
        sol = body.split('\n--\n', 1)[-1]; n += 1; a = nums(ans); last = nums(re.split(r'(?<=[.])\s+(?=[A-Z$])|\n\n', sol.strip())[-1]); s = nums(sol)
        if a and not all(x in last for x in a): print(('MISSING ' if not all(x in s for x in a) else 'not-last'), f.name[:6], code, '| ans', ans, '| ends:', sol.strip()[-110:].replace('\n', ' '))
print(n, 'solutions')
