"""Copies the picked reference images into the board folder as JPEG (max 1600 px wide, quality 84).
Usage: python -I copy-refs.py"""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
DST = Path("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/docs/reviews/kineto-overview-refs-2026-12-05/refs")
DST.mkdir(parents=True, exist_ok=True)
PICKS = {
    1801: "shipped/s-09-trainerize-checkin.png",
    1802: "shipped/s-03-coachrx-dashboard-a.png",
    1803: "shipped/s-11-therapyappointment-dashboard.png",
    1804: "shipped/s-16-trainingpeaks-coach-home-guide.png",
    1805: "shipped/s-18-catapult-perch-athlete-status.png",
    1806: "shipped/s-17-hevy-coach-dashboard.png",
    1807: "shipped/s-26-rehabguru-adherence.png",
    1808: "shipped/s-24-rehabguru-client-list-filter.png",
    1809: "shipped/s-21-ais-ams-wellness-flags.jpg",
    1810: "itunes/kit-0.jpg",
    1811: "dribbble/full/d-32.jpg",
    1812: "dribbble/full/d-189.jpg",
    1813: "dribbble/full/d-357.jpg",
    1814: "dribbble/full/d-158.jpg",
    1815: "dribbble/full/d-43.jpg",
    1816: "dribbble/full/d-78.jpg",
    1817: "dribbble/full/d-108.jpg",
    1818: "dribbble/full/d-297.jpg",
    1819: "dribbble/full/d-45.jpg",
    1820: "dribbble/full/d-290.jpg",
}
for n, src in PICKS.items():
    im = Image.open(HERE / src).convert("RGB")
    if im.width > 1600:
        im = im.resize((1600, int(im.height * 1600 / im.width)), Image.LANCZOS)
    out = DST / f"{n}.jpg"
    im.save(out, "JPEG", quality=84)
    print(n, im.size, out.stat().st_size // 1024, "KB")
