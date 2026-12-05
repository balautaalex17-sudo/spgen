// After the tab consistency pass: Marketplace items still pick their product, Plan cells still retarget the top-right card.
// Usage (from a folder with playwright): node tabs-clicks.mjs [baseUrl]
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3217/app";
const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(`${base}#marketplace`, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
for (const i of [2, 3, 4, 1]) {
  await page.click(`[data-ref="kit-${i}"]`);
  await page.waitForTimeout(400);
  const r = await page.evaluate((i) => ({
    pressed: document.querySelector(`[data-ref="kit-${i}"]`).getAttribute("aria-pressed"),
    product: document.querySelector('[data-ref="product"]').getAttribute("aria-label"),
    buy: document.querySelector('[data-ref="buy"]').textContent.trim(),
  }), i);
  console.log(`kit-${i}`, JSON.stringify(r));
}
await page.goto("about:blank");
await page.goto(`${base}#plan`, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
const cells = await page.$$('[data-ref="calendar"] button');
console.log("plan cell buttons", cells.length);
for (const c of [cells[0], cells[3], cells[cells.length - 1]]) {
  await c.click();
  await page.waitForTimeout(300);
  console.log("next card:", await page.evaluate(() => document.querySelector('[data-ref="next"]').innerText.replace(/\s+/g, " ").slice(0, 90)));
}
console.log("errors", errors.slice(0, 5));
await browser.close();
