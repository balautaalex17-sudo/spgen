// The camera intro's YouTube demo at phone sizes: how much of the 16:9 clip is visible, where the buttons sit,
// sideways scroll, and a capture per exercise. node video-phone.mjs [tag]  (BASE= picks the server)
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:3217";
const TAG = process.argv[2] ?? "before";
const OUT = `../../docs/reviews/mobile-2026-12/video/${TAG}`;
mkdirSync(OUT, { recursive: true });
const SLUGS = ["genuflexiune-pe-un-picior", "echilibru-pe-un-picior", "pod-fesier", "extensie-genunchi-cu-banda", "atingeri-de-umar-in-plank"];
const SIZES = [
  ["390", { width: 390, height: 844 }, true],
  ["360", { width: 360, height: 800 }, true],
  ["390land", { width: 844, height: 390 }, true],
  ["desk", { width: 1528, height: 716 }, false],
];

const browser = await chromium.launch({ channel: "msedge", args: ["--autoplay-policy=no-user-gesture-required"] });
let fails = 0;
for (const [tag, viewport, mobile] of SIZES) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: mobile ? 2 : 1.25, isMobile: mobile && viewport.width < 768, hasTouch: mobile });
  for (const slug of SLUGS) {
    if (tag !== "390" && slug !== SLUGS[0] && slug !== SLUGS[4]) continue;
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 100)));
    await page.goto(`${BASE}/exercitiu/${slug}/camera`, { waitUntil: "load", timeout: 120000 });
    await page.waitForSelector('iframe[src*="youtube-nocookie.com/embed"]', { timeout: 30000 });
    await page.waitForTimeout(6000);
    const m = await page.evaluate(() => {
      const f = document.querySelector('iframe[src*="youtube"]').getBoundingClientRect();
      // The clip is 16:9 inside the iframe (YouTube letterboxes); find its drawn box, then what the stage clips off.
      const vw = Math.min(f.width, (f.height * 16) / 9), vh = (vw * 9) / 16;
      const clip = { l: f.left + (f.width - vw) / 2, t: f.top + (f.height - vh) / 2, w: vw, h: vh };
      let box = document.querySelector('iframe[src*="youtube"]').parentElement;
      while (box && getComputedStyle(box).overflow !== "hidden") box = box.parentElement;
      const s = box.getBoundingClientRect();
      const visW = Math.max(0, Math.min(clip.l + clip.w, s.right) - Math.max(clip.l, s.left));
      const visH = Math.max(0, Math.min(clip.t + clip.h, s.bottom) - Math.max(clip.t, s.top));
      const start = document.querySelector('[data-testid="porneste-camera"]').getBoundingClientRect();
      const de = document.documentElement;
      return {
        stage: `${Math.round(s.width)}x${Math.round(s.height)}`,
        clipShown: Math.round(((visW * visH) / (clip.w * clip.h)) * 100),
        clipW: Math.round(visW),
        startBottom: Math.round(start.bottom),
        vh: innerHeight,
        sideways: Math.max(de.scrollWidth, document.body.scrollWidth) - innerWidth,
        pageH: de.scrollHeight,
      };
    });
    // Desktop keeps the picked cover crop (mock 2203): there it must only stay as it was (94%).
    const ok = (tag === "desk" ? m.clipShown >= 90 : m.clipShown >= 95) && m.sideways === 0 && m.startBottom <= m.vh && !errors.length;
    if (!ok) fails++;
    console.log(`${ok ? "ok  " : "FAIL"} ${tag} ${slug}: ${JSON.stringify(m)} ${errors.join(" | ")}`);
    await page.screenshot({ path: `${OUT}/${tag}-${slug}.jpg`, type: "jpeg", quality: 72 });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(fails ? `${fails} FAILED` : "all ok");
process.exit(fails ? 1 : 0);
