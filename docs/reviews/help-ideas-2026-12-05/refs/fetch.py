# Downloads App Store screenshots (600 px wide) for the Help reference round into refs/all/.
import json, re, sys, urllib.request, pathlib
OUT = pathlib.Path(__file__).parent / "all"
OUT.mkdir(exist_ok=True)
APPS = {"hinge": "hinge health", "sword": "sword health", "physiapp": "physiapp", "marco": "marco polo video",
        "kaia": "kaia health", "loom": "loom screen recorder", "bend": "bend stretching", "teladoc": "teladoc health",
        "headspace": "headspace care", "carbon": "carbon health"}
only = sys.argv[1:] or list(APPS)
for key in only:
    q = urllib.parse.quote_plus(APPS[key])
    r = json.load(urllib.request.urlopen(f"https://itunes.apple.com/search?term={q}&entity=software&country=us&limit=1"))["results"][0]
    print(key, r["trackName"])
    for i, u in enumerate(r.get("screenshotUrls", []), 1):
        big = re.sub(r"/[^/]+$", "/600x0w.jpg", u)
        (OUT / f"{key}-{i}.jpg").write_bytes(urllib.request.urlopen(big).read())
