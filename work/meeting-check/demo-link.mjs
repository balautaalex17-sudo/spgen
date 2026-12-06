// Demo build (NEXT_PUBLIC_DEMO=1, Worker lobby-demo): / and the account pages land on /app, the top bar switches
// between the patient app and the kineto app, everything reads as Pro, phones get the floating switch.
// Captures in docs/reviews/demo-link-2026-12/. Usage (from work/meeting-check): node demo-link.mjs <baseUrl>
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:8787";
const out = new URL("../../docs/reviews/demo-link-2026-12/", import.meta.url);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const ok = [];
const check = (name, pass, info = "") => ok.push(`${pass ? "PASS" : "FAIL"} ${name}${info ? ` (${info})` : ""}`);
const shot = (page, name) => page.screenshot({ path: fileURLToPath(new URL(`${name}.jpg`, out)), type: "jpeg", quality: 85 });

// Desktop, Alex's window.
{
  const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const p of ["/", "/autentificare", "/inregistrare", "/date-corporale", "/profil"]) {
    await page.goto(base + p, { waitUntil: "load" });
    check(`${p} lands on /app`, new URL(page.url()).pathname === "/app", new URL(page.url()).pathname);
  }
  const bar = page.getByTestId("demo-switch-bar");
  await bar.waitFor({ timeout: 20000 });
  check("switch in the patient top bar", await bar.isVisible());
  await page.waitForTimeout(1500);
  check("patient app: no Pro locks (reads as Pro)", (await page.locator('[aria-label="(Pro)"]').count()) === 0);
  await shot(page, "1-patient");
  await bar.getByRole("link", { name: "Kinetoterapeut" }).click();
  await page.waitForURL(/\/terapeut/, { timeout: 20000 });
  const kbar = page.getByTestId("demo-switch-bar");
  await kbar.waitFor({ timeout: 20000 });
  check("Kinetoterapeut opens /terapeut", new URL(page.url()).pathname === "/terapeut");
  check("kineto marked current", (await kbar.getByRole("link", { name: "Kinetoterapeut" }).getAttribute("aria-current")) === "page");
  await page.waitForTimeout(1500);
  await shot(page, "2-kineto");
  await kbar.getByRole("link", { name: "Pacient" }).click();
  await page.waitForURL(/\/app/, { timeout: 20000 });
  check("Pacient opens /app again", new URL(page.url()).pathname === "/app");
  // Tabs still work after switching.
  for (const tab of ["Plan", "Marketplace", "Meet", "Help"]) {
    await page.getByRole("link", { name: tab, exact: true }).first().click();
    await page.waitForTimeout(600);
    check(`patient tab ${tab} opens`, page.url().includes(`#${tab.toLowerCase()}`), page.url());
  }
  // Basic / Pro toggle (Alex, 2026-12-06: "also have option to switch between pro and free").
  await page.goto("about:blank");
  await page.goto(base + "/app#overview", { waitUntil: "load" });
  const plans = page.getByTestId("demo-plan").first();
  await plans.waitFor({ timeout: 20000 });
  await plans.getByRole("button", { name: "Basic" }).click();
  await page.waitForTimeout(1200);
  const locks = await page.locator('[aria-label="(Pro)"]').count();
  check("Basic: Pro tabs show a lock", locks > 0, `${locks} locks`);
  check("Basic: pressed state", (await plans.getByRole("button", { name: "Basic" }).getAttribute("aria-pressed")) === "true");
  await shot(page, "6-patient-basic");
  await page.reload({ waitUntil: "load" });
  await page.getByTestId("demo-plan").first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(1200);
  check("Basic survives a reload", (await page.locator('[aria-label="(Pro)"]').count()) > 0);
  await page.goto(base + "/exercitiu/pod-fesier/camera", { waitUntil: "load" });
  await page.waitForTimeout(2500);
  check("Basic: camera page locked, no sign-in link", (await page.getByTestId("camera-doar-pro").count()) === 1 && (await page.locator('a[href^="/autentificare"]').count()) === 0);
  await page.goto(base + "/upgrade", { waitUntil: "load" });
  await page.getByTestId("upgrade-button").click();
  await page.waitForURL(/\/app/, { timeout: 20000 });
  await page.waitForTimeout(1200);
  check("Basic: upgrade button turns on Pro", (await page.locator('[aria-label="(Pro)"]').count()) === 0);
  await page.getByTestId("demo-plan").first().getByRole("button", { name: "Basic" }).click();
  await page.waitForTimeout(600);
  await page.getByTestId("demo-plan").first().getByRole("button", { name: "Pro" }).click();
  await page.waitForTimeout(600);
  check("Pro button switches back", (await page.locator('[aria-label="(Pro)"]').count()) === 0);
  await page.goto(base + "/terapeut", { waitUntil: "load" });
  await page.getByTestId("demo-switch-bar").waitFor({ timeout: 20000 });
  check("kineto side has no plan toggle", (await page.getByTestId("demo-plan").count()) === 0);
  await page.goto(base + "/app", { waitUntil: "load" });
  await page.getByTestId("demo-switch-bar").waitFor({ timeout: 20000 });

  await page.getByRole("button", { name: /Contul tău/ }).click();
  check("account menu has no sign-in links", (await page.locator('[role="menu"]').count()) === 0);
  // Pages the apps open: no sign-in prompt anywhere.
  for (const p of ["/exercitiu/pod-fesier", "/exercitiu/pod-fesier/camera", "/meeting/rehab-test-01?join=1", "/upgrade", "/programari"]) {
    await page.goto(base + p, { waitUntil: "load" });
    await page.waitForTimeout(2500);
    const login = await page.locator('a[href^="/autentificare"], a[href^="/inregistrare"]').count();
    const text = await page.evaluate(() => document.body.innerText);
    check(`${p}: no sign-in link or prompt`, login === 0 && !/Intră în cont/.test(text), `links ${login}`);
    if (p.startsWith("/meeting")) await shot(page, "5-meeting");
    if (p.endsWith("/camera")) check(`${p}: camera screen open (Pro)`, !(await page.getByTestId("camera-doar-pro").count()));
  }
  check("no page errors (desktop)", errors.length === 0, errors.slice(0, 2).join(" | "));
  await ctx.close();
}

// Phone.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(base + "/", { waitUntil: "load" });
  const fl = page.getByTestId("demo-switch-float");
  await fl.waitFor({ timeout: 20000 });
  check("phone: floating switch shown", await fl.isVisible());
  await page.waitForTimeout(1200);
  await shot(page, "3-phone-patient");
  await fl.getByRole("link", { name: "Kinetoterapeut" }).click();
  await page.waitForURL(/\/terapeut/, { timeout: 20000 });
  check("phone: switch opens /terapeut", new URL(page.url()).pathname === "/terapeut");
  await page.waitForTimeout(1200);
  await shot(page, "4-phone-kineto");
  await ctx.close();
}

await browser.close();
console.log(ok.join("\n"));
console.log(`${ok.filter((l) => l.startsWith("PASS")).length}/${ok.length} passed`);
