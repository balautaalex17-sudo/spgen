// /meeting/<room>?join=1&mic=0 (the link from /app#meet) joins with no click and leaves the mic off.
// Needs livekit-server --dev and the dev server on 3217: node autojoin.mjs
import { chromium } from "playwright";
import { AccessToken } from "livekit-server-sdk";

const ROOM = "rehab-test-01";
const at = new AccessToken("devkey", "secret", { identity: "p-1", name: "Andrei Popa", attributes: { role: "patient" } });
at.addGrant({ roomJoin: true, room: ROOM, canPublish: true, canSubscribe: true, canPublishData: true });
const tok = await at.toJwt();
const browser = await chromium.launch({ channel: "msedge", args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25, permissions: ["camera", "microphone"] });
const page = await ctx.newPage();
await page.route("**/api/auth/me", (r) => r.fulfill({ json: { account: { id: "p-1", email: "p@test.local", fullName: "Andrei Popa", role: "user", createdAt: "2026-12-05T00:00:00Z", needsBodyProfile: false, plan: "pro", redirectTo: "/app" } } }));
await page.route("**/api/meeting/token", (r) => r.fulfill({ json: { serverUrl: "ws://localhost:7880", token: tok, room: ROOM, identity: "p-1", name: "Andrei Popa", role: "patient" } }));
await page.goto(`http://localhost:3217/meeting/${ROOM}?join=1&mic=0`, { waitUntil: "networkidle", timeout: 180000 });
await page.waitForSelector('[aria-label="Participanți video"]', { timeout: 60000 });
await page.waitForTimeout(2500);
const labels = await page.locator("button[aria-label]").evaluateAll((b) => b.map((x) => x.getAttribute("aria-label")).filter((l) => /microfon|camera/i.test(l)));
console.log("joined without a click; device buttons:", JSON.stringify(labels));
await page.screenshot({ path: "../../docs/reviews/polish-2026-12-05/meet-build/4-autojoin.jpg", type: "jpeg", quality: 80 });
await browser.close();
