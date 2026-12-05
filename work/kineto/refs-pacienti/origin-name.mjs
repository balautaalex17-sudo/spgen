// Prints the registry name (data-slot=comp-NNN) of the Origin UI demo that contains a given text,
// so its source can be found in github.com/cosscom/ui for the licence check.
// Usage: node origin-name.mjs <page, e.g. notification> "<text in the demo>"
import { createRequire } from "node:module";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const [pageName = "notification", text = "Mary Palmer"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage();
await p.goto("https://coss.com/origin/" + pageName, { waitUntil: "domcontentloaded" });
await p.waitForTimeout(4000);
console.log(await p.evaluate((text) => {
  const el = [...document.querySelectorAll("[data-slot^=comp-]")].find((e) => e.innerText.includes(text));
  return el?.getAttribute("data-slot") ?? "not found";
}, text));
await b.close();
