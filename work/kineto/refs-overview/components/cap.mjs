import { createRequire } from "node:module";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
// usage: node cap.mjs <url> <out> <selector|"probe"> [nth] [wait_ms]
const [url, out, sel, nth = "0", wait = "3000"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "msedge" });
const ctx = await b.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1.5, colorScheme: "light" });
const p = await ctx.newPage();
await p.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
await p.waitForTimeout(Number(wait));
if (sel === "probe") {
  const r = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll("iframe,[data-slot*=preview],[class*=preview],[data-demo],[class*=Demo],[class*=demo]").forEach((e, i) => {
      const r = e.getBoundingClientRect();
      if (r.width > 200 && r.height > 100 && out.length < 25) out.push(`${i} ${e.tagName} ${String(e.className).slice(0, 60)} ${Math.round(r.width)}x${Math.round(r.height)} y=${Math.round(r.top + scrollY)}`);
    });
    return out.join("\n") + "\nTITLE " + document.title;
  });
  console.log(r);
} else {
  const l = p.locator(sel).nth(Number(nth));
  await l.scrollIntoViewIfNeeded({timeout:10000});
  await p.waitForTimeout(2000);
  await l.evaluate(t=>{document.querySelectorAll("*").forEach(e=>{const s=getComputedStyle(e);if((s.position==="fixed"||s.position==="sticky")&&!t.contains(e)&&!e.contains(t)&&e.getBoundingClientRect().height<200)e.style.visibility="hidden"})});await l.screenshot({ path: out, type: "jpeg", quality: 85 });
  console.log("ok", out);
}
await b.close();

