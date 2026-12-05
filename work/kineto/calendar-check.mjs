// Scripted checks of the kineto Calendar (/terapeut): chips retarget the right card, the start button and room
// link (Meet was folded in on 2026-12-05), the send button, past and empty sessions, month arrows (November has
// 6 rows), Azi, tabs and the patient page. Dev server on 3217.
// Usage: node work/kineto/calendar-check.mjs [outDir]
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire(new URL("../meeting-check/package.json", import.meta.url));
const { chromium } = require("playwright");
const OUT = process.argv[2] ?? "docs/reviews/kineto-2026-12-05/calendar";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });
const page = await (await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 })).newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
const results = [];
const ok = (name, pass, got) => results.push(`${pass ? "PASS" : "FAIL"} ${name}${pass ? "" : `: ${got}`}`);
const card = () => page.locator('[data-ref="session"]').innerText();

// Seats come only from /api/groups (no invented participants since 2026-12-05): stub a few bookings so the list
// layout, the send button and the past state are still tested. These test names never reach the app's data.
const testPeople = (n) => Array.from({ length: n }, (_, i) => ({ name: `Pacient de test ${i + 1}` }));
const PEOPLE = { l1: testPeople(8), l2: testPeople(6), l4: testPeople(1) };
await page.route("**/api/groups", (r) => r.fulfill({ json: { mine: [], counts: Object.fromEntries(Object.entries(PEOPLE).map(([k, v]) => [k, v.length])), people: PEOPLE } }));

await page.goto("http://localhost:3217/terapeut", { waitUntil: "load", timeout: 120000 });
await page.waitForSelector('[data-ref="kineto-calendar"]', { timeout: 60000 });
await page.waitForTimeout(1500);

let t = await card();
ok("default card is today's 18:00", /URMĂTOAREA · AZI LA 18:00/i.test(t) && /6 din 8 locuri/.test(t), t.slice(0, 80));
ok("default lists 4 patients + 2 more", (await page.locator('[data-ref="session"] li').count()) === 5 && /și încă 2 pacienți/.test(t), await page.locator('[data-ref="session"] li').count());
ok("today's session can be started", (await page.getAttribute('[data-ref="start-meeting"]', "href")) === "/meeting/rehab-test-01?join=1", "");
ok("room link top right", /\/meeting\/rehab-test-01$/.test(await page.locator('[data-ref="room-link"]').innerText()), await page.locator('[data-ref="room-link"]').innerText());
ok("no Meet tab", (await page.locator('[data-ref="nav-meet"]').count()) === 0, "");
// The card's list ends above its buttons; the room link stays clear of the title and of the session card.
const gaps = await page.evaluate(() => {
  const r = (s) => document.querySelector(s).getBoundingClientRect();
  const lis = [...document.querySelectorAll('[data-ref="session"] li')];
  const room = r('[data-ref="room"]');
  return { list: r('[data-ref="start-meeting"]').top - lis[lis.length - 1].getBoundingClientRect().bottom, title: room.left - r('[data-ref="calendar-lead"] h1').right, card: r('[data-ref="session"]').left - room.right };
});
// Rows are 56 tall around 40 px avatars, so 12 px between boxes shows as about 25 on screen.
ok("buttons clear of the list", gaps.list >= 12, JSON.stringify(gaps));
ok("room link clear of title and card", gaps.title > 40 && gaps.card > 20, JSON.stringify(gaps));
await page.screenshot({ path: `${OUT}/calendar-start.jpg`, type: "jpeg", quality: 85 });
ok("subtitle counts December", /11 ședințe, 15 locuri rezervate/.test(await page.locator('[data-ref="calendar-lead"]').innerText()), await page.locator('[data-ref="calendar-lead"]').innerText());
ok("Calendar tab is open", (await page.locator('[data-ref="nav-on"]').innerText()).includes("Calendar"), await page.locator('[data-ref="nav-on"]').innerText());

await page.click('[data-session="l4"]');
t = await card();
ok("12 Dec chip retargets", /SÂMBĂTĂ, 12 DECEMBRIE · 10:00/i.test(t) && /1 din 8/.test(t), t.slice(0, 80));
ok("only today's session has the start button", (await page.locator('[data-ref="start-meeting"]').count()) === 0, "");
ok("chip pressed state", (await page.getAttribute('[data-session="l4"]', "aria-pressed")) === "true", "");
await page.click('[data-ref="send-link"]');
t = await card();
ok("send link marks it", /Marcat ca trimis/.test(t) && /emailul nu pleacă încă/.test(t), t.slice(-120));
await page.screenshot({ path: `${OUT}/calendar-sent.jpg`, type: "jpeg", quality: 85 });

