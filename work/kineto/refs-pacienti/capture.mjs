// Captures each component's live demo from its docs page as a JPEG for the 1951+ board.
// Config: components.json ([{ n, key, url, sel, nth, find?, act?, extendDown?, maxH?, wait? }]).
// `find` picks the nth match whose text contains that string; `act` is one of the actions below.
// Fixed/sticky page chrome (headers, cookie bars) is hidden so it can't cover the demo.
// Usage: node capture.mjs [key ...]   (no keys = all)
import { createRequire } from "node:module";
import { readFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../../docs/reviews/kineto-pacienti-refs-2026-12-05/components");
mkdirSync(OUT, { recursive: true });
const all = JSON.parse(readFileSync(join(HERE, "components.json"), "utf8"));
const only = process.argv.slice(2);
const list = only.length ? all.filter((c) => only.includes(c.key)) : all;

const actions = {
  // Fill an OTP / PIN demo so the still shows a whole code.
  async typeCode(page, el, c) {
    const input = el.locator("input").first();
    await input.click();
    await page.keyboard.type(c.code ?? "482913", { delay: 60 });
    await page.mouse.click(5, 5);
  },
  async typeSearch(page, el, c) {
    const input = el.locator("input").first();
    await input.click();
    await page.keyboard.type(c.text ?? "a", { delay: 80 });
  },
};

const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1.5, colorScheme: "light" });
for (const c of list) {
  const page = await ctx.newPage();
  try {
    await page.goto(c.url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(c.wait ?? 3500);
    // Lazy demos render only once their section is on screen: scroll to the heading first.
    if (c.heading) {
      await page.locator("h1,h2,h3", { hasText: c.heading }).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(2500);
    }
    let loc = page.locator(c.sel);
    if (c.find) loc = loc.filter({ hasText: c.find });
    const el = loc.nth(c.nth ?? 0);
    await el.scrollIntoViewIfNeeded({ timeout: 15000 });
    await page.waitForTimeout(1200);
    // Hide fixed/sticky chrome that does not contain the demo.
    await el.evaluate((target) => {
      for (const e of document.querySelectorAll("body *")) {
        const p = getComputedStyle(e).position;
        if ((p === "fixed" || p === "sticky") && !e.contains(target) && !target.contains(e)) e.style.visibility = "hidden";
      }
    });
    if (c.act) await actions[c.act](page, el, c);
    await page.waitForTimeout(900);
    if (c.maxH && !c.act) {
      await el.evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top - 30));
      await page.waitForTimeout(500);
    }
    const file = join(OUT, `${c.n}-${c.key}.jpg`);
    // `inner`: crop to an inner element (the input row of a search, the code slots) plus `pad` px,
    // and `extendDown` px more for an open dropdown.
    if (c.inner) {
      const b = await el.locator(c.inner).first().boundingBox();
      const p = c.pad ?? 40;
      await page.screenshot({ path: file, type: "jpeg", quality: 88, clip: { x: b.x - p, y: b.y - (c.padTop ?? p), width: b.width + 2 * p, height: b.height + (c.padTop ?? p) + p + (c.extendDown ?? 0) } });
      console.log("ok", c.n, c.key, "inner", Math.round(b.width) + "x" + Math.round(b.height));
      await page.close();
      continue;
    }
    const box = await el.boundingBox();
    if (c.extendDown || c.maxH) {
      const h = Math.min(box.height + (c.extendDown ?? 0), c.maxH ?? 1e9);
      await page.screenshot({ path: file, type: "jpeg", quality: 88, clip: { x: box.x, y: box.y, width: box.width, height: h } });
    } else {
      await el.screenshot({ path: file, type: "jpeg", quality: 88 });
    }
    console.log("ok", c.n, c.key, Math.round(box.width) + "x" + Math.round(box.height));
  } catch (e) {
    console.log("FAIL", c.n, c.key, e.message.split("\n")[0].slice(0, 140));
  }
  await page.close();
}
await browser.close();
