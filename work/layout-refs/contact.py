# Contact sheet: one block per app key, thumbs labelled with their file name.
# Usage: python contact.py <dir> <key1,key2> <out.jpg> [height=260] [maxw=1500]
import re
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

d, keys, out = Path(sys.argv[1]), sys.argv[2].split(","), sys.argv[3]
H = int(sys.argv[4]) if len(sys.argv) > 4 else 260
MAXW = int(sys.argv[5]) if len(sys.argv) > 5 else 1500
nat = lambda p: [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", p.name)]
font = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 14)

placed, y = [], 0
for k in keys:
    files = sorted(d.glob(f"{k}-*.jpg"), key=nat)
    if not files:
        continue
    x = 0
    for f in files:
        im = Image.open(f).convert("RGB")
        w = round(im.width * H / im.height)
        if x + w > MAXW:
            x, y = 0, y + H + 22
        placed.append((im.resize((w, H), Image.LANCZOS), x, y, f.stem))
        x += w + 6
    y += H + 22 + 16
sheet = Image.new("RGB", (MAXW, y), (230, 230, 224))
dr = ImageDraw.Draw(sheet)
for im, x, yy, name in placed:
    sheet.paste(im, (x, yy + 20))
    dr.text((x, yy), name, fill=(0, 0, 0), font=font)
sheet.save(out, quality=66)
print(out, sheet.size)
