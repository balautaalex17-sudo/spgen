# Measure the 3D figure's extent in target vs app: rows/cols where reddish (muscle) pixels appear
# inside the figure box (x 305..663). Usage: python figure_extent.py ref.png app.png
import sys
import numpy as np
from PIL import Image


def extent(path):
    im = np.asarray(Image.open(path).convert("RGB").resize((1536, 921))).astype(int)
    box = im[60:921, 305:663]
    r, g, b = box[..., 0], box[..., 1], box[..., 2]
    red = (r > 120) & (r - g > 45) & (r - b > 35)
    rows = np.where(red.sum(1) > 2)[0]
    cols = np.where(red.sum(0) > 2)[0]
    if len(rows) == 0:
        return None
    # Width profile per 40px band
    prof = []
    for y0 in range(0, box.shape[0], 40):
        band = red[y0:y0 + 40]
        c = np.where(band.sum(0) > 0)[0]
        prof.append((y0 + 60, (int(c[0]) + 305, int(c[-1]) + 305) if len(c) else None))
    return dict(top=int(rows[0]) + 60, bottom=int(rows[-1]) + 60, left=int(cols[0]) + 305, right=int(cols[-1]) + 305, prof=prof)


for p in sys.argv[1:]:
    e = extent(p)
    print(p)
    if e is None:
        print("  no red")
        continue
    print("  top", e["top"], "bottom", e["bottom"], "left", e["left"], "right", e["right"])
    for y, c in e["prof"]:
        print("   ", y, c)
