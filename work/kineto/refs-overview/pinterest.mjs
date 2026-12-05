// Pinterest search, signed out: collects pin images (original size from srcset) per query, drops banned
// pins, writes pinterest/pins.json and a numbered sheet (pinterest/sheet-N.jpg).
// Usage: node pinterest.mjs "query one" "query two"
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { isBanned } from "./ban.mjs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "pinterest");
mkdirSync(OUT, { recursive: true });
const QUERIES = process.argv.slice(2);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, locale: "en-US" });
const seen = new Map();
for (const q of QUERIES) {
  const url = `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(q)}`;
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(4000);
  for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 2200); await page.waitForTimeout(1200); }
  const pins = await page.$$eval("img[src*='pinimg.com']", (els) => els.map((im) => {
    const ss = (im.getAttribute("srcset") || "").split(",").map((s) => s.trim().split(" ")[0]).filter(Boolean);
    return { img: ss.pop() || im.src, alt: im.alt || "" };
  }));
  let n = 0;
  for (const p of pins) {
    const key = (p.img.match(/([0-9a-f]{32})/) || [])[1];
    if (!key || seen.has(key) || /\/(30x30|60x60|75x75)/.test(p.img)) continue;
    seen.set(key, { ...p, key, q, search: url, ban: isBanned({ name: p.alt, image_url: p.img }) });
    n++;
  }
  console.log(q, pins.length, "new", n);
}
const ok = [...seen.values()].filter((p) => !p.ban);
writeFileSync(join(OUT, "pins.json"), JSON.stringify(ok, null, 1));
const PER = 42;
for (let s = 0; s * PER < ok.length; s++) {
  const chunk = ok.slice(s * PER, s * PER + PER);
  const html = `<html><body style="margin:0;font:12px system-ui"><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;padding:5px;width:1390px">${chunk
    .map((p, i) => `<div><img src="${p.img.replace(/\/originals\//, "/474x/")}" style="width:100%;height:150px;object-fit:cover;object-position:top;display:block"><b>${s * PER + i}</b> ${p.alt.slice(0, 40).replace(/</g, "")}</div>`).join("")}</div></body></html>`;
  await page.setContent(html, { waitUntil: "load" });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: join(OUT, `sheet-${s}.jpg`), type: "jpeg", quality: 64, fullPage: true });
}
await browser.close();
