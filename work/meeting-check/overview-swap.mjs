// Overview "Înlocuiește" on both plans (the dev switch's localStorage keys pick Basic/Pro and the zone): opens the
// panel, checks the lists (the rest of the patient's list + their zone, then all 8 zones x 8), that Basic sees the
// Pro exercises blurred with a lock, swaps the picked row, and that no box moved. Signed out (no account stubs needed).
// Captures in docs/reviews/overview-swap-2026-12/. Usage (from work/meeting-check): node overview-swap.mjs [baseUrl]
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3217/app";
const out = new URL("../../docs/reviews/overview-swap-2026-12/", import.meta.url);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const ok = [];
const check = (name, pass, info = "") => ok.push(`${pass ? "PASS" : "FAIL"} ${name}${info ? ` (${info})` : ""}`);

async function run(tier) {
  const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
  await ctx.addInitScript((t) => {
    localStorage.setItem("lobby-dev-plan", t);
    localStorage.setItem("lobby-dev-zone", "genunchi");
    localStorage.setItem("lobby-dev-dx", "none");
  }, tier);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const boxes = () =>
    page.evaluate(() =>
      Object.fromEntries(
        ["name-card", "knee-card", "contact", "lead", "plan", "detail"].map((r) => {
          const b = document.querySelector(`[data-ref="${r}"]`).getBoundingClientRect();
          return [r, [b.x, b.y, b.width, b.height].map((v) => Math.round(v))];
        }),
      ),
    );
  const shot = (n) => page.screenshot({ path: fileURLToPath(new URL(`${tier}-${n}`, out)), type: "jpeg", quality: 88 });

  await page.goto(`${base}#overview`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const rows = await page.$$eval('[data-ref="plan"] [role="radio"]', (b) => b.length);
  check(`${tier}: open rows`, rows === (tier === "pro" ? 8 : 4), String(rows));
  check(`${tier}: blurred Pro rows`, (await page.$$('[data-ref="pro-rows"]')).length === (tier === "pro" ? 0 : 1));
  const before = await boxes();
  await shot("1-overview.jpg");
  check(`${tier}: button shows`, await page.isVisible('[data-ref="swap"]'));

  await page.click('[data-ref="swap"]');
  await page.waitForTimeout(400);
  await shot("2-panel-similar.jpg");
  const near = await page.$$eval('[data-ref="swap-panel"] li', (ls) => ls.map((l) => ({ name: l.innerText.split("\n")[0], locked: l.hasAttribute("data-locked") })));
  check(`${tier}: similar list`, near.length > 0, near.map((n) => `${n.name}${n.locked ? " (Pro)" : ""}`).join(", "));
  check(`${tier}: close button focused`, await page.evaluate(() => document.activeElement?.getAttribute("aria-label") === "Închide lista"));

  await page.click('[data-ref="swap-tab-all"]');
  await page.waitForTimeout(300);
  await shot("3-panel-all.jpg");
  const all = await page.$$eval('[data-ref="swap-panel"] li', (ls) => [ls.length, ls.filter((l) => l.hasAttribute("data-locked")).length]);
  check(`${tier}: all zones listed`, all[0] === 64 && all[1] === (tier === "pro" ? 0 : 32), `${all[0]} rows, ${all[1]} Pro`);
  if (tier === "basic") {
    const lock = await page.$eval('[data-ref="swap-panel"] li[data-locked]', (l) => [getComputedStyle(l.querySelector("span[aria-hidden]")).filter, l.querySelector("a")?.getAttribute("href")]);
    check("basic: Pro rows blurred, lock to /upgrade", lock[0].includes("blur") && lock[1] === "/upgrade", lock.join(" "));
  }

  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check(`${tier}: escape closes`, !(await page.isVisible('[data-ref="swap-panel"]')));
  check(`${tier}: focus back on button`, await page.evaluate(() => document.activeElement?.getAttribute("data-ref") === "swap"));

  // Swap row 1 for the first exercise the panel lets this plan pick.
  await page.click('[data-ref="swap"]');
  await page.waitForTimeout(300);
  const target = await page.$eval('[data-ref="swap-panel"] li:not([data-locked]) button', (b) => b.closest("li").innerText.split("\n")[0]);
  await page.click('[data-ref="swap-panel"] li:not([data-locked]) button');
  await page.waitForTimeout(900);
  const row = await page.$eval('[data-ref="plan-0"]', (b) => b.innerText.replace(/\s+/g, " "));
  check(`${tier}: row replaced`, row.includes(target), row);
  await shot("4-after-swap.jpg");
  const after = await boxes();
  check(`${tier}: no box moved`, JSON.stringify(before) === JSON.stringify(after));
  const start = await page.$('[data-ref="start"]');
  if (start) {
    const href = await start.getAttribute("href");
    const res = await page.request.get(new URL(href, base).href);
    check(`${tier}: start page loads`, res.status() === 200, `${href} ${res.status()}`);
  }
  check(`${tier}: no page errors`, errors.length === 0, errors.slice(0, 2).join(" | "));
  await ctx.close();
}

for (const t of ["basic", "pro"]) await run(t);
console.log(ok.join("\n"));
await browser.close();
