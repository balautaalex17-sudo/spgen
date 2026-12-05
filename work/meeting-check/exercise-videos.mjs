// Checks the YouTube demo on the camera intro of the 5 exercises: the player loads, plays muted, stays
// inside its segment, and loops back at the end. node exercise-videos.mjs [base]
import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:3217";
const OUT = new URL("./exercise-videos/", import.meta.url);
const SLUGS = {
  "genuflexiune-pe-un-picior": [19, 34],
  "echilibru-pe-un-picior": [0, 18],
  "pod-fesier": [11, 25],
  "extensie-genunchi-cu-banda": [0, 21],
  "atingeri-de-umar-in-plank": [4, 12],
};
import { mkdirSync } from "node:fs";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: "msedge", args: ["--autoplay-policy=no-user-gesture-required"] });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
let fails = 0;
for (const [slug, [start, end]] of Object.entries(SLUGS)) {
  const page = await ctx.newPage();
  await page.goto(`${BASE}/exercitiu/${slug}/camera`, { waitUntil: "load" });
  const iframe = await page.waitForSelector('iframe[src*="youtube-nocookie.com/embed"]', { timeout: 30000 });
  const frame = await iframe.contentFrame();
  const v = await frame.waitForSelector("video", { timeout: 30000 }).catch(() => null);
  const read = () => frame.evaluate(() => { const el = document.querySelector("video"); return el ? { t: el.currentTime, paused: el.paused, muted: el.muted } : null; });
  await page.waitForTimeout(5000);
  const a = await read();
  await page.screenshot({ path: new URL(`${slug}.jpg`, OUT).pathname.slice(1), type: "jpeg", quality: 80 });
  // Watch through the segment end: the time must come back near the start.
  let min = 1e9, max = 0, looped = false, prev = a?.t ?? 0;
  const until = Date.now() + (end - start + 6) * 1000;
  while (Date.now() < until) {
    await page.waitForTimeout(500);
    const s = await read();
    if (!s) break;
    min = Math.min(min, s.t); max = Math.max(max, s.t);
    if (s.t + 2 < prev) looped = true;
    prev = s.t;
  }
  const ok = !!v && a && !a.paused && a.muted && a.t >= start - 0.5 && max <= end + 1.5 && looped;
  if (!ok) fails++;
  console.log(`${ok ? "ok  " : "FAIL"} ${slug}: video=${!!v} t5s=${a?.t?.toFixed(1)} paused=${a?.paused} muted=${a?.muted} range=${min.toFixed(1)}-${max.toFixed(1)} looped=${looped}`);
  await page.close();
}
await browser.close();
process.exit(fails ? 1 : 0);
