# Side-by-side (reference | app) and a check copy small enough for the Read hook. Usage: side.py ref.png app.png out.jpg
import sys
from PIL import Image
ref = Image.open(sys.argv[1]).convert("RGB").resize((1920, 900))
app = Image.open(sys.argv[2]).convert("RGB").resize((1920, 900))
both = Image.new("RGB", (1920, 1810), "white")
both.paste(ref, (0, 0))
both.paste(app, (0, 910))
both.save(sys.argv[3], quality=88)
both.resize((1280, 1207)).save(sys.argv[3].replace(".jpg", "-check.jpg"), quality=70)
