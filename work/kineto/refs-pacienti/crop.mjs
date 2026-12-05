// Crops an image (source pixels) to a JPEG: node crop.mjs <in> <out> <x> <y> <w> <h>
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { extname } from "node:path";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const [src, out, x, y, w, h] = process.argv.slice(2);
const mime = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" }[extname(src).toLowerCase()];
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 4000, height: 4000 } });
await p.setContent(`<body style="margin:0"><img id="i" src="data:${mime};base64,${readFileSync(src).toString("base64")}"></body>`);
await p.waitForFunction(() => document.getElementById("i").complete);
await p.screenshot({ path: out, type: "jpeg", quality: 88, clip: { x: +x, y: +y, width: +w, height: +h } });
await b.close();
