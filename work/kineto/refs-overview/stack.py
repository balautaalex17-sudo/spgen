"""Stacks images vertically (each scaled to 1100 px wide, with its file name above) into JPEG sheets of at
most ~2400 px tall, so several captures can be checked in one view.
Usage: python -I stack.py <out_prefix> <image> [<image> ...]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

W, MAXH = 1100, 2400
prefix = Path(sys.argv[1])
prefix.parent.mkdir(parents=True, exist_ok=True)
tiles = []
for src in sys.argv[2:]:
    im = Image.open(src).convert("RGB")
    s = W / im.width
    im = im.resize((W, max(1, int(im.height * s))), Image.LANCZOS)
    lab = Image.new("RGB", (W, 26), "white")
    ImageDraw.Draw(lab).text((6, 6), Path(src).name, fill="black")
    tiles.append((lab, im))
sheets, cur, h = [], [], 0
for lab, im in tiles:
    th = lab.height + im.height + 8
    if cur and h + th > MAXH:
        sheets.append(cur); cur, h = [], 0
    cur.append((lab, im)); h += th
if cur:
    sheets.append(cur)
for k, sh in enumerate(sheets):
    H = sum(l.height + i.height + 8 for l, i in sh)
    out = Image.new("RGB", (W, H), (200, 200, 200))
    y = 0
    for l, i in sh:
        out.paste(l, (0, y)); y += l.height
        out.paste(i, (0, y)); y += i.height + 8
    q = 70
    dst = Path(f"{prefix}-{k}.jpg")
    while True:
        out.save(dst, "JPEG", quality=q)
        if dst.read_bytes().count(b"\n") < 1450 or q <= 35:
            break
        q -= 7
    print(dst, H, q)
