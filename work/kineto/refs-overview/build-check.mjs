// Checks the built Kineto Overview (src/app/terapeut/_kineto/overview.tsx) against prototype 1888 on the dev server.
// Captures /terapeut#overview at 1528 x 716 @1.25 (Alex's window), counts pixels that differ by more than 40 from
// the 1888 capture (and where), checks text spills and overlaps, tab order, links, the hover lift and console errors.
// Usage: node work/kineto/refs-overview/build-check.mjs [port=3217]; CHECK_DIR=<dir> also writes small check copies.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");

const PORT = process.argv[2] ?? "3217";
const OUT = "C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/docs/reviews/kineto-overview-refs-2026-12-05/prototypes";
const CHECK = process.env.CHECK_DIR;
const results = [];
const ok = (name, pass, info = "") => { results.push({ name, pass, info }); console.log(pass ? "PASS" : "FAIL", name, info); };

const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
const page = await ctx.newPage();
const errors = [];
// Signed out, /api/auth/me and /api/groups answer 401 (the account menu and seat counts): those are expected.
page.on("console", (m) => { if (m.type() === "error" && !/status of 401/.test(m.text())) errors.push(m.text()); });
page.on("response", (r) => { if (r.status() === 401) console.log("401 (signed out):", new URL(r.url()).pathname); });
page.on("pageerror", (e) => errors.push(String(e)));
const open = async () => {
  await page.goto("about:blank");
  await page.goto(`http://localhost:${PORT}/terapeut#overview`, { waitUntil: "load", timeout: 120000 });
  await page.waitForSelector("[data-ref=kineto-overview]", { timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(1, 700);
  await page.waitForTimeout(800);
};
await open();
await page.evaluate(() => document.querySelectorAll("nextjs-portal").forEach((el) => el.remove()));

// Text that spills past its card, and text boxes that overlap inside a card.
const layout = await page.evaluate(() => {
  const out = [], overlap = [];
  document.querySelectorAll("[data-ref=kineto-overview] .ko-card").forEach((s) => {
    const r = s.getBoundingClientRect();
    const texts = [...s.querySelectorAll("*")].filter((e) => !e.closest(".sr-only") && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
    const rng = (el) => { const x = document.createRange(); x.selectNodeContents(el); return x.getBoundingClientRect(); };
    texts.forEach((e) => { const b = rng(e); if (b.right > r.right + 1 || b.bottom > r.bottom + 1 || b.left < r.left - 1) out.push(e.textContent.trim().slice(0, 40)); });
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      if (texts[i].contains(texts[j]) || texts[j].contains(texts[i])) continue;
      const a = rng(texts[i]), b = rng(texts[j]);
      if (a.width && b.width && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlap.push(`${texts[i].textContent.trim().slice(0, 20)} / ${texts[j].textContent.trim().slice(0, 20)}`);
    }
  });
  const st = document.querySelector("[data-ref=kineto-overview]").getBoundingClientRect();
  return { out: [...new Set(out)], overlap, bottom: Math.round(st.bottom), vh: innerHeight, cards: document.querySelectorAll("[data-ref=kineto-overview] .ko-card").length };
});
ok("7 cards", layout.cards === 7, String(layout.cards));
ok("no text spills", !layout.out.length, layout.out.join(" | "));
ok("no text overlaps", !layout.overlap.length, layout.overlap.join(" | "));
ok("fits the window height", layout.bottom <= layout.vh, `${layout.bottom} <= ${layout.vh}`);

const shot = `${OUT}/1888-built.jpg`;
await page.screenshot({ path: shot, type: "jpeg", quality: 90 });
if (CHECK) await page.screenshot({ path: `${CHECK}/1888-built.jpg`, type: "jpeg", quality: 62 });

// Pixel diff against the 1888 capture, decoded in the browser; blocks of 64 device px with more than 30 changed pixels.
const b64 = (f) => `data:image/jpeg;base64,${readFileSync(f).toString("base64")}`;
const diff = await page.evaluate(async ([a, b]) => {
  const load = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.src = src; });
  const [ia, ib] = await Promise.all([load(a), load(b)]);
  const w = ia.width, h = ia.height, c = (img) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const x = cv.getContext("2d"); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h).data; };
  const da = c(ia), db = c(ib);
  let n = 0; const blocks = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = (y * w + x) * 4;
    if (Math.max(Math.abs(da[k] - db[k]), Math.abs(da[k + 1] - db[k + 1]), Math.abs(da[k + 2] - db[k + 2])) > 40) { n++; const key = `${Math.floor(x / 64) * 64},${Math.floor(y / 64) * 64}`; blocks[key] = (blocks[key] ?? 0) + 1; }
  }
  return { size: [w, h, ib.width, ib.height], n, pct: +((n / (w * h)) * 100).toFixed(3), blocks: Object.entries(blocks).filter(([, v]) => v > 30).map(([k, v]) => `${k}:${v}`) };
}, [b64(shot), b64(`${OUT}/1888-overview-cards-no-title.jpg`)]);
console.log("diff vs 1888", JSON.stringify(diff));

