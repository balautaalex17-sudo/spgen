import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const d = JSON.parse(fs.readFileSync("search.json"));
const b = await chromium.launch({ channel: "msedge" });
const ctx = await b.newContext();
const ids = process.argv.slice(2);
for (const id of ids) {
  const c = d.find(c => c.href && c.href.includes("/" + id + "-")); if (!c) { console.log("nf", id); continue; }
  const r = await ctx.request.get(c.img, { headers: { Referer: "https://dribbble.com/" } });
  if (r.ok()) fs.writeFileSync(`thumbs/${id}.${(r.headers()["content-type"]||"").includes("png")?"png":"jpg"}`, await r.body()); else console.log("fail", id, r.status());
}
await b.close();
