# Correct the flood-fill table where neighbours of the same colour merged or a gradient stopped the
# fill early. Values read from gridded zooms of ref-1536.png. Usage: python fix_regions.py regions.json out.json
import json
import sys

src, dst = sys.argv[1], sys.argv[2]
t = json.load(open(src))

def put(name, x, y, w, h, fill):
    t[name] = {"x": x, "y": y, "w": w, "h": h, "fill": fill, "px": 0}

for i in range(4):
    put(f"avatar-{i + 1}", 31 + i * 55, 16, 53, 53, "#f3ff47" if i == 0 else "")
put("nav-pill", 337, 16, 829, 53, "#ffffff")
put("welcome-pill", 1196, 16, 219, 53, "#ecece7")
put("bell", 1397, 16, 53, 53, "#ffffff")
put("settings", 1450, 16, 53, 53, "#ffffff")
put("vitals-row", 32, 289, 272, 52, "#edede9")
put("vitals-chip-dark", 172, 299, 53, 30, "#272d2d")
put("op-card", 32, 345, 272, 241, "#edede9")
put("equip-card", 32, 590, 272, 210, "#f5f5f3")
put("safety-chip-dark", 181, 820, 45, 32, "#272d2d")
put("zoom-in", 323, 582, 53, 53, "#edede9")
put("zoom-out", 323, 635, 53, 53, "#edede9")
put("rotate", 463, 742, 52, 52, "#f0f0ec")
put("tab-active", 815, 104, 134, 53, "#272d2d")
put("chip-1", 982, 257, 108, 52, "#fefefe")
put("chip-2", 1091, 257, 112, 52, "#fefefe")
put("chip-3", 1204, 257, 109, 52, "#f5f5f2")
put("right-panel", 663, 168, 873, 644, "#eeeeea")
put("contact-pill", 982, 190, 169, 54, "#f5f5f3")
put("issue-add", 1383, 430, 53, 53, "#f4f4f2")
put("timeline-in", 1379, 829, 60, 60, "#ffffff")
put("timeline-out", 1440, 829, 60, 60, "#ffffff")
put("timeline-track", 335, 829, 1046, 60, "#edede9")
# Elements whose app counterpart is drawn differently (patient chips live inside the card in the app).
for k in ("safety-chip-dark", "safety-chip-light"):
    t.pop(k, None)
json.dump(t, open(dst, "w"), indent=1)
print(len(t), "regions")
