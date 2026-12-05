// Lists every element matching a selector on a docs page: index, size, the heading before it and the
// first words of its text (iframes: the frame's text), to pick which live demo to capture.
// Usage: node discover.mjs <url> "<selector>"
import { createRequire } from "node:module";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const [url, sel] = process.argv.slice(2);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 40000 });
await page.waitForTimeout(4000);
const els = await page.locator(sel).all();
for (let i = 0; i < els.length && i < 30; i++) {
  const el = els[i];
  const info = await el.evaluate((e) => {
    const r = e.getBoundingClientRect();
    const hs = [...document.querySelectorAll("h1,h2,h3")].filter((h) => h.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING);
    const h = hs.at(-1)?.textContent.trim().slice(0, 40) ?? "";
    return { box: `${Math.round(r.width)}x${Math.round(r.height)} @y${Math.round(r.y + scrollY)}`, h, text: e.innerText.replace(/\s+/g, " ").slice(0, 160), frame: !!e.querySelector("iframe") };
  });
  let text = info.text;
  if (info.frame) {
    const f = await el.locator("iframe").first().elementHandle().then((h) => h.contentFrame());
    if (f) text = "[iframe] " + (await f.evaluate(() => document.body.innerText.replace(/\s+/g, " ").slice(0, 160)).catch(() => "?"));
  }
  console.log(`${i} ${info.box} <${info.h}> ${text}`);
}
await browser.close();
