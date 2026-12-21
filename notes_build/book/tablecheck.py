"""Report Markdown table rows whose number of columns differs from the first row."""
import pathlib
for f in sorted((pathlib.Path(__file__).parent / 'chapters').glob('*.md')):
    n = None
    for i, l in enumerate(f.read_text(encoding='utf-8').split('\n')):
        if l.startswith('|'):
            k = l.count('|')
            if n is None: n = k
            elif k != n: print(f.name, i + 1, n, k, l[:110])
        else: n = None
print('tables checked')
