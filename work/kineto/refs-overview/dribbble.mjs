// Dribbble search, signed out: collects shot cards for each query, drops banned shots, writes dribbble/cards.json
// and a numbered contact sheet (dribbble/sheet-N.jpg) to pick from.
// Usage: node dribbble.mjs
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { isBanned } from "./ban.mjs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "dribbble");
mkdirSync(OUT, { recursive: true });
const QUERIES = process.argv.slice(2).length ? process.argv.slice(2) : [
  "coach dashboard clients", "trainer dashboard", "personal trainer dashboard", "therapist dashboard",
  "physiotherapy dashboard", "patient monitoring dashboard", "remote patient monitoring", "client progress dashboard",
  "athlete monitoring dashboard", "coaching platform dashboard", "care team dashboard", "rehabilitation dashboard",
];

const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const seen = new Map();
for (const q of QUERIES) {
  await page.goto(`https://dribbble.com/search/${encodeURIComponent(q)}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(2500);
  for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, 2500); await page.waitForTimeout(900); }
  const cards = await page.$$eval("[id^=screenshot-]", (els) => els.map((el) => {
    const a = el.querySelector("a.shot-thumbnail-link, a[href*='/shots/']");
    const img = el.querySelector("img");
    const srcset = img?.getAttribute("srcset") || img?.getAttribute("data-srcset") || "";
    const src = (srcset.split(",").map((s) => s.trim().split(" ")[0]).filter(Boolean).pop()) || img?.src || "";
    const title = el.querySelector(".shot-title, [class*=title]")?.textContent?.trim() || a?.textContent?.trim() || img?.alt || "";
    const video = !!el.querySelector("video, [data-video-teaser-small], .video-play-icon, [class*=video]");
    return { id: el.id.replace("screenshot-", ""), href: a?.href || "", img: src, title, video };
  }));
  let added = 0;
  for (const c of cards) {
    if (!c.id || seen.has(c.id)) continue;
    const ban = isBanned({ name: c.title, page_url: c.href, image_url: c.img });
    seen.set(c.id, { ...c, q, ban });
    added++;
  }
  console.log(q, "cards", cards.length, "new", added);
}
const all = [...seen.values()];
writeFileSync(join(OUT, "cards.json"), JSON.stringify(all, null, 1));
const ok = all.filter((c) => !c.ban && c.img);
console.log("total", all.length, "banned", all.filter((c) => c.ban).length, "kept", ok.length);

// Contact sheet: 6 columns, numbered by index in `ok`.
const thumb = (u) => u.replace(/\?.*$/, "") + "?resize=400x300&vertical=center";
const PER = 36;
for (let s = 0; s * PER < ok.length; s++) {
  const chunk = ok.slice(s * PER, s * PER + PER);
  const html = `<html><body style="margin:0;background:#fff;font:13px system-ui"><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:6px;width:1400px">${chunk
    .map((c, i) => `<div><img src="${thumb(c.img)}" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block"><div style="height:32px;overflow:hidden"><b>${s * PER + i}</b> ${c.title.replace(/</g, "")}</div></div>`)
    .join("")}</div></body></html>`;
  await page.setContent(html, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: join(OUT, `sheet-${s}.jpg`), type: "jpeg", quality: 68, fullPage: true });
}
writeFileSync(join(OUT, "kept.json"), JSON.stringify(ok, null, 1));
await browser.close();
