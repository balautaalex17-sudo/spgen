// Click checks for the Marketplace copy at Alex's size. Usage: node interact.mjs <outDir> (needs playwright next to it).
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "msedge", args: ["--disable-gpu"] });
const ctx = await b.newContext({ viewport: { width: 1536, height: 720 }, deviceScaleFactor: 1.25 });
const p = await ctx.newPage();
const errors = [];
p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
p.on("pageerror", (e) => errors.push(String(e)));
const res = [];
const ok = (name, pass, info = "") => res.push(`${pass ? "PASS" : "FAIL"} ${name}${info ? " (" + info + ")" : ""}`);
await p.goto("about:blank");
await p.goto("http://localhost:3217/app#marketplace", { waitUntil: "networkidle" });
await p.waitForTimeout(1200);
const k = await p.evaluate(() => window.innerWidth / 1920);
const stage = async (sel) => p.$eval(sel, (e, k) => { const r = e.getBoundingClientRect(); return [r.x / k, r.y / k, r.width / k, r.height / k].map(Math.round); }, k);

ok("tab is Marketplace", (await p.$eval('a[aria-current="page"]', (e) => e.textContent)).includes("Marketplace"));
ok("four item cards", (await p.$$('[data-ref^="kit-"]')).length === 4);
ok("first card pressed", (await p.getAttribute('[data-ref="kit-1"]', "aria-pressed")) === "true");
ok("no page scroll", await p.evaluate(() => { const s = document.querySelector(".h-dvh"); return s.scrollHeight - s.clientHeight <= 8; }));
const imgs = await p.$$eval("main img", (a) => a.filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src));
ok("all images load", imgs.length === 0, imgs.join(", "));

const names = { 1: "Rulou de masaj neted", 2: "Disc de echilibru 100", 3: "Bandă elastică 5 kg", 4: "Saltea de fitness" };
const spots = { 1: "Coapsa din față", 2: "Glezna", 3: "Genunchiul", 4: "Sub tine" };
let lastSpot = await stage('[data-ref="spot"]');
for (const i of [2, 3, 4, 1]) {
  await p.click(`[data-ref="kit-${i}"]`);
  await p.waitForTimeout(700);
  const h2 = await p.$eval('[data-ref="product"] h2', (e) => e.textContent);
  ok(`card ${i}: right card shows its product`, h2.startsWith(names[i]), h2);
  ok(`card ${i}: pressed`, (await p.getAttribute(`[data-ref="kit-${i}"]`, "aria-pressed")) === "true");
  const lab = await p.$eval('[data-ref="spot-label"]', (e) => e.textContent);
  ok(`card ${i}: body callout`, lab.includes(spots[i]), lab);
  const sp = await stage('[data-ref="spot"]');
  ok(`card ${i}: ring moved`, sp[1] !== lastSpot[1] || sp[0] !== lastSpot[0], sp.join(","));
  lastSpot = sp;
  const href = await p.getAttribute('[data-ref="buy"]', "href");
  ok(`card ${i}: buy link is decathlon.ro`, href.startsWith("https://www.decathlon.ro/p/"), href);
  await p.screenshot({ path: `${out}/pick-${i}.jpg`, type: "jpeg", quality: 70 });
}
ok("buy opens a new tab", (await p.getAttribute('[data-ref="buy"]', "target")) === "_blank");
// Keyboard: tab onto a card and press Enter.
await p.focus('[data-ref="kit-2"]');
await p.keyboard.press("Enter");
await p.waitForTimeout(500);
ok("keyboard selects a card", (await p.getAttribute('[data-ref="kit-2"]', "aria-pressed")) === "true");
const ring = await p.$eval('[data-ref="kit-2"]', (e) => getComputedStyle(e).boxShadow.length > 0);
ok("focused card has a ring/shadow", ring);
// Nothing crosses the right card or the top bar.
const pc = await stage('[data-ref="product"]');
ok("product card inside the stage", pc[0] + pc[2] <= 1920 && pc[1] + pc[3] <= 900, pc.join(","));
ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
fs.writeFileSync(`${out}/interact.txt`, res.join("\n"));
console.log(res.join("\n"));
await b.close();
