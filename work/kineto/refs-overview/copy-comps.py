"""Copies the picked component captures into the board folder as JPEG (max 1600 px wide, quality 84).
c-25 and c-26 are left out: Tremor SparkAreaChart and Tracker were already on boards 201-235/401-486.
c-07 (StatsRing) is left out: it is built on Mantine RingProgress, already shown.
c-04, c-12, c-15, c-18 and c-22 are left out as off-topic or near duplicates.
Usage: python -I copy-comps.py"""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
DST = Path("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/docs/reviews/kineto-overview-refs-2026-12-05/comps")
DST.mkdir(parents=True, exist_ok=True)
PICKS = {
    1851: "c-01", 1852: "c-14", 1853: "c-02", 1854: "c-20", 1855: "c-19", 1856: "c-24",
    1857: "c-11", 1858: "c-13", 1859: "c-08", 1860: "c-09", 1861: "c-03",
    1862: "c-06", 1863: "c-10", 1864: "c-05", 1865: "c-23", 1866: "c-16", 1867: "c-17",
    1868: "c-21",
}
for n, cid in PICKS.items():
    src = next((HERE / "components").glob(f"{cid}-*.jpg"))
    im = Image.open(src).convert("RGB")
    if im.width > 1600:
        im = im.resize((1600, int(im.height * 1600 / im.width)), Image.LANCZOS)
    out = DST / f"{n}.jpg"
    im.save(out, "JPEG", quality=84)
    print(n, cid, src.name, im.size, out.stat().st_size // 1024, "KB")
