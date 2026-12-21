"""Contact sheet of picture-only questions, to tag them by eye: sheet.py OUT_DIR REGEX_ON_CODE [cols] [per sheet]"""
import io, json, re, sys
from pathlib import Path
from PIL import Image, ImageDraw
root = Path(__file__).resolve().parents[2]
out, rx = Path(sys.argv[1]), re.compile(sys.argv[2]); cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
per = int(sys.argv[4]) if len(sys.argv) > 4 else 12
rows = [json.loads(l) for l in open(root / "notes_build/_out/other_questions.jsonl", encoding="utf-8")]
rows = [r for r in rows if r["text"].lstrip().startswith("![") and rx.search(r["code"])]
W, H, miss = 1500 // cols, 330, 0
store = [root / ".localdb" / "storage"]
for s in range(0, len(rows), per):
    part = rows[s:s + per]
    sheet = Image.new("RGB", (W * cols, H * -(-len(part) // cols)), "white"); d = ImageDraw.Draw(sheet)
    for i, r in enumerate(part):
        x, y = i % cols * W, i // cols * H
        key = re.search(r"/api/files/([^)]+)\)", r["text"]).group(1)
        f = next((p / key for p in store if (p / key).exists()), None)
        d.text((x + 4, y + 2), f"{s + i} {r['code']}", fill="red")
        if not f: miss += 1; continue
        im = Image.open(f).convert("RGB"); im.thumbnail((W - 8, H - 20)); sheet.paste(im, (x + 4, y + 16))
    sheet.save(out / f"sheet{s // per:02}.png")
print(len(rows), "missing", miss, store)
