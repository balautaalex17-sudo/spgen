// Overview / Plan / Marketplace side by side: capture each tab at Alex's size and list the page's text styles and card boxes
// in 1920-stage px (screen px = stage px at his 125%). Usage (from a folder with playwright): node tabs-measure.mjs <outDir> [baseUrl]
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2];
const base = process.argv[3] ?? "http://localhost:3217/app";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
const page = await ctx.newPage();
const report = {};
for (const view of ["overview", "plan", "marketplace"]) {
  await page.goto("about:blank");
  await page.goto(`${base}#${view}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/${view}.jpg`, type: "jpeg", quality: 80 });
  report[view] = await page.evaluate(() => {
    const k = window.innerWidth / 1920;
    const bar = document.querySelector('[data-ref="top-bar"]');
    const vis = (e) => {
      const r = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && Number(cs.opacity) > 0 && !bar.contains(e);
    };
    const R = (e) => {
      const r = e.getBoundingClientRect();
      return [Math.round(r.x / k), Math.round(r.y / k), Math.round(r.width / k), Math.round(r.height / k)];
    };
    // Rendered size = computed font size x every CSS scale above it (the stage, then each zoomed area).
    const scale = (e) => {
      const r = e.getBoundingClientRect();
      return e.offsetWidth ? r.width / e.offsetWidth / k : 1;
    };
    const texts = [];
    for (const e of document.querySelectorAll("body *")) {
      if (!vis(e)) continue;
      const own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(" ");
      if (!own) continue;
      const cs = getComputedStyle(e);
      const s = scale(e) || 1;
      texts.push({ t: own.slice(0, 40), px: +(parseFloat(cs.fontSize) * s).toFixed(1), w: cs.fontWeight, lh: +(parseFloat(cs.lineHeight) * s || 0).toFixed(1), c: cs.color, box: R(e) });
    }
    const cards = [];
    for (const e of document.querySelectorAll("body *")) {
      if (!vis(e)) continue;
      const cs = getComputedStyle(e);
      const rad = parseFloat(cs.borderTopLeftRadius);
      const bg = cs.backgroundColor;
      const box = R(e);
      if (rad >= 12 && box[2] >= 200 && box[3] >= 100 && (bg !== "rgba(0, 0, 0, 0)" || cs.boxShadow !== "none" || cs.borderTopWidth !== "0px")) {
        const s = scale(e) || 1;
        const first = [...e.querySelectorAll("*")].find((c) => [...c.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && vis(c));
        const fr = first ? R(first) : null;
        cards.push({ ref: e.getAttribute("data-ref") || e.className.toString().slice(0, 50), box, radius: +(rad * s).toFixed(1), bg, shadow: cs.boxShadow.slice(0, 60), border: cs.borderTopWidth + " " + cs.borderTopColor, padTop: fr ? fr[1] - box[1] : null, padLeft: fr ? fr[0] - box[0] : null, first: first ? first.textContent.trim().slice(0, 30) : null });
      }
    }
    return { texts, cards, pageBg: getComputedStyle(document.body).backgroundColor };
  });
}
fs.writeFileSync(`${out}/measure.json`, JSON.stringify(report, null, 1));
for (const [v, r] of Object.entries(report)) {
  const sizes = {};
  for (const t of r.texts) (sizes[`${t.px}/${t.w}`] ??= []).push(t.t);
  console.log(`\n== ${v}: ${r.texts.length} texts, ${r.cards.length} cards`);
  for (const [s, ts] of Object.entries(sizes).sort((a, b) => parseFloat(b[0]) - parseFloat(a[0]))) console.log(`  ${s.padEnd(10)} x${ts.length}  ${ts.slice(0, 5).join(" | ")}`);
  console.log("  cards:");
  for (const c of r.cards) console.log(`   ${c.box.join(",").padEnd(20)} r${c.radius} pad ${c.padTop}/${c.padLeft} ${c.bg} | ${c.border} | ${c.shadow.slice(0, 40)} | ${c.first}`);
}
await browser.close();
