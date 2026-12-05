import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const qs = process.argv.slice(2);
const b = await chromium.launch({ channel: "msedge" });
const p = await (await b.newContext({ viewport: { width: 1400, height: 900 } })).newPage();
const out = [];
for (const q of qs) {
  await p.goto("https://dribbble.com/search/" + encodeURIComponent(q), { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(2500);
  for (let i = 0; i < 14; i++) { await p.mouse.wheel(0, 700); await p.waitForTimeout(350); }
  const cards = await p.evaluate(() => [...document.querySelectorAll("[id^=screenshot-]")].map(c => {
    const a = c.querySelector("a[href^='/shots/']"); const im = c.querySelector("img");
    return { href: a?.getAttribute("href"), title: im?.alt || a?.textContent?.trim(), img: [im?.currentSrc, im?.src, im?.dataset?.src, c.querySelector("video")?.poster].find(u => u && u.startsWith("http")), srcset: im?.srcset?.split(",").pop()?.trim().split(" ")[0] };
  }));
  for (const c of cards) out.push({ q, ...c });
}
fs.writeFileSync("search.json", JSON.stringify(out, null, 1));
console.log(out.length);
await b.close();
