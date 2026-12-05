# Region crops of reference vs app for the Help copy critic. Usage: crops.py <roundDir>
# Writes <roundDir>/side-check.jpg (whole screen, ref above app) and crop-<part>.jpg (ref left, app right, 1:1 stage px).
import sys, pathlib
from PIL import Image
d = pathlib.Path(sys.argv[1])
ref = Image.open(d.parent / "ref-1920.png").convert("RGB").resize((1920, 900))
app = Image.open(d / "app.png").convert("RGB").resize((1920, 900))
both = Image.new("RGB", (1920, 1810), "white"); both.paste(ref, (0, 0)); both.paste(app, (0, 910))
both.resize((1280, 1207)).save(d / "side-check.jpg", quality=70)
PARTS = {"bar": (0, 0, 1920, 95), "left": (0, 90, 470, 900), "middle": (470, 90, 1362, 900), "right": (1362, 90, 1920, 900)}
for name, (x0, y0, x1, y1) in PARTS.items():
    a, b = ref.crop((x0, y0, x1, y1)), app.crop((x0, y0, x1, y1))
    w, h = a.size
    if name == "bar":
        out = Image.new("RGB", (w, h * 2 + 10), "white"); out.paste(a, (0, 0)); out.paste(b, (0, h + 10))
        out = out.resize((1440, round(out.height * 1440 / w)))
    else:
        out = Image.new("RGB", (w * 2 + 12, h), "white"); out.paste(a, (0, 0)); out.paste(b, (w + 12, 0))
        if out.width > 1300: out = out.resize((1300, round(h * 1300 / out.width)))
    out.save(d / f"crop-{name}.jpg", quality=72)
print("ok")
