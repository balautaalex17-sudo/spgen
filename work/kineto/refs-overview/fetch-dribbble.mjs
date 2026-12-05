// Downloads the shortlisted Dribbble shots (indices into dribbble/kept.json) at 1600x1200 and makes
// 2-column review sheets (dribbble/review-N.jpg) to judge them at a readable size.
// Usage: node fetch-dribbble.mjs 0 7 23 ...
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { isBanned } from "./ban.mjs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");

const HERE = dirname(fileURLToPath(import.meta.url));
const D = join(HERE, "dribbble");
const FULL = join(D, "full");
mkdirSync(FULL, { recursive: true });
const kept = JSON.parse(readFileSync(join(D, "kept.json"), "utf8"));
const idx = process.argv.slice(2).map(Number);
const list = [];
for (const i of idx) {
  const c = kept[i];
  const ban = isBanned({ name: c.title, page_url: c.href, image_url: c.img });
  if (ban) { console.log(i, "BANNED", ban, c.title); continue; }
  const url = c.img.replace(/\?.*$/, "") + "?resize=1600x1200&vertical=center";
  const file = join(FULL, `d-${i}.jpg`);
  if (!existsSync(file)) {
    const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } });
    if (!r.ok) { console.log(i, "HTTP", r.status); continue; }
    writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  }
  list.push({ i, ...c, full: url, file: `d-${i}.jpg` });
  console.log(i, "ok", c.title);
}
writeFileSync(join(D, "short.json"), JSON.stringify(list, null, 1));

const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const PER = 6;
for (let s = 0; s * PER < list.length; s++) {
  const chunk = list.slice(s * PER, s * PER + PER);
  const html = `<html><body style="margin:0;background:#fff;font:15px system-ui"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px;width:1384px">${chunk
    .map((c) => `<div><img src="file:///${FULL.replace(/\\/g, "/")}/${c.file}" style="width:100%;display:block"><div><b>${c.i}</b> ${c.title.replace(/</g, "")}</div></div>`)
    .join("")}</div></body></html>`;
  const tmp = join(D, `review-${s}.html`);
  writeFileSync(tmp, html);
  await page.goto("file:///" + tmp.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(D, `review-${s}.jpg`), type: "jpeg", quality: 70, fullPage: true });
  console.log("sheet", s);
}
await browser.close();
