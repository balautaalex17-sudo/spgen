import { createRequire } from "node:module";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const [url, minw="500"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "msedge" });
const p = await (await b.newContext({ viewport: { width: 1400, height: 900 } })).newPage();
await p.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
await p.waitForTimeout(5000);
console.log(await p.evaluate((minw) => {
  const seen = new Set(), o = [];
  document.querySelectorAll("div,section,figure").forEach(e => {
    const r = e.getBoundingClientRect(); const y = Math.round(r.top + scrollY);
    if (r.width > +minw && r.width < 1100 && r.height > 120 && r.height < 800 && !seen.has(y) && o.length < 14) { seen.add(y); o.push(`y=${y} ${Math.round(r.width)}x${Math.round(r.height)} ${e.tagName}.${String(e.className).replace(/\s+/g,".").slice(0,70)}`); }
  });
  return o.join("\n");
}, minw));
await b.close();
