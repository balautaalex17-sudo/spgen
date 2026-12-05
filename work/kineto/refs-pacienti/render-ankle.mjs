// Renders the ankle's bone close-up from /dev/render-knee (view "glezna") and writes it, cropped to its visible
// pixels plus 6 px like work/goal/crop_bones.py, to public/renders/glezna-bones.png. The crop runs in the page
// (canvas) so no Python is needed. Usage (dev server on 3217): node work/kineto/refs-pacienti/render-ankle.mjs [outFile]
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const out = process.argv[2] ?? fileURLToPath(new URL("../../../public/renders/glezna-bones.png", import.meta.url));

const browser = await chromium.launch({ channel: "msedge", args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 500 }, deviceScaleFactor: 2 });
await page.goto("http://localhost:3217/dev/render-knee", { waitUntil: "load", timeout: 120000 });
await page.addStyleTag({ content: "html,body{background:transparent!important} nextjs-portal{display:none!important}" });
await page.waitForTimeout(7000);
const raw = await page.locator("[data-testid=glezna]").screenshot({ omitBackground: true });
const png = await page.evaluate(async (b64) => {
  const img = new Image();
  img.src = `data:image/png;base64,${b64}`;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const a = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (a[(y * c.width + x) * 4 + 3] > 8) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) return null;
  const m = 6;
  x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(c.width, x1 + m); y1 = Math.min(c.height, y1 + m);
  const o = document.createElement("canvas");
  o.width = x1 - x0;
  o.height = y1 - y0;
  o.getContext("2d").drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return { url: o.toDataURL("image/png"), w: o.width, h: o.height, raw: [c.width, c.height] };
}, raw.toString("base64"));
await browser.close();
if (!png) throw new Error("the ankle render is empty");
writeFileSync(out, Buffer.from(png.url.split(",")[1], "base64"));
console.log("wrote", out, png.w, "x", png.h, "from", png.raw.join(" x "));
