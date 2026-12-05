import { createRequire } from "node:module";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const urls = process.argv.slice(2);
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
for (const u of urls) {
  console.log("=== " + u);
  try {
    try{await p.goto(u,{waitUntil:"load",timeout:30000});}catch(e){} await p.waitForTimeout(4000);
    await p.waitForTimeout(2500);
    await p.evaluate(async () => { for (let i = 0; i < 12; i++) { window.scrollBy(0, 1200); await new Promise(r => setTimeout(r, 200)); } });
    await p.waitForTimeout(800);
    const imgs = await p.evaluate(() => [...document.images].map(i => ({ s: i.currentSrc || i.src, w: i.naturalWidth, h: i.naturalHeight, a: (i.alt||"").slice(0,50) })).filter(i => i.w >= 600));
    for (const i of imgs) console.log(i.w + "x" + i.h, i.s, "|", i.a);
  } catch (e) { console.log("ERR", e.message.slice(0, 100)); }
}
await b.close();
