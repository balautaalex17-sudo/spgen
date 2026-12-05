// Makes small JPEG check copies of images so they can be looked at (the Read hook rejects big files).
// Usage: node check-images.mjs <inputDir> <outputDir> [width=1000] [quality=70]
// Each image is drawn in Edge at <width> CSS px and screenshotted as JPEG.
import { createRequire } from "node:module";
import { readdirSync, mkdirSync, readFileSync } from "node:fs";
import { join, extname, basename, resolve } from "node:path";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");

const [inDir, outDir, w = "1000", q = "70"] = process.argv.slice(2);
const width = Number(w);
mkdirSync(outDir, { recursive: true });
const types = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif" };
const files = readdirSync(inDir).filter((f) => types[extname(f).toLowerCase()]);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width, height: 800 } });
for (const f of files) {
  const data = readFileSync(join(inDir, f)).toString("base64");
  await page.setContent(`<html><body style="margin:0;background:#fff"><img id="i" style="display:block;width:${width}px" src="data:${types[extname(f).toLowerCase()]};base64,${data}"></body></html>`);
  await page.waitForFunction(() => document.getElementById("i").complete);
  const size = await page.evaluate(() => { const i = document.getElementById("i"); return [i.naturalWidth, i.naturalHeight]; });
  await page.locator("#i").screenshot({ path: join(outDir, basename(f, extname(f)) + ".jpg"), type: "jpeg", quality: Number(q) });
  console.log(f, size.join("x"));
}
await browser.close();