await page.click('[data-session="l1"]');
t = await card();
ok("past full session: 5 rows + more", (await page.locator('[data-ref="session"] li').count()) === 6 && /și încă 3 pacienți/.test(t), t);
ok("past session shows held", /Ținută, au venit 8/.test(t) && !(await page.locator('[data-ref="send-link"]').count()), t.slice(-80));

await page.click('[data-session="k6"]');
t = await card();
ok("empty session", /Niciun loc rezervat încă/.test(t) && !(await page.locator('[data-ref="send-link"]').count()), t);

await page.click('button[aria-label="Luna trecută"]');
await page.waitForTimeout(300);
ok("November has 6 rows", (await page.locator("[data-day]").count()) === 42, await page.locator("[data-day]").count());
ok("November subtitle", /Noiembrie 2026\s+o ședință, 0 locuri rezervate/.test(await page.locator('[data-ref="calendar-lead"]').innerText()),await page.locator('[data-ref="calendar-lead"]').innerText());
const spillNov = await page.$$eval("[data-day] button", (bs) => bs.filter((b) => { const c = b.parentElement.getBoundingClientRect(), r = b.getBoundingClientRect(); return r.bottom > c.bottom + 1; }).length);
ok("November chips fit their cells", spillNov === 0, spillNov);
await page.click('[data-day="2026-12-05"] button[aria-label^="Încă"]');
ok("+1 opens the hidden session", /Spate: zona lombară/.test(await card()) || /AZI LA 18:00/i.test(await card()), (await card()).slice(0, 60));
await page.screenshot({ path: `${OUT}/calendar-november.jpg`, type: "jpeg", quality: 85 });
await page.click('button[aria-label="Luna viitoare"]');
await page.click('button[aria-label="Luna viitoare"]');
ok("January empty", /nicio ședință încă/.test(await page.locator('[data-ref="calendar-lead"]').innerText()), "");
await page.click("text=Azi");
t = await card();
ok("Azi returns to December and today", (await page.locator("[data-day]").count()) === 35 && /AZI LA 18:00/i.test(t), t.slice(0, 60));

// Every chip in the month fits inside its day cell.
const spill = await page.$$eval("[data-session]", (bs) => bs.filter((b) => { const c = b.parentElement.getBoundingClientRect(), r = b.getBoundingClientRect(); return r.bottom > c.bottom + 1 || r.right > c.right + 1; }).map((b) => b.dataset.session));
ok("chips fit their cells", spill.length === 0, spill.join(","));
// Text clipping inside chips.
const clipped = await page.$$eval("[data-session]", (bs) => bs.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.dataset.session));
ok("chip text not clipped", clipped.length === 0, clipped.join(","));

// Keyboard: Tab reaches a chip and Enter selects it.
await page.focus('[data-session="l3"]');
await page.keyboard.press("Enter");
ok("keyboard selects", /19:00/.test(await card()), "");

// Tabs and the moved patient page.
await page.click('[data-ref="nav-pacienti"]');
await page.waitForTimeout(300);
// Pacienți has its own check since its table landed (work/kineto/refs-pacienti/pacienti-check.mjs).
ok("Pacienți tab opens", (await page.locator('[data-ref="nav-on"]').innerText()).includes("Pacienți"), await page.locator('[data-ref="nav-on"]').innerText());
await page.click('[data-ref="nav-chat"]');
await page.waitForTimeout(300);
ok("Chat pill opens chat", (await page.locator('[data-ref="nav-on"]').innerText()).includes("Chat"), "");
await page.click('[data-ref="account"] button');
const menu = await page.locator('[role="menu"]').innerText();
ok("trainer menu has no body data", !/corporale/.test(menu), menu);
await page.goto("http://localhost:3217/terapeut/pacient/elena", { waitUntil: "load" });
await page.waitForTimeout(2500);
ok("patient page renders Elena", /Elena/.test(await page.locator("body").innerText()), "");
const before404 = errors.length;
const r404 = await page.goto("http://localhost:3217/terapeut/pacient/nimeni", { waitUntil: "load" });
ok("unknown patient is 404", r404.status() === 404, r404.status());

ok("no page errors", errors.slice(0, before404).filter((e) => !/Download the React DevTools|favicon/.test(e)).length === 0, errors.join(" | "));
console.log(results.join("\n"));
await browser.close();
