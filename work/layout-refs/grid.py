# Grid sheets of Dribbble thumbs, labelled with a short index (V = animated shot).
# Usage: python grid.py <dribbbleDir> <outDir> [perSheet=42] [cols=7]
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

d, out = Path(sys.argv[1]), Path(sys.argv[2])
per = int(sys.argv[3]) if len(sys.argv) > 3 else 42
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 7
out.mkdir(parents=True, exist_ok=True)
shots = json.loads((d / "shots.json").read_text(encoding="utf8"))
items = [s for s in shots.values() if (d / "img" / f"d{s['id']}.jpg").exists()]
index = {}
font = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 15)
W, H = 1500 // cols - 6, round((1500 // cols - 6) * 0.75)
for sheet_no in range(0, len(items), per):
    chunk = items[sheet_no : sheet_no + per]
    rows = (len(chunk) + cols - 1) // cols
    sheet = Image.new("RGB", (1500, rows * (H + 24)), (230, 230, 224))
    dr = ImageDraw.Draw(sheet)
    for i, s in enumerate(chunk):
        n = sheet_no + i + 1
        index[n] = s["id"]
        x, y = (i % cols) * (W + 6), (i // cols) * (H + 24)
        im = Image.open(d / "img" / f"d{s['id']}.jpg").convert("RGB").resize((W, H), Image.LANCZOS)
        sheet.paste(im, (x, y + 20))
        dr.text((x, y + 1), f"{n}{' V' if s.get('video') else ''}", fill=(0, 0, 0), font=font)
    p = out / f"g{sheet_no // per + 1}.jpg"
    sheet.save(p, quality=64)
    print(p, sheet.size)
(out / "index.json").write_text(json.dumps(index, indent=1), encoding="utf8")
print("items", len(items), "video", sum(1 for s in items if s.get("video")))
