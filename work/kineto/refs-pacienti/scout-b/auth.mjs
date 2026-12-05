import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const m = JSON.parse(fs.readFileSync("manifest.json"));
const b = await chromium.launch({ channel: "msedge" });
const p = await (await b.newContext({ viewport: { width: 1400, height: 900 } })).newPage();
for (const e of m) {
  const id = e.page_url.match(/shots\/(\d+)/)[1];
  await p.goto("https://dribbble.com/search/" + encodeURIComponent(e.title.replace(/[^\w ]/g," ").slice(0,50)), { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(2000);
  for (let i = 0; i < 4; i++) { await p.mouse.wheel(0, 700); await p.waitForTimeout(300); }
  const r = await p.evaluate(id => { const c = document.querySelector(`[id^=screenshot-${id}]`) || [...document.querySelectorAll("[id^=screenshot-]")].find(x => x.querySelector(`a[href*='${id}']`)); if (!c) return null; return [...c.querySelectorAll("a")].map(a => a.getAttribute("href") + "=" + a.textContent.trim()).filter(s => !s.startsWith("/shots")).join(" ; "); }, id);
  console.log(id, "|", r);
}
await b.close();