// Links: cards with a patient file open it, Ioana (no file) is not a link; a row name opens the file.
const kinds = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-ref^=need-]")].map((e) => [e.dataset.ref, `${e.tagName}${e.getAttribute("href") ? ` ${e.getAttribute("href")}` : ""}`])));
ok("need cards", JSON.stringify(kinds) === JSON.stringify({ "need-mihai": "A /terapeut/pacient/mihai", "need-andrei": "A /terapeut/pacient/andrei", "need-ana": "A /terapeut/pacient/ana", "need-ioana": "SECTION", "need-elena": "A /terapeut/pacient/elena" }), JSON.stringify(kinds));

// Hover lift on a linked card.
const card = page.locator("[data-ref=need-mihai]");
await card.hover();
await page.waitForTimeout(300);
const lift = await card.evaluate((e) => getComputedStyle(e).transform);
ok("card lifts on hover", lift !== "none", lift);
await page.mouse.move(1, 700);

// Tab order from the top bar into the page.
await page.locator("body").click({ position: { x: 1, y: 700 } });
const order = [];
let ring = "not reached";
for (let i = 0; i < 30; i++) {
  await page.keyboard.press("Tab");
  const t = await page.evaluate(() => { const a = document.activeElement; return a?.closest("[data-ref=kineto-overview]") ? (a.dataset.ref ?? a.textContent.trim()) : null; });
  if (t === "need-mihai") ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  if (t && !order.includes(t)) order.push(t);
}
ok("tab order", order.join() === "Mihai Stan,Andrei Popa,Ana Matei,Elena Radu,need-mihai,need-andrei,need-ana,need-elena", order.join());

// Click a row name and a card.
await page.getByRole("link", { name: "Andrei Popa", exact: true }).click();
await page.waitForURL("**/terapeut/pacient/andrei", { timeout: 60000 });
ok("row name opens the file", page.url().endsWith("/terapeut/pacient/andrei"), page.url());
await open();
await page.locator("[data-ref=need-mihai]").click();
await page.waitForURL("**/terapeut/pacient/mihai", { timeout: 60000 });
ok("card opens the file", page.url().endsWith("/terapeut/pacient/mihai"), page.url());

// The other tabs still open.
for (const v of ["pacienti", "calendar", "chat", "overview"]) {
  await page.goto("about:blank");
  await page.goto(`http://localhost:${PORT}/terapeut#${v}`, { waitUntil: "load" });
  const seen = await page.waitForSelector(v === "chat" ? "[data-lobby]" : `[data-ref=kineto-${v}]`, { timeout: 60000 }).then(() => true, () => false);
  ok(`#${v} opens`, seen);
}
ok("focus ring on links", ring !== "none", ring);
ok("no console errors", !errors.length, errors.slice(0, 5).join(" | "));
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`${results.length - failed.length}/${results.length} checks pass`);
