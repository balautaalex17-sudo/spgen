import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
// args: tag url minW
const [tag, url, minW] = process.argv.slice(2);
const b = await chromium.launch({ channel: "msedge" });
const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } });
const p = await ctx.newPage();
try{await p.goto(url,{waitUntil:"load",timeout:30000});}catch(e){}
await p.waitForTimeout(3000);
await p.evaluate(async () => { for (let i = 0; i < 12; i++) { window.scrollBy(0, 1200); await new Promise(r => setTimeout(r, 200)); } });
const imgs = await p.evaluate((m) => [...new Set([...document.images].filter(i=>i.naturalWidth>=m).map(i => i.currentSrc||i.src))], +minW);
fs.mkdirSync("cand2", { recursive: true });
let n = 0;
for (const s of imgs) {
  try {
    const r = await ctx.request.get(s);
    const buf = await r.body();
    const ext = (r.headers()["content-type"]||"").includes("png")?"png":(r.headers()["content-type"]||"").includes("gif")?"gif":(r.headers()["content-type"]||"").includes("webp")?"webp":(r.headers()["content-type"]||"").includes("avif")?"avif":"jpg";
    n++; const f = `cand2/${tag}-${n}.${ext}`; fs.writeFileSync(f, buf);
    console.log(f, buf.length, s.slice(0,150));
  } catch (e) { console.log("fail", s.slice(0,80)); }
}
await b.close();
