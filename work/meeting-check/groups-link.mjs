// The patient's Meet tab and the kineto Calendar share their group sessions (src/lib/data/groups.ts) and seats
// (/api/groups, public.group_seats); there are no invented participants, so every seat is a booking. Two "devices":
// the patient on localhost, the physio on p1.localhost. The two /api/groups endpoints are stubbed here by one
// in-memory "table", so this proves the browser side (a booking shows on both accounts, survives a reload, same
// clock on both), not Supabase; the SQL is checked separately. A third device uses the real dev server signed out
// (401): the in-tab behaviour.
// Needs the dev server on 3217. Run from this folder: node groups-link.mjs
import { chromium } from "playwright";

const results = [];
const ok = (name, cond, info = "") => results.push(`${cond ? "PASS" : "FAIL"} ${name}${info ? `  (${info})` : ""}`);
const log = [];

// The stand-in for public.group_seats and the two functions.
const seats = []; // { session, user, name }
const PATIENT = { id: "p-1", name: "Ana Pacient" };
const counts = () => seats.reduce((c, s) => ((c[s.session] = (c[s.session] ?? 0) + 1), c), {});
const mine = () => seats.filter((s) => s.user === PATIENT.id).map((s) => s.session);

const browser = await chromium.launch({ channel: "msedge" });

async function device(who, base, stub) {
  const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => log.push(`${who} pageerror: ${e.message.slice(0, 160)}`));
  if (stub === "patient") {
    await page.route("**/api/groups", (r) => r.fulfill({ json: { mine: mine(), counts: counts(), people: null } }));
    await page.route("**/api/groups/book", async (r) => {
      const { id } = r.request().postDataJSON();
      if (8 - (counts()[id] ?? 0) < 1) return r.fulfill({ status: 409, json: { error: { code: "session_full", message: "plin" } } });
      if (!mine().includes(id)) seats.push({ session: id, user: PATIENT.id, name: PATIENT.name });
      r.fulfill({ json: { mine: mine(), counts: counts(), people: null } });
    });
  }
  if (stub === "trainer") {
    await page.route("**/api/groups", (r) => {
      const people = {};
      for (const s of [...seats].reverse()) (people[s.session] ??= []).push({ name: s.name });
      r.fulfill({ json: { mine: [], counts: counts(), people } });
    });
  }
  return { page, base };
}

const text = (page, sel) => page.locator(sel).first().innerText().catch(() => "");
const flat = (t) => t.replace(/\s+/g, " ");

// ---- Physio: nobody booked anything yet ----
const k = await device("physio", "http://p1.localhost:3217", "trainer");
await k.page.goto(`${k.base}/terapeut#calendar`, { waitUntil: "load" });
await k.page.waitForSelector('[data-session="l3"]', { timeout: 60_000 });
let card = await text(k.page, '[data-ref="session"]');
ok("physio: today's 18:00 group is next, today", /azi la 18:00/i.test(card), card.split("\n")[0]);
ok("physio: no invented participants (0 of 8, empty list)", /0 din 8 locuri/.test(card) && /Niciun loc rezervat încă/.test(card), flat(card).slice(0, 160));
ok("physio: today's group can be started with nobody booked", (await k.page.locator('[data-ref="start-meeting"]').count()) === 1);
ok("physio: no send button with nobody booked", (await k.page.locator('[data-ref="send-link"]').count()) === 0);
const lead = await text(k.page, '[data-ref="calendar-lead"]');
ok("physio: month says 0 seats booked", /11 ședințe, 0 locuri rezervate/.test(lead), flat(lead));
await k.page.click('[data-session="l1"]');
card = await text(k.page, '[data-ref="session"]');
ok("physio: past group with nobody says so", /TRECUTĂ/i.test(card) && /Nu a rezervat nimeni/.test(card), flat(card).slice(-60));

