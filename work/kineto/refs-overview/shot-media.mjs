// For each shot in dribbble/pages.json, keeps the images uploaded together with the card image
// (upload ids within 5000 of the card's), downloads them small and makes one sheet per shot
// (dribbble/media-<i>.jpg) so the flat, straight-on screens can be picked.
// Usage: node shot-media.mjs 32 158 ...
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const kept = JSON.parse(readFileSync(join(HERE, "dribbble/kept.json"), "utf8"));
const pages = JSON.parse(readFileSync(join(HERE, "dribbble/pages.json"), "utf8"));
const uid = (u) => Number((u.match(/userupload\/(\d+)/) || [])[1] || 0);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const media = {};
for (const i of process.argv.slice(2).map(Number)) {
  const U = uid(kept[i].img);
  const own = pages[i].imgs.filter((u) => Math.abs(uid(u) - U) < 5000);
  media[i] = own;
  const html = `<html><body style="margin:0;font:14px system-ui"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:6px;width:1388px">${own
    .map((u, k) => `<div><img src="${u}?resize=600x450" style="width:100%;display:block"><b>${i}.${k}</b> ${uid(u)}</div>`).join("")}</div></body></html>`;
  await page.setContent(html, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: join(HERE, `dribbble/media-${i}.jpg`), type: "jpeg", quality: 62, fullPage: true });
  console.log(i, own.length);
}
writeFileSync(join(HERE, "dribbble/media.json"), JSON.stringify(media, null, 1));
await browser.close();
