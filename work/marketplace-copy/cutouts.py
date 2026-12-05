# Cut the Decathlon product photos out of their light grey backdrop for the Marketplace copy.
# Flood-fills from the borders over near-backdrop pixels, feathers the edge, trims, saves PNG.
# Usage: python cutouts.py <out dir>   (pillow only)
import io
import sys
import urllib.request
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter

PHOTOS = {
    "roller": "https://contents.mediadecathlon.com/p2280130/k$df5cc8996287c5b81c9f580ec7ef5231/picture.jpg?format=auto&f=800x0",
    "cushion": "https://contents.mediadecathlon.com/p2097867/k$ff76020adc50b17d0dd99287d90ab3d3/picture.jpg?format=auto&f=800x0",
    "band5": "https://contents.mediadecathlon.com/p3043042/k$5b265eb1d34e16624bee0d67b5969f87/picture.jpg?format=auto&f=800x0",
    "mat": "https://contents.mediadecathlon.com/p2939705/k$d7a55bba314b240514ffe5e8d27cb8f1/picture.jpg?format=auto&f=800x0",
}

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
for key, url in PHOTOS.items():
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=30).read())).convert("RGB")
    w, h = im.size
    px = im.load()
    bg = px[2, 2]
    # The backdrop and its baked-in soft shadow: light and grey (no colour), so a pale blue band stays.
    near = lambda c: min(c) >= 196 and max(c) - min(c) <= 10
    mask = Image.new("L", (w, h), 255)
    mp = mask.load()
    q = deque([(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)])
    seen = bytearray(w * h)
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        if not near(px[x, y]):
            continue
        mp[x, y] = 0
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx]:
                q.append((nx, ny))
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    rgba = im.copy()
    rgba.putalpha(mask)
    rgba = rgba.crop(mask.point(lambda v: 255 if v > 20 else 0).getbbox())
    rgba.save(out / f"{key}.png", optimize=True)
    print(key, im.size, "->", rgba.size, "bg", bg)
