// Opens docs pages and prints status, title and the h1/h2 headings, to check a component's demo exists.
// Usage: node probe.mjs <url> [url...]
import { createRequire } from "node:module";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
for (const url of process.argv.slice(2)) {
  const page = await ctx.newPage();
  try {
    const r = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2500);
    const info = await page.evaluate(() => ({
      title: document.title,
      h: [...document.querySelectorAll("h1,h2,h3")].slice(0, 14).map((e) => e.tagName + ":" + e.textContent.trim().slice(0, 50)),
    }));
    console.log("\n##", url, r?.status(), "|", info.title, "\n  ", info.h.join(" | "));
  } catch (e) {
    console.log("\n##", url, "ERR", e.message.slice(0, 100));
  }
  await page.close();
}
await browser.close();
