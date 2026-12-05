// Basic sees Pro things blurred (Alex, 2026-12-06: "blurează chestiile cu pro"): Plan, Help and Meet open blurred and
// inert behind a lock card to /upgrade (no redirect), the Overview's extra exercises are blurred under an unlock pill,
// on the desktop stage and on a phone. Pro sees none of it. Signed out, plan picked with the dev switch's localStorage.
// Captures in docs/reviews/pro-blur-2026-12/. Usage (from work/meeting-check): node pro-blur.mjs [baseUrl]
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3217";
const out = new URL("../../docs/reviews/pro-blur-2026-12/", import.meta.url);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const ok = [];
const check = (name, pass, info = "") => ok.push(`${pass ? "PASS" : "FAIL"} ${name}${info ? ` (${info})` : ""}`);

const LAYOUTS = {
  desktop: { viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

for (const [layout, opts] of Object.entries(LAYOUTS)) {
  for (const tier of ["basic", "pro"]) {
    const ctx = await browser.newContext(opts);
    await ctx.addInitScript((t) => {
      if (location.protocol === "about:") return;
      localStorage.setItem("lobby-dev-plan", t);
      localStorage.setItem("lobby-dev-zone", "genunchi");
      localStorage.setItem("lobby-dev-dx", "none");
    }, tier);
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    const tag = `${layout} ${tier}`;
    for (const view of ["plan", "help", "meet"]) {
      await page.goto("about:blank");
      await page.goto(`${base}/app#${view}`, { waitUntil: "load" });
      await page.waitForTimeout(2500);
      const url = new URL(page.url());
      check(`${tag} #${view}: stays on the tab`, url.pathname === "/app" && url.hash === `#${view}`, url.pathname + url.hash);
      const lock = await page.$('[data-ref="pro-lock"]');
      if (tier === "pro") {
        check(`${tag} #${view}: no lock`, !lock);
        continue;
      }
      check(`${tag} #${view}: lock card`, !!lock && (await lock.isVisible()), lock ? (await lock.innerText()).split("\n")[0] : "none");
      const layer = await page.evaluate(() => {
        const el = [...document.querySelectorAll("[inert]")].find((e) => getComputedStyle(e).filter.includes("blur") && e.getBoundingClientRect().height > 300);
        if (!el) return null;
        const focusable = el.querySelectorAll("a, button, input, textarea, [tabindex]").length;
        return { filter: getComputedStyle(el).filter, hidden: el.getAttribute("aria-hidden"), focusable };
      });
      check(`${tag} #${view}: tab blurred and inert`, !!layer && layer.hidden === "true", JSON.stringify(layer));
      // Tab key from the page never lands inside the blurred tab.
      let inside = false;
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press("Tab");
        inside ||= await page.evaluate(() => !!document.activeElement?.closest("[inert]"));
      }
      check(`${tag} #${view}: focus never enters it`, !inside);
      if (view === "plan") await page.screenshot({ path: fileURLToPath(new URL(`${layout}-${tier}-plan.jpg`, out)), type: "jpeg", quality: 85 });
    }
    if (tier === "basic") {
      await page.goto("about:blank");
      await page.goto(`${base}/app#plan`, { waitUntil: "load" });
      await page.waitForSelector('[data-ref="pro-lock-upgrade"]', { timeout: 15000 });
      await page.click('[data-ref="pro-lock-upgrade"]');
      await page.waitForURL("**/upgrade", { timeout: 15000 });
      check(`${tag}: lock card opens /upgrade`, true);
    }
    // Overview: Basic shows the rest of the list blurred under the unlock pill; Pro shows none.
    await page.goto("about:blank");
    await page.goto(`${base}/app#overview`, { waitUntil: "load" });
    await page.waitForTimeout(2500);
    const sel = layout === "phone" ? '[data-ref="m-pro-rows"]' : '[data-ref="pro-rows"]';
    const rows = await page.$$eval(`${sel} [inert] > div`, (d) => d.length).catch(() => 0);
    check(`${tag} overview: blurred rows`, rows === (tier === "pro" ? 0 : 4), String(rows));
    if (layout === "phone") await page.screenshot({ path: fileURLToPath(new URL(`${layout}-${tier}-overview.jpg`, out)), type: "jpeg", quality: 85, fullPage: true });
    check(`${tag}: no page errors`, errors.length === 0, errors.slice(0, 2).join(" | "));
    await ctx.close();
  }
}
console.log(ok.join("\n"));
await browser.close();
