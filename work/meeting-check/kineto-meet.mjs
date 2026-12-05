// Kineto Meet end to end, two "devices" (separate browser contexts on localhost and p1.localhost):
// the therapist opens /terapeut#meet, marks the link sent (Calendar agrees), presses "Pornește ședința" and lands in
// the room; the patient opens /app#meet, "Locul tău", camera check, "Intră în ședință", and both see each other.
// Needs: C:\Users\cycla\tools\livekit\livekit-server.exe --dev --bind 127.0.0.1 and the dev server on 3217.
// Sign-in and the token endpoint are stubbed (tokens minted here with the dev key); the live site uses real accounts.
// Run from this folder: node kineto-meet.mjs [outDir]
import { chromium } from "playwright";
import { AccessToken } from "livekit-server-sdk";
import { mkdirSync } from "node:fs";

const ROOM = "rehab-test-01";
const OUT = process.argv[2] ?? "../../docs/reviews/kineto-2026-12-05/meet-check";
mkdirSync(OUT, { recursive: true });
const results = [];
const ok = (name, cond, info = "") => results.push(`${cond ? "PASS" : "FAIL"} ${name}${info ? `  (${info})` : ""}`);
const log = [];

const people = {
  trainer: { id: "t-1", name: "Irina Pavel", role: "trainer", accRole: "trainer", home: "/terapeut", base: "http://localhost:3217" },
  patient: { id: "p-1", name: "Andrei Popa", role: "patient", accRole: "user", home: "/app", base: "http://p1.localhost:3217" },
};

const browser = await chromium.launch({
  channel: "msedge",
  args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
});

async function device(who) {
  const p = people[who];
  const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25, permissions: ["camera", "microphone"] });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => log.push(`${who} pageerror: ${e.message.slice(0, 160)}`));
  await page.route("**/api/auth/me", (r) =>
    r.fulfill({ json: { account: { id: p.id, email: `${who}@test.local`, fullName: p.name, role: p.accRole, createdAt: "2026-12-05T00:00:00Z", needsBodyProfile: false, plan: "pro", redirectTo: p.home } } }),
  );
  const at = new AccessToken("devkey", "secret", { identity: p.id, name: p.name, ttl: "1h", attributes: { role: p.role } });
  at.addGrant({ roomJoin: true, room: ROOM, canPublish: true, canSubscribe: true, canPublishData: true });
  const tok = await at.toJwt();
  await page.route("**/api/meeting/token", (r) => r.fulfill({ json: { serverUrl: "ws://localhost:7880", token: tok, room: ROOM, identity: p.id, name: p.name, role: p.role } }));
  return page;
}

// ---- Therapist ----
const t = await device("trainer");
await t.goto(`${people.trainer.base}/terapeut#meet`, { waitUntil: "load", timeout: 120000 });
await t.waitForSelector("[data-ref=kineto-meet]", { timeout: 60000 });
await t.waitForTimeout(1200);
await t.screenshot({ path: `${OUT}/1-kineto-meet.jpg`, type: "jpeg", quality: 62 });
ok("Meet lists December's sessions", (await t.$$("[data-session]")).length === 11, `${(await t.$$("[data-session]")).length}`);
ok("one start button, on today's 18:00", (await t.$$("[data-ref=start-meeting]")).length === 1 && !!(await t.$("[data-session=l2] [data-ref=start-meeting]")));
ok("start goes to the room", (await t.getAttribute("[data-ref=start-meeting]", "href")) === `/meeting/${ROOM}?join=1`);
ok("room link shown", ((await t.textContent("[data-ref=room-link]")) || "").endsWith(`/meeting/${ROOM}`), await t.textContent("[data-ref=room-link]"));
const nextVisible = await t.evaluate(() => {
  const ul = document.querySelector("[data-ref=meet-card] ul").getBoundingClientRect();
  const r = document.querySelector("[data-session=l2]").getBoundingClientRect();
  return r.top >= ul.top && r.bottom <= ul.bottom;
});
ok("today's session in view on open", nextVisible);

// Mark today's link sent here, then the Calendar shows it too (same page, tab switch by the bar).
await t.click("[data-session=l2] [data-ref=send-link]");
ok("send-link marks sent", ((await t.textContent("[data-session=l2] [data-ref=send-link]")) || "").includes("Marcat ca trimis"));
await t.getByRole("link", { name: /Calendar/ }).first().click();
await t.waitForSelector("[data-ref=kineto-calendar]", { timeout: 20000 });
ok("Calendar agrees it was sent", ((await t.textContent("[data-ref=send-link]")) || "").includes("Marcat ca trimis"));
await t.getByRole("link", { name: /Meet/ }).first().click();
await t.waitForSelector("[data-ref=kineto-meet]", { timeout: 20000 });

await t.click("[data-ref=start-meeting]");
await t.waitForURL(/\/meeting\/rehab-test-01\?join=1/, { timeout: 60000 });
await t.waitForSelector('[aria-label="Participanți video"]', { timeout: 90000 });
ok("therapist joined from Pornește ședința", true);

// ---- Patient, another "device" ----
const p = await device("patient");
await p.goto(`${people.patient.base}/app#meet`, { waitUntil: "load", timeout: 120000 });
await p.waitForSelector("[data-ref=meet-enter]", { timeout: 60000 });
await p.click("[data-ref=meet-enter]");
const enter = p.getByRole("link", { name: /Intră în ședință/ }).first();
await enter.waitFor({ timeout: 30000 });
await p.waitForTimeout(1500);
await enter.click();
await p.waitForURL(/\/meeting\/rehab-test-01\?join=1/, { timeout: 60000 });
await p.waitForSelector('[aria-label="Participanți video"]', { timeout: 90000 });
ok("patient joined from Locul tău", true);

await t.waitForTimeout(5000);
const tText = await t.evaluate(() => document.body.innerText);
const pText = await p.evaluate(() => document.body.innerText);
ok("therapist sees the patient", tText.includes("Andrei Popa"));
ok("patient sees the therapist", pText.includes("Irina Pavel"));
const tiles = await t.$$eval('[aria-label="Participanți video"] > *', (els) => els.length);
ok("two video tiles for the therapist", tiles >= 2, `${tiles}`);
await t.screenshot({ path: `${OUT}/2-therapist-in-room.jpg`, type: "jpeg", quality: 62 });
await p.screenshot({ path: `${OUT}/3-patient-in-room.jpg`, type: "jpeg", quality: 62 });

// Leaving shows the way back to the therapist's Meet tab.
await t.getByRole("button", { name: "Ieși din ședință" }).click();
await t.waitForSelector("[data-ref=meeting-back]", { timeout: 20000 });
ok("after leaving: back to /terapeut#meet", (await t.getAttribute("[data-ref=meeting-back]", "href")) === "/terapeut#meet");
await t.screenshot({ path: `${OUT}/4-therapist-left.jpg`, type: "jpeg", quality: 62 });

await browser.close();
console.log(results.join("\n"));
console.log("page errors:", log.length ? log.slice(0, 8) : "none");
