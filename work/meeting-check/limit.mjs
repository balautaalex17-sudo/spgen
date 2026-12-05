// The monthly booking limit on /app#meet: book until it stops, check the header and the disabled pills.
// Run from this folder with the dev server on 3217: node limit.mjs
import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
const page = await ctx.newPage();
await page.goto("http://localhost:3217/app#meet", { waitUntil: "networkidle", timeout: 180000 });
await page.waitForTimeout(1500);
const limit = () => page.locator('[data-ref="meet-limit"]').innerText();
console.log("start:", await limit());
let n = 0;
while (await page.locator('[data-ref="meet-book"]:not([disabled])').count()) {
  await page.locator('[data-ref="meet-book"]:not([disabled])').first().click();
  await page.waitForTimeout(250);
  console.log(`after booking ${++n}:`, await limit());
  if (n > 6) break;
}
const pills = await page.locator('[data-ref="meet-book"]').evaluateAll((b) => b.map((x) => `${x.textContent}${x.disabled ? " (disabled)" : ""}`));
console.log("left pills:", JSON.stringify(pills), "own seats:", await page.locator('[data-ref="meet-enter"]').count());
await page.screenshot({ path: "../../docs/reviews/polish-2026-12-05/meet-build/6-limit.jpg", type: "jpeg", quality: 85 });
await browser.close();
