// Top bar tabs: capture the bar on each tab at Alex's size and print every tab's box and the gaps between labels.
// Usage: node nav-check.mjs <outDir> [baseUrl]
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2];
const base = process.argv[3] ?? "http://localhost:3217/app";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
for (const view of ["overview", "plan", "marketplace", "meet", "help"]) {
  await page.goto("about:blank");
  await page.goto(`${base}#${view}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  const m = await page.evaluate(() => {
    const k = window.innerWidth / 1920;
    const r = (e) => {
      const b = e.getBoundingClientRect();
      return { x: Math.round(b.x / k), w: Math.round(b.width / k), h: Math.round(b.height / k) };
    };
    const tabs = [...document.querySelectorAll('[data-ref="nav-pill"] li a')].map((a) => {
      const icon = a.querySelector("svg").getBoundingClientRect();
      const txt = document.createRange();
      txt.selectNodeContents(a.lastChild);
      const t = txt.getBoundingClientRect();
      return { label: a.textContent, box: r(a), padL: Math.round((icon.x - a.getBoundingClientRect().x) / k), padR: Math.round((a.getBoundingClientRect().right - t.right) / k) };
    });
    const help = document.querySelector('[data-ref="nav-help"], [data-ref="nav-pill"] > a');
    const pill = document.querySelector('[data-ref="tab-pill"]');
    return { tabs, help: help && r(help), pill: pill && { ...r(pill), opacity: getComputedStyle(pill).opacity } };
  });
  const gaps = m.tabs.slice(1).map((t, i) => t.box.x - (m.tabs[i].box.x + m.tabs[i].box.w));
  console.log(view, JSON.stringify({ tabs: m.tabs.map((t) => `${t.label} x${t.box.x} w${t.box.w} h${t.box.h} pad ${t.padL}/${t.padR}`), gaps, pill: m.pill, help: m.help }));
  await page.screenshot({ path: `${out}/bar-${view}.jpg`, type: "jpeg", quality: 85, clip: { x: 0, y: 0, width: 1528, height: 60 } });
}
// Slide: click Plan from Overview and sample the pill mid-way.
await page.goto("about:blank");
await page.goto(`${base}#overview`, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await page.click('[data-ref="nav-plan"]');
await page.waitForTimeout(60);
const mid = await page.evaluate(() => getComputedStyle(document.querySelector('[data-ref="tab-pill"]')).transform + " w " + getComputedStyle(document.querySelector('[data-ref="tab-pill"]')).width);
await page.waitForTimeout(900);
const end = await page.evaluate(() => getComputedStyle(document.querySelector('[data-ref="tab-pill"]')).transform + " w " + getComputedStyle(document.querySelector('[data-ref="tab-pill"]')).width);
console.log("slide mid", mid, "end", end, "hash", await page.evaluate(() => location.hash));
console.log("errors", errors.slice(0, 5));
await browser.close();
