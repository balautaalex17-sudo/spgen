// Captures /app#meet (list 1402) and its camera check (1412) at Alex's size, with Edge's fake camera.
// Run from this folder with the dev server on 3217: node cap-meet.mjs
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const OUT = "../../docs/reviews/polish-2026-12-05/meet-build";
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25, permissions: ["camera", "microphone"] });
const page = await ctx.newPage();
const log = [];
page.on("pageerror", (e) => log.push(`pageerror: ${e.message}`));
page.on("console", (m) => m.type() === "error" && log.push(`console: ${m.text().slice(0, 200)}`));
await page.goto("http://localhost:3217/app#meet", { waitUntil: "networkidle", timeout: 180000 });
await page.waitForTimeout(3000);
await page.screenshot({ path: `${OUT}/1-list.jpg`, type: "jpeg", quality: 88 });

// Book a free seat ("Liber" becomes "Locul tău"), then open the patient's own session.
const before = await page.locator('[data-ref="meet-enter"]').count();
await page.locator('[data-ref="meet-book"]').first().click();
await page.waitForTimeout(400);
log.push(`own sessions before/after booking: ${before}/${await page.locator('[data-ref="meet-enter"]').count()}`);
await page.screenshot({ path: `${OUT}/2-booked.jpg`, type: "jpeg", quality: 88 });
await page.evaluate(() => localStorage.clear());
await page.locator('[data-ref="session-GEN-0512"] [data-ref="meet-enter"]').click();
await page.waitForTimeout(6000);
await page.screenshot({ path: `${OUT}/3-prejoin.jpg`, type: "jpeg", quality: 88 });
log.push("status: " + (await page.getByRole("status").innerText()));
log.push("video playing: " + (await page.evaluate(() => { const v = document.querySelector("video"); return v && !v.paused && v.videoWidth; })));
await page.getByRole("button", { name: "Oprește microfonul" }).click();
log.push("join href: " + (await page.locator('[data-ref="meet-join"]').getAttribute("href")));
await page.locator('[data-ref="meet-back"]').click();
log.push("back to list: " + (await page.locator('[data-ref="meet-enter"]').count()));
await browser.close();
console.log(log.join("\n"));
