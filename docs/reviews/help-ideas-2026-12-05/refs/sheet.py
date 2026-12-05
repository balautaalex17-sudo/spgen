# Contact sheet per app (all its screens in one row) so they can be read quickly: refs/sheets/<app>.jpg
import pathlib, sys
from PIL import Image, ImageDraw
ALL = pathlib.Path(__file__).parent / "all"
OUT = pathlib.Path(__file__).parent / "sheets"
OUT.mkdir(exist_ok=True)
apps = sorted({p.stem.rsplit("-", 1)[0] for p in ALL.glob("*.jpg")})
for app in apps:
    files = sorted(ALL.glob(f"{app}-*.jpg"), key=lambda p: int(p.stem.rsplit("-", 1)[1]))
    H = 560
    ims = [Image.open(f).convert("RGB") for f in files]
    ims = [im.resize((round(im.width * H / im.height), H)) for im in ims]
    W = sum(im.width for im in ims) + 10 * (len(ims) + 1)
    sheet = Image.new("RGB", (W, H + 40), "white")
    x = 10
    d = ImageDraw.Draw(sheet)
    for i, im in enumerate(ims, 1):
        sheet.paste(im, (x, 30)); d.text((x + 4, 8), f"{app}-{i}", fill="black"); x += im.width + 10
    sheet.save(OUT / f"{app}.jpg", quality=60)
    print(app, sheet.size)
