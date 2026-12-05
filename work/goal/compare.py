# Compare one round's capture with the target.
# Usage: python compare.py <ref-1536.png> <regions.json> <roundDir>
# Writes side-by-side and overlay JPEGs plus rect-diff.txt into roundDir.
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ref_path, regions_path, rd = sys.argv[1], sys.argv[2], Path(sys.argv[3])
ref = Image.open(ref_path).convert("RGB")
app = Image.open(rd / "app-1536x921.png").convert("RGB")
regions = json.load(open(regions_path))
rects = json.load(open(rd / "rects-1536x921.json"))["rects"]

# Side by side, each half 1100 wide: target left, app right, then stacked halves for detail.
def half(img, box):
    return img.crop(box)

W, H = 1536, 921
pairs = []
for name, box in {"top": (0, 0, W, 470), "bottom": (0, 451, W, H)}.items():
    a, b = half(ref, box), half(app, box)
    canvas = Image.new("RGB", (a.width, a.height * 2 + 12), (255, 255, 255))
    canvas.paste(a, (0, 0))
    canvas.paste(b, (0, a.height + 12))
    canvas = canvas.resize((1100, int(canvas.height * 1100 / canvas.width)), Image.LANCZOS)
    canvas.save(rd / f"pair-{name}.jpg", quality=80)
    pairs.append(name)

# Whole screen side by side, small, for the critic.
sbs = Image.new("RGB", (W * 2 + 24, H), (255, 255, 255))
sbs.paste(ref, (0, 0))
sbs.paste(app, (W + 24, 0))
sbs.resize((1700, int(H * 1700 / (W * 2 + 24))), Image.LANCZOS).save(rd / "side-by-side.jpg", quality=82)
ref.save(rd / "target.jpg", quality=88)
app.save(rd / "app.jpg", quality=88)

# 50% overlay.
Image.blend(ref, app, 0.5).resize((1100, 660), Image.LANCZOS).save(rd / "overlay.jpg", quality=78)

# Rect diff.
def hex_to_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))

def css_to_rgb(c):
    if not c.startswith("rgb"):
        return None
    v = c[c.index("(") + 1 : c.index(")")].split(",")
    if len(v) == 4 and float(v[3]) == 0:
        return None
    return tuple(int(float(x)) for x in v[:3])

lines = []
worst = []
for name, r in regions.items():
    a = rects.get(name)
    if not a:
        lines.append(f"{name:20s} MISSING in app")
        worst.append((999, name))
        continue
    d = max(abs(a["x"] - r["x"]), abs(a["y"] - r["y"]), abs(a["w"] - r["w"]), abs(a["h"] - r["h"]))
    c = css_to_rgb(a["bg"])
    cd = int(np.sqrt(sum((x - y) ** 2 for x, y in zip(c, hex_to_rgb(r["fill"]))))) if c and r["fill"] else -1
    flag = "" if d <= 6 and (cd <= 10 or cd == -1) else "  <-"
    lines.append(f"{name:20s} dx={a['x'] - r['x']:+4d} dy={a['y'] - r['y']:+4d} dw={a['w'] - r['w']:+4d} dh={a['h'] - r['h']:+4d}  fill {r['fill']} vs {a['bg']} (d{cd}){flag}")
    worst.append((d, name))
ok = sum(1 for d, _ in worst if d <= 6)
summary = f"rects within 6px: {ok}/{len(worst)}"
(rd / "rect-diff.txt").write_text(summary + "\n" + "\n".join(lines), encoding="utf-8")
print(summary)
print("\n".join(l for l in lines if l.endswith("<-") or "MISSING" in l))
