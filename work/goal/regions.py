# Measure the target screen: for each seed point, flood the connected area of near-equal colour
# and record its bounding box and dominant fill. Usage: python regions.py <ref-1536.png> <out.json>
import json
import sys

import numpy as np
from PIL import Image
from skimage.measure import label

ref_path, out_path = sys.argv[1], sys.argv[2]
img = np.asarray(Image.open(ref_path).convert("RGB")).astype(int)

# name: (seed x, seed y, tolerance)
SEEDS = {
    "avatar-plus": (264, 42, 6),
    "nav-pill": (420, 24, 5),
    "nav-active": (630, 24, 8),
    "welcome-pill": (1385, 42, 5),
    "bell": (1423, 24, 5),
    "settings": (1477, 24, 5),
    "patient-card": (250, 105, 4),
    "vitals-row": (40, 314, 5),
    "vitals-chip-dark": (215, 300, 8),
    "vitals-chip-light": (262, 300, 5),
    "op-card": (260, 370, 4),
    "equip-card": (40, 600, 4),
    "safety-row": (40, 836, 5),
    "safety-chip-dark": (195, 822, 8),
    "safety-chip-light": (262, 822, 5),
    "contact-row": (40, 900, 5),
    "zoom-in": (335, 609, 6),
    "zoom-out": (335, 664, 6),
    "rotate": (470, 767, 6),
    "tab-home": (668, 131, 5),
    "tab-2": (800, 112, 4),
    "tab-active": (830, 110, 8),
    "tab-4": (1000, 112, 4),
    "tab-5": (1110, 112, 4),
    "tab-add": (1215, 131, 8),
    "right-panel": (1450, 340, 3),
    "visit-card": (900, 180, 3),
    "visit-close": (667, 195, 8),
    "contact-pill": (1100, 200, 3),
    "contact-call": (1165, 217, 4),
    "contact-msg": (1220, 200, 4),
    "meta-1": (1340, 180, 3),
    "meta-2": (1430, 180, 3),
    "chip-1": (995, 270, 3),
    "chip-2": (1100, 270, 3),
    "chip-3": (1215, 270, 3),
    "chip-4": (1325, 270, 3),
    "rec-1": (690, 450, 6),
    "rec-2": (690, 560, 6),
    "rec-3": (690, 700, 6),
    "issue-1": (890, 372, 3),
    "issue-2": (1195, 372, 3),
    "issue-add": (1395, 457, 4),
    "rec-chip-1": (885, 620, 3),
    "rec-chip-2": (1066, 620, 3),
    "rec-chip-add": (1225, 620, 4),
    "pin-1-label": (1020, 708, 4),
    "pin-add": (1460, 721, 4),
    "timeline-range": (350, 858, 8),
    "timeline-in": (1385, 860, 4),
    "timeline-out": (1450, 845, 4),
}

out = {}
for name, (x, y, tol) in SEEDS.items():
    seed = np.median(img[y - 1 : y + 2, x - 1 : x + 2].reshape(-1, 3), axis=0)
    near = np.sqrt(((img - seed) ** 2).sum(2)) <= tol
    lab = label(near, connectivity=1)
    comp = lab == lab[y, x]
    ys, xs = np.where(comp)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    fill = "#%02x%02x%02x" % tuple(int(round(v)) for v in np.median(img[comp], axis=0))
    out[name] = {"x": int(x0), "y": int(y0), "w": int(x1 - x0 + 1), "h": int(y1 - y0 + 1), "fill": fill, "px": int(comp.sum())}
    print(f"{name:20s} x={x0:5d} y={y0:4d} w={x1 - x0 + 1:4d} h={y1 - y0 + 1:4d} fill={fill} area={comp.sum()}")

json.dump(out, open(out_path, "w"), indent=1)
