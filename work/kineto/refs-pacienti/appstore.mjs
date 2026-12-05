// App Store galleries via the public iTunes Search API: for each search term, takes the best-matching app,
// downloads its iPhone and iPad screenshots into appstore/<slug>/ and writes one contact sheet per app
// (check/appstore/<slug>.jpg, numbered tiles) so the screens can be looked at in one image.
// Usage: node appstore.mjs "<term>" ["<term>" ...]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1400, height: 800 } });
for (const term of process.argv.slice(2)) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=software&country=us&limit=5`;
  const res = await (await fetch(url)).json();
  const app = res.results?.[0];
  if (!app) { console.log("none:", term); continue; }
  const s = slug(app.trackName);
  const dir = join(HERE, "appstore", s);
  mkdirSync(dir, { recursive: true });
  const shots = [...(app.ipadScreenshotUrls ?? []).map((u) => ["ipad", u]), ...(app.screenshotUrls ?? []).map((u) => ["iphone", u])];
  const meta = { term, trackName: app.trackName, seller: app.sellerName, trackViewUrl: app.trackViewUrl, shots: [] };
  let i = 0;
  for (const [kind, u] of shots) {
    i++;
    const file = `${String(i).padStart(2, "0")}-${kind}.jpg`;
    const big = u.replace(/\/[^/]+$/, "/2000x0w.jpg");
    if (!existsSync(join(dir, file))) {
      const r = await fetch(big);
      writeFileSync(join(dir, file), Buffer.from(await r.arrayBuffer()));
    }
    meta.shots.push({ file, kind, url: big });
  }
  writeFileSync(join(dir, "meta.json"), JSON.stringify(meta, null, 1));
  // Contact sheet: numbered tiles, 5 per row.
  const tiles = meta.shots.map((x, k) => `<figure><img src="${big2(x.url)}"><figcaption>${k + 1} ${x.kind}</figcaption></figure>`).join("");
  function big2(u) { return u.replace("2000x0w", "600x0w"); }
  await page.setContent(`<html><body style="margin:0;font:14px sans-serif;background:#ddd"><h3 style="margin:6px">${app.trackName} (${app.sellerName})</h3><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:6px">${tiles}</div><style>figure{margin:0;background:#fff}img{width:100%;display:block}figcaption{padding:2px 4px}</style></body></html>`, { waitUntil: "networkidle" });
  mkdirSync(join(HERE, "check", "appstore"), { recursive: true });
  await page.screenshot({ path: join(HERE, "check", "appstore", s + ".jpg"), type: "jpeg", quality: 55, fullPage: true });
  console.log(term, "->", app.trackName, "|", app.sellerName, "|", meta.shots.length, "shots |", s);
}
await browser.close();
