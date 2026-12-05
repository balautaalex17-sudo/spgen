import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const sel = {
 "24256410":["code","patient-invite-link"],"26974116":["code","recently-registered"],"26916034":["code","untitled-invite-qr"],"25959729":["add-client","clovo-invite-member"],
 "25534774":["code","team-settings-invite"],"23994961":["code","share-project-qr"],
 "23494412":["list+detail","dental-patient-list"],"27548013":["list+detail","wellbeing-patient-list"],"27825851":["list+detail","dentify-directory"],"25737003":["list","inactive-clients"],
 "26395884":["list+detail","wellforma-trainer"],"13893280":["list","medicate-patient-cards"],"27711172":["list+detail","coachiq-client-credits"],"26662089":["list+detail","fitness-members"],
 "26642565":["add-client","add-participant"],"25299512":["add-client","add-client-modal"]};
const d = JSON.parse(fs.readFileSync("search.json"));
const b = await chromium.launch({ channel: "msedge" });
const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } });
const p = await ctx.newPage();
const out = []; let n = 1;
for (const [id, [screen, name]] of Object.entries(sel)) {
  const c = d.find(c => c.href && c.href.includes("/" + id + "-"));
  const big = c.img.replace(/resize=[^&]*/, "resize=1600x1200");
  const r = await ctx.request.get(big, { headers: { Referer: "https://dribbble.com/" } });
  const ct = r.headers()["content-type"] || ""; const ext = ct.includes("png") ? "png" : ct.includes("webp") ? "webp" : "jpg";
  const buf = await r.body();
  const file = `b-${String(n++).padStart(2, "0")}-${name}.${ext}`;
  fs.writeFileSync(file, buf);
  const url = "https://dribbble.com" + c.href;
  await p.goto(url, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(1500);
  const info = await p.evaluate(() => ({ t: document.querySelector("h1")?.textContent?.trim(), a: document.querySelector("a[rel=author], .shot-user-details a, [class*=display-name]")?.textContent?.trim() || document.querySelector("meta[name='twitter:creator'],meta[property='og:site_name']")?.content }));
  out.push({ file, title: info.t || c.title, designer: info.a || "unknown", screen, page_url: url, image_url: big, real_or_concept: "concept", what_it_shows: "", ct, size: buf.length });
  console.log(file, ct, buf.length, "|", info.t, "|", info.a);
}
fs.writeFileSync("manifest.json", JSON.stringify(out, null, 1));
await b.close();
