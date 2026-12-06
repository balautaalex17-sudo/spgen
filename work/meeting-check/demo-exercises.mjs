// Demo build (Alex, 2026-12-06: "asigură-te testăm exercițiile cu modelul făcut și primele două sunt pistol squat și
// plank shoulder taps"): on Pro and Basic the Overview list starts with those two (desktop and phone), "Începe" opens
// their camera session (MotionSession), and the session tracks the rendered Blender mannequin clips fed as a video
// file (frames, body seen, reps). Captures in docs/reviews/demo-link-2026-12/.
// Usage (from work/meeting-check): node demo-exercises.mjs <baseUrl> <dir with mannequin-squat.mp4 and mannequin-taps.mp4>
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:8787";
const media = process.argv[3];
const out = new URL("../../docs/reviews/demo-link-2026-12/", import.meta.url);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", args: ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
const ok = [];
const check = (name, pass, info = "") => ok.push(`${pass ? "PASS" : "FAIL"} ${name}${info ? ` (${info})` : ""}`);
const shot = (page, name) => page.screenshot({ path: fileURLToPath(new URL(`${name}.jpg`, out)), type: "jpeg", quality: 85 });

const FIRST = [
  { name: "Genuflexiune pe un picior", slug: "genuflexiune-pe-un-picior", clip: "mannequin-squat.mp4" },
  { name: "Atingeri de umăr în plank", slug: "atingeri-de-umar-in-plank", clip: "mannequin-taps.mp4" },
];

for (const tier of ["pro", "basic"]) {
  const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
  await ctx.addInitScript((t) => location.protocol !== "about:" && localStorage.setItem("lobby-demo-plan", t), tier);
  const page = await ctx.newPage();
  await page.goto(base + "/app#overview", { waitUntil: "load" });
  await page.getByTestId("demo-switch-bar").waitFor({ timeout: 20000 });
  await page.waitForTimeout(1500);
  // The list rows in order, read from the page text between the lead and the detail card.
  const order = await page.evaluate((names) => names.map((n) => document.body.innerText.indexOf(n)), FIRST.map((f) => f.name));
  check(`${tier}: list starts with pistol squat then plank taps`, order[0] >= 0 && order[1] > order[0], order.join(","));
  const firstRow = await page.locator("text=/^1$/").first().evaluate((el) => el.closest("button,a,li,div")?.parentElement?.innerText ?? "");
  check(`${tier}: row 1 is the pistol squat`, firstRow.includes(FIRST[0].name), firstRow.split("\n").slice(0, 2).join(" / "));
  await shot(page, `7-overview-${tier}`);

  for (const ex of FIRST) {
    await page.goto("about:blank");
    await page.goto(base + "/app#overview", { waitUntil: "load" });
    await page.getByText(ex.name, { exact: true }).first().click();
    const start = page.getByRole("link", { name: `Începe: ${ex.name}` });
    await start.waitFor({ timeout: 10000 });
    const href = await start.getAttribute("href");
    const want = tier === "pro" ? `/exercitiu/${ex.slug}/camera` : `/exercitiu/${ex.slug}`;
    check(`${tier}: "Începe" on ${ex.slug} → ${want}`, href === want, href ?? "none");
    if (tier !== "pro") continue;
    await start.click();
    await page.waitForURL((u) => u.pathname === want, { timeout: 20000 });
    await page.getByTestId("motion-session").waitFor({ timeout: 20000 });
    check(`${ex.slug}: camera session (motion model) opens`, true);
    if (!media) continue;
    await page.getByTestId("file-input").setInputFiles(join(media, ex.clip));
    let s = null;
    for (let i = 0; i < 40; i++) {
      await page.waitForTimeout(1000);
      s = await page.evaluate(() => window.__motionSession ?? null);
      if (s && s.frames > 60 && (s.reps > 0 || i > 25)) break;
    }
    check(`${ex.slug}: model tracks the mannequin clip`, Boolean(s && s.frames > 0 && s.seen), JSON.stringify(s));
    check(`${ex.slug}: reps counted on the clip`, Boolean(s && s.reps > 0), `reps ${s?.reps ?? 0}, clean ${s?.clean ?? 0}`);
    await shot(page, `8-session-${ex.slug}`);
  }
  await ctx.close();
}

// Phone list.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(base + "/app#overview", { waitUntil: "load" });
  await page.getByTestId("demo-switch-float").waitFor({ timeout: 20000 });
  await page.waitForTimeout(1500);
  const order = await page.evaluate((names) => names.map((n) => document.body.innerText.indexOf(n)), FIRST.map((f) => f.name));
  check("phone: list starts with pistol squat then plank taps", order[0] >= 0 && order[1] > order[0], order.join(","));
  await shot(page, "9-phone-overview");
  await ctx.close();
}

await browser.close();
console.log(ok.join("\n"));
console.log(`${ok.filter((l) => l.startsWith("PASS")).length}/${ok.length} passed`);
