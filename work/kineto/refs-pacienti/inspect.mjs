// For a docs page and a heading text, lists the elements that follow the heading (tag, class, size,
// whether they hold code or an iframe), to find the live demo's container for capture.mjs.
// Usage: node inspect.mjs <url> "<heading text or empty for h1>"
import { createRequire } from "node:module";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const [url, heading = ""] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 40000 });
await page.waitForTimeout(3500);
const out = await page.evaluate((heading) => {
  const hs = [...document.querySelectorAll("h1,h2,h3")];
  const h = heading ? hs.find((e) => e.textContent.trim().toLowerCase().startsWith(heading.toLowerCase())) : hs[0];
  if (!h) return ["no heading"];
  const rows = [];
  // Walk forward in document order from the heading, listing sizable elements.
  const all = [...document.body.querySelectorAll("*")];
  let i = all.indexOf(h);
  let n = 0;
  for (let j = i + 1; j < all.length && n < 40; j++) {
    const e = all[j];
    const r = e.getBoundingClientRect();
    if (r.height < 100 || r.width < 250) continue;
    if (/^H[1-3]$/.test(e.tagName)) { rows.push("-- next heading: " + e.textContent.trim().slice(0, 40)); break; }
    const cls = (typeof e.className === "string" ? e.className : e.getAttribute("class") || "").slice(0, 90);
    const attrs = [...e.attributes].filter((a) => a.name.startsWith("data-")).map((a) => a.name + "=" + a.value.slice(0, 20)).join(" ");
    rows.push(`${e.tagName} ${Math.round(r.x)},${Math.round(r.y + scrollY)} ${Math.round(r.width)}x${Math.round(r.height)} pre:${!!e.querySelector("pre")} iframe:${!!e.querySelector("iframe")} [${cls}] ${attrs}`);
    n++;
  }
  return rows;
}, heading);
console.log(out.join("\n"));
await browser.close();
