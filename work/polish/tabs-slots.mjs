// One table of the same named slots on Overview / Plan / Marketplace (rendered 1920-stage px = Alex's screen px),
// plus an overlap check of every card and text box. Usage (from a folder with playwright): node tabs-slots.mjs <outDir> [baseUrl]
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2];
const base = process.argv[3] ?? "http://localhost:3217/app";
fs.mkdirSync(out, { recursive: true });
const SLOTS = {
  // view: { slot: css selector }
  overview: { heading: '[data-ref="lead"] h2', subtitle: '[data-ref="lead"] p', bigCard: '[data-ref="detail"]', sectionTitle: '[data-ref="detail"] h3', eyebrow: '[data-ref="detail"] > p', button: '[data-ref="start"]', firstRow: '[data-ref="plan-0"]', secondRow: '[data-ref="plan-1"]', lastRow: '[data-ref="plan-3"]' },
  plan: { heading: '[data-ref="plan-lead"] h1', subtitle: '[data-ref="plan-lead"] p', bigCard: '[data-ref="calendar"]', sectionTitle: '[data-ref="this-week"] h2', eyebrow: '[data-ref="next"] > p', button: '[data-ref="start"]', firstRow: '[data-ref="recovery"]', secondRow: '[data-ref="days-done"]', lastRow: '[data-ref="note"]' },
  marketplace: { heading: '[data-ref="market-area"] h1', subtitle: '[data-ref="market-area"] h1 + p', bigCard: '[data-ref="product"]', sectionTitle: '[data-ref="product"] h3', eyebrow: '[data-ref="product"] .uppercase', button: '[data-ref="buy"]', firstRow: '[data-ref="kit-1"]', secondRow: '[data-ref="kit-2"]', lastRow: '[data-ref="kit-4"]' },
};
const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
const rows = {};
for (const [view, slots] of Object.entries(SLOTS)) {
  await page.goto("about:blank");
  await page.goto(`${base}#${view}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/${view}.jpg`, type: "jpeg", quality: 82 });
  const r = await page.evaluate((slots) => {
    const k = window.innerWidth / 1920;
    const res = {};
    for (const [name, sel] of Object.entries(slots)) {
      const e = document.querySelector(sel);
      if (!e) { res[name] = "missing"; continue; }
      const b = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      const s = e.offsetWidth ? b.width / e.offsetWidth / k : 1;
      res[name] = { y: Math.round(b.y / k), bottom: Math.round(b.bottom / k), h: Math.round(b.height / k), font: +(parseFloat(cs.fontSize) * s).toFixed(1), weight: cs.fontWeight, radius: +(parseFloat(cs.borderTopLeftRadius) * s).toFixed(1) };
    }
    // Overlaps between visible text leaves that are not nested (excluding the top bar and the body figure).
    const bar = document.querySelector('[data-ref="top-bar"]');
    const leaves = [...document.querySelectorAll("body *")].filter((e) => {
      if (bar.contains(e)) return false;
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const b = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      return own && b.width > 0 && cs.visibility !== "hidden" && Number(cs.opacity) > 0;
    });
    const overlaps = [];
    for (let i = 0; i < leaves.length; i++)
      for (let j = i + 1; j < leaves.length; j++) {
        const a = leaves[i], c = leaves[j];
        if (a.contains(c) || c.contains(a)) continue;
        const p = a.getBoundingClientRect(), q = c.getBoundingClientRect();
        const ox = Math.min(p.right, q.right) - Math.max(p.left, q.left), oy = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
        if (ox > 2 && oy > 2) overlaps.push(`${a.textContent.trim().slice(0, 25)} x ${c.textContent.trim().slice(0, 25)}`);
      }
    // Text clipped by its card: text leaves inside a [data-ref] section whose box spills past the section.
    const clipped = [];
    for (const sec of document.querySelectorAll("section[data-ref], button[data-ref^='kit-'], button[data-ref^='plan-']")) {
      const sb = sec.getBoundingClientRect();
      for (const t of leaves) if (sec.contains(t)) {
        const tb = t.getBoundingClientRect();
        if (tb.bottom > sb.bottom - 4 || tb.right > sb.right - 4) clipped.push(`${sec.getAttribute("data-ref")}: ${t.textContent.trim().slice(0, 25)}`);
      }
    }
    return { res, overlaps, clipped };
  }, slots);
  rows[view] = r;
}
const names = Object.keys(SLOTS.overview);
const fmt = (v) => (typeof v === "string" ? v : `y${v.y} b${v.bottom} h${v.h} ${v.font}/${v.weight} r${v.radius}`);
console.log("slot".padEnd(13) + Object.keys(SLOTS).map((v) => v.padEnd(36)).join(""));
for (const n of names) console.log(n.padEnd(13) + Object.keys(SLOTS).map((v) => fmt(rows[v].res[n]).padEnd(36)).join(""));
for (const v of Object.keys(SLOTS)) console.log(`${v} overlaps: ${rows[v].overlaps.join("; ") || "none"} | clipped: ${rows[v].clipped.join("; ") || "none"}`);
fs.writeFileSync(`${out}/slots.json`, JSON.stringify(rows, null, 1));
console.log("errors", errors.slice(0, 5));
await browser.close();
