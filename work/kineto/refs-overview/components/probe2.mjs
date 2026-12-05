import { createRequire } from "node:module";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const [url] = process.argv.slice(2);
const b = await chromium.launch({ channel: "msedge" });
const p = await (await b.newContext({ viewport: { width: 1400, height: 900 } })).newPage();
await p.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
await p.waitForTimeout(4000);
console.log(await p.evaluate(() => {
  const o = [];
  document.querySelectorAll("main div, article div, section div").forEach(e => {
    const r = e.getBoundingClientRect();
    if (r.width > 450 && r.width < 1100 && r.height > 150 && r.height < 700 && /border|rounded/.test(e.className) && o.length < 15) o.push(`${e.tagName} y=${Math.round(r.top+scrollY)} ${Math.round(r.width)}x${Math.round(r.height)} ${String(e.className).slice(0,90)}`);
  });
  return o.join("\n");
}));
await b.close();
