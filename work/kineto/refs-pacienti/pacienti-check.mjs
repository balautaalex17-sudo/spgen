// Checks the built Pacienți tab (/terapeut#pacienti, mock 2003 table without the code) at Alex's size and captures it.
// Usage (dev server on 3217): node work/kineto/refs-pacienti/pacienti-check.mjs
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const OUT = fileURLToPath(new URL("../../../docs/reviews/kineto-pacienti-refs-2026-12-05/built/", import.meta.url));
mkdirSync(OUT, { recursive: true });
const BASE = "http://localhost:3217";

const results = [];
const check = (name, ok, info = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${info ? `: ${info}` : ""}`);
};

const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
const bad = [];
page.on("response", (r) => r.status() >= 400 && bad.push(`${r.status()} ${new URL(r.url()).pathname}`));

await page.goto(`${BASE}/terapeut#pacienti`, { waitUntil: "load", timeout: 120000 });
await page.waitForSelector("[data-ref=patient-row]", { timeout: 60000 });
await page.evaluate(() => document.querySelectorAll("nextjs-portal").forEach((e) => e.remove()));
await page.waitForTimeout(1000);

const rows = page.locator("[data-ref=patient-row]");
const names = async () => (await rows.allInnerTexts()).map((t) => t.split("\n").slice(1, 3).join(" "));
check("8 rows", (await rows.count()) === 8);
check("4 rows open a file", (await page.locator("[data-ref=patient-row][role=link]").count()) === 4);
const lead = await page.locator("[data-ref=pacienti-table]").innerText();
check("no subtitle under the title", (await page.locator("[data-ref=pacienti-lead] p").count()) === 0);
check("sample label in the toolbar", /date demonstrative/.test(lead));
check("no code anywhere", !/482|codul|Copiază/i.test(await page.locator("[data-ref=kineto-pacienti]").innerText()));
const first = await rows.first().innerText();
check("newest first, today in bold", /Barbu/.test(first) && /azi, 15:20/.test(first), first.replace(/\s+/g, " "));

const spill = await page.evaluate(() => [...document.querySelectorAll("[data-ref=kineto-pacienti] span, [data-ref=kineto-pacienti] p")]
  .filter((e) => !e.classList.contains("sr-only") && !e.classList.contains("truncate") && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1)
  .map((e) => e.textContent.trim().slice(0, 40)));
check("no text spills", spill.length === 0, spill.join(" | "));
const trunc = await page.evaluate(() => [...document.querySelectorAll("[data-ref=patient-row] .truncate")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
check("no cell cut off", trunc.length === 0, trunc.join(" | "));
const geo = await page.evaluate(() => {
  const r = (s) => document.querySelector(s).getBoundingClientRect();
  const last = [...document.querySelectorAll("[data-ref=patient-row]")].pop().getBoundingClientRect();
  return { lastRow: last.bottom, table: r("[data-ref=pacienti-table]").bottom, vh: innerHeight };
});
check("rows stay inside the card", geo.lastRow <= geo.table, `${geo.lastRow.toFixed(1)} <= ${geo.table.toFixed(1)}`);
check("fits the 716 window", geo.table <= geo.vh, `${geo.table.toFixed(1)}`);
await page.screenshot({ path: `${OUT}2003-built.jpg`, type: "jpeg", quality: 90 });

const search = page.locator("[data-ref=pacienti-search] input");
await search.fill("ligament");
check("search 'ligament' finds 2", (await rows.count()) === 2, (await names()).join(", "));
await search.fill("umar");
check("search 'umar' finds the shoulders", (await rows.count()) === 2);
await search.fill("zzz");
check("no match says so", (await rows.count()) === 0 && (await page.locator("[data-ref=pacienti-empty]").isVisible()));
await search.fill("");

await page.locator("[data-ref=zone-filter]").click();
check("zone menu opens", await page.locator("[data-ref=zone-menu]").isVisible());
await page.screenshot({ path: `${OUT}2003-zone-menu.jpg`, type: "jpeg", quality: 80 });
await page.locator("[data-ref=zone-menu] button", { hasText: "Genunchi" }).click();
check("zone Genunchi shows 3", (await rows.count()) === 3 && /Genunchi/.test(await page.locator("[data-ref=zone-filter]").innerText()));
await page.locator("[data-ref=zone-clear]").click();
check("clearing the zone shows 8", (await rows.count()) === 8);

await page.locator("[data-ref=order]").click();
check("order flips: oldest first", /Ene/.test(await rows.first().innerText()));
await page.locator("[data-ref=order]").click();
check("order back: newest first", /Barbu/.test(await rows.first().innerText()));

await search.focus();
await page.keyboard.press("Tab");
check("Tab goes on to the zone filter", (await page.evaluate(() => document.activeElement?.getAttribute("data-ref"))) === "zone-filter");
await page.locator("[data-ref=patient-row][role=link]").first().focus();
await page.keyboard.press("Enter");
await page.waitForURL(/\/terapeut\/pacient\//, { timeout: 60000 });
check("Enter on a row opens the file", /\/terapeut\/pacient\/(ana|andrei|elena|mihai)$/.test(page.url()), page.url());

// Signed out, /api/auth/me and /api/groups answer 401 (the account menu and the group seats ask them); anything else is a real error.
const real = bad.filter((b) => !["401 /api/auth/me", "401 /api/groups"].includes(b));
check("no failed requests but the signed-out 401s", real.length === 0, bad.join(", "));
check("no console errors", errors.filter((e) => !/status of 401/.test(e)).length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