// ---- Patient: same clock, nothing held, books two groups ----
const p = await device("patient", "http://localhost:3217", "patient");
await p.page.goto(`${p.base}/app#meet`, { waitUntil: "load" });
await p.page.waitForSelector('[data-ref="session-UMR-0812"]', { timeout: 60_000 });
await p.page.waitForTimeout(500);
ok("patient: no seat held before booking", (await p.page.locator('[data-ref="meet-enter"]').count()) === 0);
ok("patient: past group reads 'Încheiată'", /Încheiată/.test(await text(p.page, '[data-ref="session-GEN-0212"]')));
ok("patient: groups show 8 free seats", /8 locuri libere/.test(await text(p.page, '[data-ref="session-UMR-0812"]')));
await p.page.click('[data-ref="session-UMR-0812"] [data-ref="meet-book"]');
await p.page.waitForSelector('[data-ref="session-UMR-0812"] [data-ref="meet-enter"]', { timeout: 10_000 }).catch(() => {});
const booked = await text(p.page, '[data-ref="session-UMR-0812"]');
ok("patient: 'Liber' becomes 'Locul tău', 7 free", /Locul tău/.test(booked) && /7 locuri libere/.test(booked), flat(booked));
await p.page.click('[data-ref="session-GEN-0512"] [data-ref="meet-book"]');
await p.page.waitForSelector('[data-ref="session-GEN-0512"] [data-ref="meet-enter"]', { timeout: 10_000 }).catch(() => {});
ok("patient: both seats reached the server", JSON.stringify(mine().sort()) === '["l2","l3"]', JSON.stringify(seats));
const limit = flat(await text(p.page, '[data-ref="meet-limit"]')); // flex items: innerText breaks lines between them
ok("patient: month meter counts them (2 left of 4)", /0 făcute/.test(limit) && /2 rezervate/.test(limit) && /Mai poți rezerva 2 din 4/.test(limit), flat(limit));

// Camera check screen for today's group: same clock as the physio's, no invented faces.
await p.page.click('[data-ref="session-GEN-0512"] [data-ref="meet-enter"]');
const head = await text(p.page, 'section[aria-label="Ședința"]');
ok("patient: pre-join says today", /Azi · sâmbătă 5 decembrie · 18:00/i.test(head), head.split("\n")[0]);
ok("patient: pre-join says only them so far", /doar tu, deocamdată/.test(head), flat(head).slice(0, 200));
await p.page.click('[data-ref="meet-back"]');

// ---- Physio sees it (focus triggers the refresh the 15 s timer would do) ----
await k.page.evaluate(() => window.dispatchEvent(new Event("focus")));
await k.page.waitForFunction(() => /1 din 8/.test(document.querySelector('[data-session="l3"]')?.textContent ?? ""), null, { timeout: 10_000 }).catch(() => {});
ok("physio: shoulder group now 1 of 8", /1 din 8/.test(await text(k.page, '[data-session="l3"]')));
await k.page.click('[data-session="l2"]');
card = await text(k.page, '[data-ref="session"]');
ok("physio: today's group lists the patient by name", /Ana Pacient\s*A rezervat din aplicație/.test(card) && /1 din 8 locuri/.test(card), flat(card).slice(0, 200));
ok("physio: start and send buttons once someone booked", (await k.page.locator('[data-ref="start-meeting"]').count()) === 1 && (await k.page.locator('[data-ref="send-link"]').count()) === 1);

// ---- Patient reload: the seats are still there ----
await p.page.goto("about:blank");
await p.page.goto(`${p.base}/app#meet`, { waitUntil: "load" });
await p.page.waitForSelector('[data-ref="session-UMR-0812"] [data-ref="meet-enter"]', { timeout: 15_000 }).catch(() => {});
ok("patient: seats survive a reload", (await p.page.locator('[data-ref="meet-enter"]').count()) === 2);
await p.page.screenshot({ path: "groups-patient.jpg", type: "jpeg", quality: 80 });
await k.page.screenshot({ path: "groups-physio.jpg", type: "jpeg", quality: 80 });

// ---- Signed out against the real server (401): booking stays in the tab ----
const o = await device("signed-out", "http://localhost:3217", null);
await o.page.goto(`${o.base}/app#meet`, { waitUntil: "load" });
await o.page.waitForSelector('[data-ref="session-GLZ-1612"] [data-ref="meet-book"]', { timeout: 60_000 });
await o.page.waitForTimeout(800);
await o.page.click('[data-ref="session-GLZ-1612"] [data-ref="meet-book"]');
ok("signed out: books in the tab", /Locul tău/.test(await text(o.page, '[data-ref="session-GLZ-1612"]')));
await o.page.goto("about:blank");
await o.page.goto(`${o.base}/app#meet`, { waitUntil: "load" });
await o.page.waitForSelector('[data-ref="session-GLZ-1612"]', { timeout: 60_000 });
ok("signed out: gone after reload (nothing stored)", /Liber/.test(await text(o.page, '[data-ref="session-GLZ-1612"]')));

ok("no page errors", log.length === 0, log.join(" / "));
await browser.close();
console.log(results.join("\n"));
process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
