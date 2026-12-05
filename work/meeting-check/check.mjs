// Two-browser check of the video meeting with exercise supervision, no accounts and no person needed.
// Needs: C:\Users\cycla\tools\livekit\livekit-server.exe --dev --bind 127.0.0.1 (devkey / secret, ws://localhost:7880)
// and the dev server on 3217. Run from this folder: node check.mjs
// /api/auth/me and /api/meeting/token are stubbed per browser; tokens are minted here with the dev key.
// The patient's camera is turned off after joining so MediaPipe on the fake video does not interfere, then
// synthetic pistol squats (copied from scripts/motion.test.mjs) go through window.__meeting.feed.
import { chromium } from "playwright";
import { AccessToken } from "livekit-server-sdk";
import { mkdirSync } from "node:fs";

const BASE = "http://localhost:3217";
const ROOM = "test-supervision";
const OUT = "../../docs/reviews/polish-2026-12-05/meeting";
mkdirSync(OUT, { recursive: true });

async function token(identity, name, role) {
  const at = new AccessToken("devkey", "secret", { identity, name, ttl: "1h", attributes: { role }, metadata: JSON.stringify({ role }) });
  at.addGrant({ roomJoin: true, room: ROOM, canPublish: true, canSubscribe: true, canPublishData: true });
  return at.toJwt();
}

const people = {
  trainer: { id: "t-1", name: "Ana Kineto", role: "trainer", accRole: "trainer" },
  patient: { id: "p-1", name: "Andrei Popa", role: "patient", accRole: "user" },
};

const browser = await chromium.launch({
  channel: "msedge",
  args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
});
const log = [];
async function open(who) {
  const p = people[who];
  const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25, permissions: ["camera", "microphone"] });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => log.push(`${who} pageerror: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && log.push(`${who} console: ${m.text().slice(0, 200)}`));
  await page.route("**/api/auth/me", (r) =>
    r.fulfill({ json: { account: { id: p.id, email: `${who}@test.local`, fullName: p.name, role: p.accRole, createdAt: "2026-12-05T00:00:00Z", needsBodyProfile: false, plan: "pro", redirectTo: "/app" } } }),
  );
  const tok = await token(p.id, p.name, p.role);
  await page.route("**/api/meeting/token", (r) =>
    r.fulfill({ json: { serverUrl: "ws://localhost:7880", token: tok, room: ROOM, identity: p.id, name: p.name, role: p.role } }),
  );
  await page.goto(`${BASE}/meeting/${ROOM}`, { waitUntil: "networkidle", timeout: 180000 });
  return page;
}

async function join(page, who) {
  const btn = page.getByRole("button", { name: /Intră|Alătură|Participă/ }).first();
  await btn.waitFor({ timeout: 60000 });
  await btn.click();
  await page.waitForSelector('[aria-label="Participanți video"]', { timeout: 60000 });
  log.push(`${who} joined`);
}

const trainer = await open("trainer");
await trainer.screenshot({ path: `${OUT}/0-prejoin.jpg`, type: "jpeg", quality: 80 });
await join(trainer, "trainer");
const patient = await open("patient");
await join(patient, "patient");
await trainer.waitForTimeout(4000);

// Trainer picks the pistol squat.
await trainer.getByRole("radio", { name: /Genuflexiune/ }).click();
await trainer.waitForTimeout(2500);
await patient.screenshot({ path: `${OUT}/2-patient.jpg`, type: "jpeg", quality: 80 });

// Patient: camera off so only the synthetic frames are scored.
const camOff = patient.getByRole("button", { name: "Oprește camera" });
if (await camOff.count()) await camOff.click();
await patient.waitForTimeout(1500);
log.push("patient hasFeed: " + (await patient.evaluate(() => typeof window.__meeting?.feed)));

// Standing, then pistol squats whose knee drifts about 40 cm sideways at the bottom (limit 25 cm; the smoothing trims about 5 cm off the peak), at 30 frames a second.
await patient.evaluate(async () => {
  const P = { nose: 0, lShoulder: 11, rShoulder: 12, lHip: 23, rHip: 24, lKnee: 25, rKnee: 26, lAnkle: 27, rAnkle: 28 };
  const blank = () => Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 1 }));
  function squatPose({ flex, kneeIn = 0, L = 0.45 }) {
    const w = blank();
    const s = 1;
    const a = (flex / 2) * (Math.PI / 180);
    w[P.lHip] = { x: 0.1 * s, y: 0, z: 0 };
    w[P.rHip] = { x: -0.1 * s, y: 0, z: 0 };
    const shift = kneeIn * Math.min(1, flex / 65);
    w[P.lKnee] = { x: 0.1 * s - shift * s, y: L * Math.cos(a), z: -L * Math.sin(a) };
    w[P.lAnkle] = { x: 0.1 * s, y: 2 * L * Math.cos(a), z: 0 };
    w[P.rKnee] = { x: -0.1 * s, y: 0.35, z: -0.25 };
    w[P.rAnkle] = { x: -0.1 * s, y: 0.45, z: 0.1 };
    w[P.lShoulder] = { x: 0.18, y: -0.5, z: 0 };
    w[P.rShoulder] = { x: -0.18, y: -0.5, z: 0 };
    w[P.nose] = { x: 0, y: -0.7, z: -0.05 };
    const img = w.map((p) => ({ x: 0.5 + p.x * 0.5, y: 0.4 + p.y * 0.5, z: p.z, visibility: 1 }));
    return { img, world: w };
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let t = 0;
  const step = async (flex, kneeIn) => {
    const { img, world } = squatPose({ flex, kneeIn });
    window.__meeting.feed(img, world, t, 1);
    t += 1 / 30;
    await sleep(33);
  };
  for (let i = 0; i < 45; i++) await step(0, 0);
  for (let rep = 0; rep < 2; rep++) {
    for (let i = 0; i <= 30; i++) await step((65 * i) / 30, 0.6);
    for (let i = 0; i < 15; i++) await step(65, 0.6);
    for (let i = 30; i >= 0; i--) await step((65 * i) / 30, 0.6);
    for (let i = 0; i < 20; i++) await step(0, 0);
  }
});
await trainer.waitForTimeout(2000);
await trainer.screenshot({ path: `${OUT}/3-trainer-flag.jpg`, type: "jpeg", quality: 80 });
const flagged = await trainer.locator('[aria-label="Semnalat"]').count();
const note = await trainer.evaluate(() => document.body.innerText.match(/[^\n]*(genunchi|Corectat)[^\n]*/gi)?.slice(0, 6));
log.push(`trainer flags: ${flagged}; text: ${JSON.stringify(note)}`);

// Trainer lowers the flag.
const fix = trainer.getByRole("button", { name: /Am terminat de corectat/ }).first();
if (await fix.count()) {
  await fix.click();
  await trainer.waitForTimeout(1200);
  log.push(`after Corectat flags: ${await trainer.locator('[aria-label="Semnalat"]').count()}`);
  await trainer.screenshot({ path: `${OUT}/4-trainer-corrected.jpg`, type: "jpeg", quality: 80 });
}
await browser.close();
console.log(log.join("\n"));
