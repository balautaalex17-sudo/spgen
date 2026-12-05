import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const ids = process.argv.slice(3);
const d = JSON.parse(fs.readFileSync("search.json"));
const items = ids.map(id => d.find(c => c.href && c.href.includes("/" + id + "-"))).filter(Boolean);
const html = `<body style="margin:0;background:#fff;font:12px sans-serif;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:1500px">` +
 items.map(c => `<div><img src="file:///C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/kineto/refs-pacienti/scout-b/thumbs/${c.href.match(/[0-9]+/)[0]}.${fs.existsSync("thumbs/"+c.href.match(/[0-9]+/)[0]+".png")?"png":"jpg"}" style="width:100%;height:340px;object-fit:contain;background:#eee"><b>${c.href.match(/\d+/)[0]}</b> ${(c.title||"").slice(0,60)}</div>`).join("") + `</body>`;
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1500, height: 900 } });
fs.writeFileSync("sheet.html",html);await p.goto("file:///C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/kineto/refs-pacienti/scout-b/sheet.html"); await p.waitForTimeout(6000);
await p.screenshot({ path: process.argv[2], fullPage: true, type: "jpeg", quality: 75 });
await b.close();
