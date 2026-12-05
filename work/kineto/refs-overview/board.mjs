// Kineto Overview boards: references 1801-1820 and components 1851-1868.
// Writes docs/reviews/kineto-overview-refs-2026-12-05/index.html, serves it on port 3292 and captures every
// part (1100 CSS px wide, 4 cards a part) as JPEG into .../board/.
// Captions were written from the captures themselves (checked 2026-12-05), not from the scouts' notes.
// Usage: node work/kineto/refs-overview/board.mjs
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { extname, join } from "node:path";
import { REFS, COMPS, COMP_GROUPS, INTRO, COMP_INTRO } from "./board-data.mjs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");

const DIR = "C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/docs/reviews/kineto-overview-refs-2026-12-05";
const PORT = 3292;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const host = (u) => { try { return new URL(u).host.replace(/^www\./, ""); } catch { return u; } };

const refCard = (r) => `<figure class="c"><img src="${r.img}" alt="">
  <figcaption><b>${r.n}</b> <span class="name">${esc(r.name)}</span> <span class="kind ${r.shipped ? "real" : ""}">${esc(r.kind)}</span>
  <p>${esc(r.text)}</p><span class="src">${esc(host(r.page))}</span></figcaption></figure>`;
const compCard = (c) => `<figure class="c"><img src="${c.img}" alt="">
  <figcaption><b>${c.n}</b> <span class="name">${esc(c.name)}</span> <span class="kind ${c.drop ? "real" : ""}">${c.drop ? "drop in" : "read and port"}</span>
  <p>${esc(c.text)}</p><span class="src">${esc(c.licence)} · ${esc(host(c.docs))}${c.deps ? ` · needs ${esc(c.deps)}` : ""}</span></figcaption></figure>`;
const parts = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));
const range = (p) => (p.length > 1 ? `${p[0].n}-${p[p.length - 1].n}` : `${p[0].n}`);
const section = (title, list, key, card, one = false, lead = "") =>
  parts(list, one ? 3 : 4).map((p, i) => `<section class="part" data-part="${key}-${i + 1}">${i === 0 ? lead : ""}<h2>${title} <span>${range(p)}</span></h2><div class="g${one ? " one" : ""}">${p.map(card).join("")}</div></section>`).join("");

const html = `<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>Kineto Overview refs 2026-12-05</title><style>
  body{margin:0;background:#e9e7e8;font:15px/1.45 "Instrument Sans",system-ui,sans-serif;color:#15191c}
  .part{width:1100px;box-sizing:border-box;padding:24px 26px 28px;background:#f9f7f8;margin-bottom:12px}
  h1{margin:0 0 8px;font-size:28px;line-height:1.2} h2{margin:0 0 14px;font-size:22px} h2 span{color:#56595d;font-weight:500}
  .intro{margin-bottom:22px} .intro p{margin:0 0 8px;color:#2b2f33;max-width:1000px}
  .g{display:grid;grid-template-columns:1fr 1fr;gap:18px} .g.one{grid-template-columns:1fr} .g.one .c img{max-height:400px;background:#fff}
  .c{margin:0;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 1px 3px rgb(20 24 28/.06),0 6px 16px -10px rgb(20 24 28/.18)}
  .c img{display:block;width:100%;height:auto;max-height:440px;object-fit:contain;background:#eceaeb}
  figcaption{padding:12px 16px 14px} figcaption b{font-size:20px;margin-right:2px} .name{font-weight:600}
  .kind{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:#eceaeb;color:#3b3f43;font-size:12.5px;font-weight:500;vertical-align:2px}
  .kind.real{background:#fcf23b;color:#15191c}
  figcaption p{margin:6px 0 0;font-size:14.5px} .src{display:block;margin-top:6px;font-size:12.5px;color:#56595d}
</style></head><body>
${section("References", REFS, "refs", refCard, false, `<div class="intro"><h1>Kineto Overview: references 1801-1820</h1>${INTRO.map((p) => `<p>${p}</p>`).join("")}</div>`)}
${COMP_GROUPS.map(([title, a, b], gi) => section(title, COMPS.filter((c) => c.n >= a && c.n <= b), `comps${gi + 1}`, compCard, true, gi === 0 ? `<div class="intro"><h1>Kineto Overview: components 1851-${COMPS.at(-1).n}</h1>${COMP_INTRO.map((p) => `<p>${p}</p>`).join("")}</div>` : "")).join("")}
</body></html>`;
writeFileSync(join(DIR, "index.html"), html);

// Serve the folder over http (the browser pane opens local html as data: URLs, which breaks relative images).
const types = { ".html": "text/html; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png" };
const server = createServer((req, res) => {
  let p = join(DIR, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (p.endsWith("\\") || p.endsWith("/") || p === DIR) p = join(DIR, "index.html");
  if (!p.startsWith(DIR.replace(/\//g, "\\")) && !p.startsWith(DIR)) return res.writeHead(403).end();
  if (!existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(p)] ?? "application/octet-stream" }).end(readFileSync(p));
}).listen(PORT);

mkdirSync(join(DIR, "board"), { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 1.5 });
await page.goto(`http://localhost:${PORT}/index.html`, { waitUntil: "load" });
await page.waitForTimeout(1500);
const broken = await page.$$eval("img", (els) => els.filter((e) => !e.naturalWidth).map((e) => e.getAttribute("src")));
if (broken.length) console.log("BROKEN IMAGES", broken);
const keys = await page.$$eval("[data-part]", (els) => els.map((e) => e.dataset.part));
let i = 0;
for (const k of keys) {
  i++;
  const file = join(DIR, "board", `${String(i).padStart(2, "0")}-${k}.jpg`);
  await page.locator(`[data-part="${k}"]`).screenshot({ path: file, type: "jpeg", quality: 84 });
  console.log("part", i, k);
}
await browser.close();
server.close();
