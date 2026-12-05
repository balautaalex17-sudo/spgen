// Pacienți boards: references 1901-1920 and components 1951-1970.
// Reads refs.json and comps.json (captions written from the captures themselves), writes
// docs/reviews/kineto-pacienti-refs-2026-12-05/index.html, serves it on localhost:3293 and captures every
// part as a 1100 px wide JPEG into .../board/.
// Usage: node work/kineto/refs-pacienti/board.mjs
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const DIR = join(HERE, "../../../docs/reviews/kineto-pacienti-refs-2026-12-05");
const read = (f) => JSON.parse(readFileSync(join(HERE, f), "utf8").replace(/^\uFEFF/, ""));
const refs = read("refs.json");
const comps = read("comps.json");

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const host = (u) => { try { return new URL(u).host.replace(/^www\./, ""); } catch { return u; } };
const card = (r, folder) => `<figure class="c"><div class="im"><img src="${folder}/${encodeURI(r.file)}" alt=""></div>
  <figcaption><b>${r.n}</b> ${esc(r.text)}<span class="src">${esc(r.kind)}${r.url ? ` · <a href="${esc(r.url)}">${esc(host(r.url))}</a>` : ""}</span></figcaption></figure>`;
const chunk = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));

function board(key, title, intro, groups, folder) {
  // groups: [{ title, items }]; 4 cards per part, filled across groups so no part is half empty;
  // each part names the groups it holds and repeats the board title so it reads alone.
  const flat = groups.flatMap((g) => g.items.map((r) => ({ ...r, g: g.title })));
  title = `${title} ${flat[0].n}-${flat[flat.length - 1].n}`;
  const parts = [];
  let cur = [];
  for (let i = 0; i < flat.length; i++) {
    cur.push(flat[i]);
    if (cur.length === 4 || i === flat.length - 1) {
      // Don't end a part on one lone card of a group that goes on in the next part.
      const last = cur[cur.length - 1], prev = cur[cur.length - 2], next = flat[i + 1];
      if (next && prev && prev.g !== last.g && next.g === last.g) { cur.pop(); i--; }
      parts.push(cur);
      cur = [];
    }
  }
  return parts.map((items, i) => {
    const runs = [];
    for (const r of items) {
      const last = runs[runs.length - 1];
      if (last && last.g === r.g) last.items.push(r); else runs.push({ g: r.g, items: [r] });
    }
    return `<section class="part" data-part="${key}-${i + 1}">
    <div class="top"><span>${esc(title)}</span><span>${i + 1} / ${parts.length}</span></div>
    ${i === 0 ? `<p class="intro">${intro}</p>` : ""}
    ${runs.map((run) => `<h2>${esc(run.g)}</h2><div class="g">${run.items.map((r) => card(r, folder)).join("")}</div>`).join("")}</section>`;
  }).join("\n");
}

const html = `<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>Pacienți refs 2026-12-05</title><style>
  body{margin:0;background:#f4f3f4;font:15px/1.45 "Instrument Sans",system-ui,sans-serif;color:#15191c}
  .part{width:1100px;box-sizing:border-box;padding:22px 28px 30px;background:#f9f7f8}
  .top{display:flex;justify-content:space-between;font-size:13px;color:#56595d;margin-bottom:10px}
  .intro{margin:0 0 16px;font-size:16px;color:#15191c} h2{margin:0 0 12px;font-size:22px}
  .g{display:grid;grid-template-columns:1fr 1fr;gap:20px} .g + h2{margin-top:24px}
  .c{margin:0;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 1px 3px rgb(20 24 28/.05),0 8px 20px -10px rgb(20 24 28/.15)}
  .im{height:330px;background:#eceaeb;display:flex;align-items:center;justify-content:center}
  .im img{max-width:100%;max-height:100%;display:block}
  figcaption{padding:12px 16px 16px} figcaption b{font-size:18px;margin-right:4px}
  .src{display:block;margin-top:6px;font-size:13px;color:#56595d} .src a{color:#56595d}
</style></head><body>
${board("refs", "Pacienți · referințe", refs.intro, refs.groups, "refs")}
${board("comps", "Pacienți · componente", comps.intro, comps.groups, "components")}
</body></html>`;
writeFileSync(join(DIR, "index.html"), html);

// Serve over http (the browser pane opens local html as data: URLs, which breaks relative images).
const types = { ".html": "text/html; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif" };
const server = createServer((req, res) => {
  let p = join(DIR, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (p.endsWith("\\") || p.endsWith("/")) p = join(p, "index.html");
  if (!p.startsWith(DIR) || !existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(p)] ?? "application/octet-stream" }).end(readFileSync(p));
}).listen(3293);

rmSync(join(DIR, "board"), { recursive: true, force: true });
mkdirSync(join(DIR, "board"), { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 1 });
await page.goto("http://localhost:3293/index.html", { waitUntil: "load" });
await page.waitForTimeout(1500);
const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => !i.naturalWidth).map((i) => i.getAttribute("src")));
if (broken.length) console.log("BROKEN IMAGES:", broken);
for (const k of await page.$$eval("[data-part]", (els) => els.map((e) => e.dataset.part))) {
  await page.locator(`[data-part="${k}"]`).screenshot({ path: join(DIR, "board", `${k}.jpg`), type: "jpeg", quality: 85 });
  console.log("part", k);
}
await browser.close();
server.close();
