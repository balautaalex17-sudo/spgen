// Capture /app Help at Alex's size, 1:1 with the 1920x900 reference. Usage: node cap.mjs <outDir> [url]
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2];
const url = process.argv[3] ?? "http://localhost:3217/app#help";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", args: ["--disable-gpu"] });
const ctx = await browser.newContext({ viewport: { width: 1536, height: 720 }, deviceScaleFactor: 1.25 });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto("about:blank"); await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
await page.screenshot({ path: `${out}/app.png` });
const boxes = await page.evaluate(() => {
  const k = window.innerWidth / 1920;
  return [...document.querySelectorAll("[data-ref]")].map((e) => {
    const r = e.getBoundingClientRect();
    return [e.getAttribute("data-ref"), Math.round(r.x / k), Math.round(r.y / k), Math.round(r.width / k), Math.round(r.height / k)].join(" ");
  });
});
fs.writeFileSync(`${out}/boxes.txt`, boxes.join("\n"));
const scroll = await page.evaluate(() => {
  const s = document.querySelector(".h-dvh");
  return s ? [s.scrollHeight, s.clientHeight] : null;
});
console.log("scroll", scroll, "errors", errors.slice(0, 5));
await browser.close();
