# Crop each raw bone render to its visible pixels (alpha > 8) plus a small margin, and write
# public/renders/<zone>-bones.png. Usage: python crop_bones.py <rawDir> <publicRendersDir>
import sys
from pathlib import Path
import numpy as np
from PIL import Image

raw, dst = Path(sys.argv[1]), Path(sys.argv[2])
for z in ["genunchi", "umar", "spate"]:
    im = Image.open(raw / f"{z}-raw.png").convert("RGBA")
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 8)
    if len(xs) == 0:
        print(z, "empty")
        continue
    m = 6
    box = (max(0, xs.min() - m), max(0, ys.min() - m), min(im.width, xs.max() + m), min(im.height, ys.max() + m))
    c = im.crop(box)
    c.save(dst / f"{z}-bones.png", optimize=True)
    print(z, "raw", im.size, "bbox", box, "->", c.size)
