// Checks each manifest entry: the page_url loads and its HTML contains the image (matched by a distinctive
// part of image_url, e.g. Dribbble's userupload id or the file name). Prints one line per entry.
// Usage: node verify-pages.mjs <manifest.json>
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const list = JSON.parse(readFileSync(process.argv[2], "utf8").replace(/^\uFEFF/, ""));
const key = (u) => {
  const m = u.match(/userupload\/(\d+)/) || u.match(/\/([^/?#]+?)(?:\.[a-z]{3,4})?(?:[?#]|$)/i);
  return m ? m[1] : u;
};
const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
for (const e of list) {
  const page = await ctx.newPage();
  let line;
  try {
    const r = await page.goto(e.page_url, { waitUntil: "domcontentloaded", timeout: 40000 });
    await page.waitForTimeout(3000);
    const html = await page.content();
    const k = key(e.image_url);
    const title = (await page.title()).slice(0, 60);
    line = `${r?.status()} ${html.includes(k) ? "IMG-FOUND" : "img-missing"} [${k}] ${e.file} | ${title}`;
  } catch (err) {
    line = `ERR ${e.file} ${err.message.split("\n")[0].slice(0, 80)}`;
  }
  console.log(line);
  await page.close();
}
await browser.close();
