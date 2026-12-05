# Grid of the static shot images d<n>.jpg in a folder, labelled with n.
# Usage: python statics.py <dir> <out.jpg> [cols=6]
import re
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

d, out = Path(sys.argv[1]), sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
files = sorted([f for f in d.glob("d*.jpg") if re.fullmatch(r"d\d+", f.stem)], key=lambda f: int(f.stem[1:]))
W = 1500 // cols - 6
H = round(W * 0.75)
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (1500, rows * (H + 24)), (230, 230, 224))
dr = ImageDraw.Draw(sheet)
font = ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf", 15)
for i, f in enumerate(files):
    x, y = (i % cols) * (W + 6), (i // cols) * (H + 24)
    im = Image.open(f).convert("RGB")
    im.thumbnail((W, H), Image.LANCZOS)
    sheet.paste(im, (x, y + 20))
    dr.text((x, y + 1), f"{f.stem} {Image.open(f).size[0]}", fill=(0, 0, 0), font=font)
sheet.save(out, quality=64)
print(out, sheet.size, len(files))
