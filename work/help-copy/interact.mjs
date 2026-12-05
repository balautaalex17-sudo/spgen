// Interaction checks for the Help copy and the new top bar. Usage: node interact.mjs <outDir> [base]
// Needs Playwright next to it (Edge channel). Prints one line per check and exits 1 if any fails.
import { chromium } from "playwright";
import fs from "node:fs";
const out = process.argv[2];
const base = process.argv[3] ?? "http://localhost:3217";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", args: ["--disable-gpu"] });
const ctx = await browser.newContext({ viewport: { width: 1536, height: 720 }, deviceScaleFactor: 1.25 });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
const results = [];
const check = (name, ok, info = "") => { results.push([ok, name, info]); console.log(`${ok ? "PASS" : "FAIL"} ${name}${info ? ` (${info})` : ""}`); };
const open = async (hash) => { await page.goto("about:blank"); await page.goto(`${base}/app#${hash}`, { waitUntil: "networkidle" }); await page.waitForTimeout(1200); };

// Start clean: no saved videos from earlier runs.
await open("overview");
await page.evaluate(() => new Promise((r) => { const q = indexedDB.deleteDatabase("lobby-help"); q.onsuccess = q.onerror = q.onblocked = () => r(); }));

// 1-3 top bar on Overview: four tabs, Help apart on the right as an outlined pill, divider before the account.
await open("overview");
const tabs = await page.$$eval('[data-ref="nav"] a', (as) => as.map((a) => a.textContent.trim()));
check("bar has Overview, Plan, Marketplace, Meet, Help", JSON.stringify(tabs) === JSON.stringify(["Overview", "Plan", "Marketplace", "Meet", "Help"]), tabs.join(","));
const helpOff = await page.$eval('[data-ref="nav-help"]', (a) => ({ cur: a.getAttribute("aria-current"), sh: getComputedStyle(a).boxShadow, x: a.getBoundingClientRect().x / (innerWidth / 1920) }));
check("Help is an outlined pill when closed", !helpOff.cur && helpOff.sh !== "none", `x ${Math.round(helpOff.x)}`);
check("Overview is the open tab", (await page.$eval('[data-ref="nav-on"]', (a) => a.textContent.trim())) === "Overview");

// 4 clicking Help opens the screen
await page.click('[data-ref="nav-help"]');
await page.waitForTimeout(800);
check("Help pill opens Help", (await page.$('[data-ref="help-thread"]')) !== null && (await page.$eval('[data-ref="nav-on"]', (a) => a.textContent.trim())) === "Help");
await page.screenshot({ path: `${out}/1-help.png` });

// 5 the screen fits his window with no scroll either way
const fit = await page.evaluate(() => { const s = document.querySelector(".h-dvh"); return [s.scrollHeight, s.clientHeight, s.scrollWidth, s.clientWidth]; });
check("no vertical or horizontal scroll", fit[0] <= fit[1] && fit[2] <= fit[3], fit.join(","));

// 6 a starter fills the composer and focuses it
await page.click('[data-ref="help-starter"] >> nth=2');
const st = await page.evaluate(() => ({ v: document.querySelector("#help-draft").value, f: document.activeElement?.id }));
check("starter fills and focuses the composer", st.v.startsWith("Pot să alerg") && st.f === "help-draft", st.v);

// 7 typing and sending adds a bubble and the sample note
await page.fill("#help-draft", "Test: pot urca scările acum?");
await page.click('[data-ref="help-send"]');
await page.waitForTimeout(500);
const bubbles = await page.$$eval('[data-ref="help-sent"]', (b) => b.map((x) => x.textContent));
check("send adds the message to the thread", bubbles.length === 1 && bubbles[0].includes("pot urca"), `${bubbles.length}`);
check("composer clears after send", (await page.inputValue("#help-draft")) === "");
check("note says the message stays here", (await page.textContent('[data-ref="help-note"]')).includes("demonstrativ"));
await page.screenshot({ path: `${out}/2-sent.png` });

// 8 Enter sends too; an empty draft sends nothing
await page.fill("#help-draft", "A doua întrebare");
await page.press("#help-draft", "Enter");
await page.waitForTimeout(300);
await page.click('[data-ref="help-send"]');
await page.waitForTimeout(300);
check("Enter sends, empty send does nothing", (await page.$$('[data-ref="help-sent"]')).length === 2);

// 9-10 Video picks a file, sending keeps it in IndexedDB, and it comes back after a reload
const webm = Buffer.from("1a45dfa39f4286810142f7810142f2810442f381084282847765626d4287810442858102", "hex");
await page.setInputFiles('input[type="file"]', { name: "set.webm", mimeType: "video/webm", buffer: webm });
await page.waitForTimeout(600);
check("Video shows the file as attached", (await page.$('[data-ref="help-attached"]')) !== null);
await page.fill("#help-draft", "Uite setul de azi");
await page.click('[data-ref="help-send"]');
await page.waitForTimeout(800);
check("video message shows a player", (await page.$$('[data-ref="help-sent"] video')).length === 1);
await open("help");
const back = await page.$$eval('[data-ref="help-sent"]', (b) => b.map((x) => x.textContent));
check("saved video is back after reload (typed text is not)", back.length === 1 && back[0].includes("Uite setul"), `${back.length}`);

// 11 links: phone, video call to Meet, Fă-l acum to the exercise
const links = await page.evaluate(() => [...document.querySelectorAll('[data-ref="help-irina"] a, [data-ref="help-do"]')].map((a) => a.getAttribute("href")));
check("call, video and Fă-l acum links", JSON.stringify(links) === JSON.stringify(["tel:+40700000000", "#meet", "/exercitiu/pod-fesier"]), links.join(" "));
const res = await page.request.get(`${base}/exercitiu/pod-fesier`);
check("/exercitiu/pod-fesier answers 200", res.status() === 200, String(res.status()));
await page.click('[data-ref="help-irina"] a[href="#meet"]');
await page.waitForTimeout(800);
check("video button opens Meet", (await page.$eval('[data-ref="nav-on"]', (a) => a.textContent.trim())) === "Meet");

// 12 keyboard focus is visible on a starter
await open("help");
await page.focus('[data-ref="help-starter"] >> nth=0');
await page.keyboard.press("Tab");
const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
check("keyboard focus shows an outline", ring !== "none", ring);

// 13 every other tab still renders under the new bar
for (const [hash, label] of [["plan", "Plan"], ["marketplace", "Marketplace"], ["meet", "Meet"]]) {
  await open(hash);
  const on = await page.$eval('[data-ref="nav-on"]', (a) => a.textContent.trim()).catch(() => "");
  check(`${label} tab opens under the bar`, on === label, on);
  await page.screenshot({ path: `${out}/tab-${hash}.png` });
}

check("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
process.exit(results.every((r) => r[0]) ? 0 : 1);
