// Contact sheet of the iPad screenshots in itunes/ipad.json (itunes/sheet.jpg), numbered by index.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const list = JSON.parse(readFileSync(new URL("./itunes/ipad.json", import.meta.url), "utf8"));
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const html = `<html><body style="margin:0;font:12px system-ui"><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;padding:5px;width:1390px">${list
  .map((c, i) => `<div><img src="${c.url.replace(/\/[^/]+$/, "/400x300bb.jpg")}" style="width:100%;display:block"><b>${i}</b> ${c.app.slice(0, 26)}</div>`).join("")}</div></body></html>`;
await page.setContent(html, { waitUntil: "load" });
await page.waitForTimeout(2500);
await page.screenshot({ path: new URL("./itunes/sheet.jpg", import.meta.url).pathname.slice(1), type: "jpeg", quality: 66, fullPage: true });
await browser.close();
