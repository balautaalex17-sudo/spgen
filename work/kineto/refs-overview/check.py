"""Small JPEG check copies (max 1100 px wide, quality 70) so each capture can be viewed past the Read hook.
Usage: python -I check.py <out_dir> <image> [<image> ...]
Prints each copy's path, its source size and the copy's newline-byte count (must stay under 1500)."""
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
for src in sys.argv[2:]:
    p = Path(src)
    im = Image.open(p)
    w, h = im.size
    im = im.convert("RGB")
    q = 70
    scale = min(1.0, 1100 / w)
    while True:
        cp = im.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS) if scale < 1 else im
        dst = out / (p.stem + ".jpg")
        cp.save(dst, "JPEG", quality=q)
        nl = dst.read_bytes().count(b"\n")
        if nl < 1450 or q <= 40:
            break
        q -= 8
        scale *= 0.9
    print(f"{dst} src={w}x{h} nl={nl} q={q}")
