// Re-downloads each picked shipped image from its image_url, compares it with the scout's file, and checks the
// image's file name appears in its page_url (raw HTML first, then the rendered page in Edge).
// Usage: node verify-shipped.mjs s-09 s-05 ...
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { isBanned } from "./ban.mjs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const items = readFileSync(join(HERE, "shipped/items.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const want = process.argv.slice(2);
const sha = (b) => createHash("sha1").update(b).digest("hex").slice(0, 12);
let browser;
const out = [];
for (const id of want) {
  const r = items.find((x) => x.id === id);
  if (!r) { console.log(id, "missing"); continue; }
  const ban = isBanned({ name: r.product, page_url: r.page_url, image_url: r.image_url });
  const local = readFileSync(join(HERE, "shipped", r.file));
  let remote = null, status = 0;
  try { const res = await fetch(r.image_url, { headers: { "user-agent": "Mozilla/5.0" } }); status = res.status; if (res.ok) remote = Buffer.from(await res.arrayBuffer()); } catch (e) { status = String(e.message).slice(0, 40); }
  const same = remote ? sha(remote) === sha(local) : false;
  const key = decodeURIComponent(new URL(r.image_url).pathname.split("/").pop()).replace(/\.(png|jpe?g|webp|gif)$/i, "");
  let onPage = false, how = "";
  try {
    const html = await (await fetch(r.page_url, { headers: { "user-agent": "Mozilla/5.0" } })).text();
    if (html.includes(key)) { onPage = true; how = "html"; }
  } catch {}
  if (!onPage) {
    browser ??= await chromium.launch({ channel: "msedge" });
    const page = await browser.newPage();
    try {
      await page.goto(r.page_url, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForTimeout(3500);
      const srcs = await page.$$eval("img", (els) => els.map((e) => e.currentSrc || e.src).join("\n"));
      if (srcs.includes(key) || (await page.content()).includes(key)) { onPage = true; how = "rendered"; }
    } catch (e) { how = "page error"; }
    await page.close();
  }
  const row = { id, product: r.product, ban, status, same_bytes: same, local: local.length, remote: remote?.length ?? 0, on_page: onPage, how, key };
  out.push(row);
  console.log(JSON.stringify(row));
}
writeFileSync(join(HERE, "shipped/verified.json"), JSON.stringify(out, null, 1));
await browser?.close();
