// Captures the camera intro mocks (work/exercise-intro/mocks.html) with the real YouTube clip playing.
// node cap-intro-mocks.mjs
import { createServer } from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { chromium } from "playwright";

const DIR = new URL("../exercise-intro/", import.meta.url);
const html = readFileSync(new URL("mocks.html", DIR));
const server = createServer((_, res) => { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(html); }).listen(8791);
mkdirSync(new URL("out/", DIR), { recursive: true });

const browser = await chromium.launch({ channel: "msedge", args: ["--autoplay-policy=no-user-gesture-required"] });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
for (const id of ["m2201", "m2202", "m2203"]) {
  const page = await ctx.newPage();
  await page.goto(`http://localhost:8791/#${id}`, { waitUntil: "load" });
  await page.waitForTimeout(8000);
  await page.screenshot({ path: decodeURI(new URL(`out/${id.slice(1)}.jpg`, DIR).pathname.slice(1)), type: "jpeg", quality: 85 });
  console.log("captured", id);
  await page.close();
}
await browser.close();
server.close();
