// Sign-up since 2026-12-06 (main's flow + the diagnosis step): body data with the injured zone (/date-corporale) →
// /ce-te-doare (a doctor's diagnosis? → the recommended list, Pro part blurred on Basic → 3 safety questions) → saved to
// the account (PUT /api/profile/intake) → /app, whose Overview shows the same list. Sign-in, /api/plan and
// /api/profile/* are stubbed by one in-memory account (no Supabase needed). Captures in docs/reviews/onboarding-start-2026-12/.
// Usage (from work/meeting-check): node onboarding-start.mjs [baseUrl]   (ONLY=diag or ONLY=zone runs one path)
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3217";
const out = new URL("../../docs/reviews/onboarding-start-2026-12/", import.meta.url);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const ok = [];
const check = (name, pass, info = "") => ok.push(`${pass ? "PASS" : "FAIL"} ${name}${info ? ` (${info})` : ""}`);

const DX_ZONE = { "entorsa-glezna": "glezna", "lia-s6": "genunchi", menisc: "genunchi", "umar-inghetat": "umar", impingement: "umar", lombar: "spate" };

async function run(path) {
  const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`${String(e)} @ ${new URL(page.url()).pathname}`));
  // One new Basic account: body data with zone "genunchi", no intake yet, no plan.
  const body = { sex: "female", ageYears: 30, weightKg: 62, heightCm: 168, updatedAt: "2026-12-06T00:00:00Z", birthDate: "1996-05-01", injuryZone: "genunchi", diagnosisKey: null, intakeAt: null };
  const calls = [];
  // The diag path starts one step earlier, on /date-corporale with no body data, to check that saving it leads here
  // (the form follows the account's redirectTo, which mirrors AuthService.toAccount).
  let hasBody = path !== "diag";
  const bodyCalls = [];
  const sh = (n) => page.screenshot({ path: fileURLToPath(new URL(`${path}-${n}.jpg`, out)), type: "jpeg", quality: 85, fullPage: true });
  const next = async () => {
    await page.click('[data-testid="continua"]');
    await page.waitForTimeout(250);
  };
  await page.route("**/api/auth/me", (r) =>
    r.fulfill({
      json: {
        account: {
          id: "u1", email: "nou@test.local", fullName: "Pacient Nou", role: "user", createdAt: "2026-12-06T00:00:00Z", needsBodyProfile: !hasBody, plan: null,
          redirectTo: !hasBody ? "/date-corporale" : body.intakeAt ? "/app" : "/ce-te-doare",
        },
      },
    }),
  );
  await page.route("**/api/plan", (r) => r.fulfill({ json: { subscription: null } }));
  await page.route("**/api/profile/body", (r) => {
    if (r.request().method() === "PUT") {
      const f = r.request().postDataJSON();
      bodyCalls.push(`body ${f.injuryZone}`);
      Object.assign(body, { sex: f.sex, birthDate: f.birthDate, weightKg: Number(f.weightKg), heightCm: Number(f.heightCm), injuryZone: f.injuryZone });
      hasBody = true;
    }
    return r.fulfill({ json: { body: hasBody ? body : null } });
  });
  await page.route("**/api/profile/intake", (r) => {
    const b = r.request().postDataJSON();
    calls.push(`intake ${b.diagnosisKey} "${b.diagnosisText ?? ""}"`);
    body.diagnosisKey = b.diagnosisKey;
    body.intakeAt = "2026-12-06T10:00:00Z";
    if (b.diagnosisKey) body.injuryZone = DX_ZONE[b.diagnosisKey];
    return r.fulfill({ json: { body } });
  });

  if (path === "diag") {
    await page.goto(`${base}/date-corporale`, { waitUntil: "networkidle" });
    await page.waitForSelector('select[name="injury-zone"]', { timeout: 15000 });
    await page.locator('label:has(input[name="sex"][value="female"])').click();
    await page.fill('input[name="birth-date"]', "1996-05-01");
    await page.fill('input[name="height"]', "168");
    await page.fill('input[name="weight"]', "62");
    await page.selectOption('select[name="injury-zone"]', "genunchi");
    await page.click('form button[type="submit"]');
    await page.waitForURL("**/ce-te-doare", { timeout: 15000 });
    check("diag: saving body data leads to /ce-te-doare", bodyCalls.length === 1, bodyCalls.join("; "));
  } else {
    await page.goto(`${base}/ce-te-doare`, { waitUntil: "networkidle" });
  }
  await page.evaluate(() => ["lobby.patient.v1", "lobby-dev-plan", "lobby-dev-zone", "lobby-dev-dx"].forEach((k) => localStorage.removeItem(k)));
  await page.waitForSelector('[data-testid="intrebare-diagnostic"]', { timeout: 15000 });
  check(`${path}: first question in the sign-up card`, true);
  check(`${path}: no app nav`, (await page.$$("nav a[href='#overview']")).length === 0);
  check(`${path}: "Nu" names the zone from body data`, (await page.textContent('[data-testid="raspuns-zona"]')).includes("genunchi"));
  check(`${path}: continue waits for an answer`, await page.isDisabled('[data-testid="continua"]'));
  if (path === "diag") await sh("1-question");

  if (path === "diag") {
    await page.click('[data-testid="raspuns-diagnostic"]');
    await next();
    await page.fill('[data-testid="diagnostic-text"]', "Fractura de rotula");
    await page.click('[data-testid="diagnostic-cauta"]');
    await page.waitForTimeout(200);
    check("diag: red flag stops", (await page.textContent("[role=alert]")).includes("medicului"));
    await page.fill('[data-testid="diagnostic-text"]', "Entorsă de gleznă dreaptă gradul II");
    await page.click('[data-testid="diagnostic-cauta"]');
    await page.waitForTimeout(200);
    check("diag: text picks the list item", await page.isChecked('[data-testid="diag-entorsa-glezna"] input'));
    await sh("2-diagnosis");
    await next();
  } else {
    await page.click('[data-testid="raspuns-zona"]');
    await next();
  }
  const rec = (await page.textContent('[data-testid="program-recomandat"]')).replace(/\s+/g, " ");
  check(`${path}: recommended list`, path === "diag" ? rec.includes("Entorsă de gleznă") && rec.includes("Zona ta devine gleznă") : rec.includes("Pentru genunchi"), rec.slice(0, 140));
  const pro = await page.$$eval('[data-testid="program-recomandat"] li[data-pro]', (ls) => ls.length);
  const all = await page.$$eval('[data-testid="program-recomandat"] li', (ls) => ls.length);
  check(`${path}: Basic opens 4, the rest blurred`, all === 8 && pro === 4, `${all} rows, ${pro} blurred`);
  const blur = await page.$eval('[data-testid="program-recomandat"] li[data-pro] span[aria-hidden]', (e) => getComputedStyle(e).filter);
  check(`${path}: Pro rows are blurred`, blur.includes("blur"), blur);
  await sh("3-exercises");
  await next();
  await page.click('[data-testid="raspuns-da"]');
  await page.waitForTimeout(200);
  check(`${path}: a "Da" stops at the doctor`, await page.isVisible('[data-testid="ecran-medic"]'));
  check(`${path}: a "Da" saves nothing`, calls.length === 0);
  await page.click("text=Răspunde din nou");
  for (let i = 0; i < 3; i++) {
    await page.click('[data-testid="raspuns-nu"]');
    await page.waitForTimeout(200);
  }
  await page.waitForURL("**/app", { timeout: 15000 });
  check(`${path}: lands on /app`, true);
  check(`${path}: saved to the account`, calls.length === 1 && calls[0].startsWith(path === "diag" ? "intake entorsa-glezna" : "intake null"), calls.join("; "));

  // The Overview shows the same list: 4 open, 4 blurred under one unlock pill.
  await page.waitForSelector('[data-ref="zone-line"]', { timeout: 15000 });
  await page.waitForTimeout(1500);
  const line = (await page.textContent('[data-ref="zone-line"]')).replace(/\s+/g, " ");
  check(`${path}: Overview names the list`, line.includes(path === "diag" ? "Entorsă de gleznă" : "Genunchi") && line.includes("Basic"), line);
  const open = await page.$$eval('[data-ref="plan"] [role="radio"]', (b) => b.map((x) => x.innerText.split("\n")[1]));
  check(`${path}: Overview opens 4`, open.length === 4, open.join(", "));
  const locked = await page.$$eval('[data-ref="pro-rows"] [inert] > div', (d) => d.length);
  check(`${path}: Overview shows 4 blurred`, locked === 4, String(locked));
  const pill = await page.$eval('[data-ref="show-more"]', (a) => {
    const r = a.getBoundingClientRect();
    const box = a.closest('[data-ref="plan"]').getBoundingClientRect();
    return { href: a.getAttribute("href"), text: a.innerText.replace(/\s+/g, " "), inView: r.bottom <= box.bottom + 1 && r.top >= box.top };
  });
  check(`${path}: unlock pill in view, to /upgrade`, pill.href === "/upgrade" && pill.inView, `${pill.text} ${pill.href}`);
  if (path === "diag") {
    const first = open[0];
    check("diag: first row is the program's first", first === "Ridicări pe vârfuri", first);
  }
  await page.screenshot({ path: fileURLToPath(new URL(`${path}-4-overview.jpg`, out)), type: "jpeg", quality: 85 });
  check(`${path}: no page errors`, errors.length === 0, errors.slice(0, 2).join(" | "));
  await ctx.close();
}

for (const p of (process.env.ONLY ?? "diag,zone").split(",")) await run(p);
console.log(ok.join("\n"));
await browser.close();
