// Book a free session on /app#meet, click its row (not the pill) and land on its camera check.
// Run from this folder with the dev server on 3217: node book-flow.mjs
import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "msedge", args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25, permissions: ["camera", "microphone"] });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("pageerror:", e.message));
await page.goto("http://localhost:3217/app#meet", { waitUntil: "networkidle", timeout: 180000 });
await page.waitForTimeout(1500);
const row = page.locator("li", { hasText: "Umăr: mobilitate" });
await row.locator('[data-ref="meet-book"]').click();
await page.waitForTimeout(300);
const box = await row.boundingBox();
console.log("at point:", await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e?.outerHTML.slice(0, 160); }, [box.x + box.width * 0.4, box.y + box.height / 2]));
await page.mouse.click(box.x + box.width * 0.4, box.y + box.height / 2); // the title area, not the pill
await page.waitForTimeout(2500);
await page.screenshot({ path: "../../docs/reviews/polish-2026-12-05/meet-build/5-after-click.jpg", type: "jpeg", quality: 70 });
console.log("join links:", await page.locator('[data-ref="meet-join"]').count(), "back:", await page.locator('[data-ref="meet-back"]').count());
const info = await page.locator("section", { has: page.locator('[data-ref="meet-join"]') }).innerText();
console.log(info.split("\n").slice(0, 3).join(" | "), "|", info.match(/Azi: [^\n]*/)?.[0]);
console.log("join href:", await page.locator('[data-ref="meet-join"]').getAttribute("href"));
await page.screenshot({ path: "../../docs/reviews/polish-2026-12-05/meet-build/5-booked-prejoin.jpg", type: "jpeg", quality: 85 });
await browser.close();
