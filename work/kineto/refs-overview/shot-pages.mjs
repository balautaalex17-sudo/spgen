// Opens Dribbble shot pages (indices into dribbble/kept.json) and records the page title, the designer
// and every media image / video on the shot, so a flat image can replace an angled hero render.
// Usage: node shot-pages.mjs 32 158 ...
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const kept = JSON.parse(readFileSync(join(HERE, "dribbble/kept.json"), "utf8"));
const outFile = join(HERE, "dribbble/pages.json");
const out = existsSync(outFile) ? JSON.parse(readFileSync(outFile, "utf8")) : {};
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
for (const i of process.argv.slice(2).map(Number)) {
  const c = kept[i];
  await page.goto(c.href, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(3000);
  for (let k = 0; k < 6; k++) { await page.mouse.wheel(0, 1500); await page.waitForTimeout(500); }
  const info = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll("img")].map((im) => {
      const ss = (im.getAttribute("srcset") || im.getAttribute("data-srcset") || "").split(",").map((s) => s.trim().split(" ")[0]).filter(Boolean);
      return ss.pop() || im.currentSrc || im.src;
    }).filter((u) => /userupload/.test(u));
    const vids = [...document.querySelectorAll("video source, video")].map((v) => v.src || v.getAttribute("src")).filter((u) => u && /userupload/.test(u));
    const designer = document.querySelector(".shot-user-link, [data-shot-user], .shot-header__owner a, a[rel=contact]")?.textContent?.trim()
      || document.querySelector("meta[name='twitter:title']")?.content || "";
    const desc = document.querySelector(".shot-description-container, .formatted-text, [data-test=shot-description]")?.innerText?.slice(0, 600) || "";
    return { title: document.title, designer, desc, imgs: [...new Set(imgs.map((u) => u.replace(/\?.*$/, "")))], vids: [...new Set(vids)] };
  });
  out[i] = { href: c.href, ...info };
  console.log(i, info.title, "|", info.designer, "| imgs", info.imgs.length, "vids", info.vids.length);
  writeFileSync(outFile, JSON.stringify(out, null, 1));
}
await browser.close();
