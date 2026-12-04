// Scripted interaction checks for /terapeut. Usage: node interact.mjs <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const results = [];
const ok = (name, pass, info = '') => results.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  (' + info + ')' : ''}`);

async function open(w, h) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 200)));
  await page.goto('http://localhost:3217/terapeut', { waitUntil: 'load', timeout: 120000 });
  await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' });
  await page.waitForTimeout(6000);
  return { page, errs };
}
const text = (page, ref) => page.locator(`[data-ref="${ref}"]`).first().innerText();

const { page, errs } = await open(1536, 921);

// 1. Patient switch: every avatar renders its own patient and markers.
for (const [i, name] of [[2, 'Elena'], [3, 'Mihai'], [4, 'Ana'], [1, 'Andrei']]) {
  const before = errs.length;
  await page.click(`[data-ref="avatar-${i}"]`);
  await page.waitForTimeout(1800);
  const card = await text(page, 'patient-card');
  const markers = await page.locator('[data-ref="figure"] button[aria-label*="repetări cu greșeli"]').count();
  const pins = await page.locator('[data-ref="pin-1-label"]').count();
  ok(`avatar ${i} shows ${name}`, card.includes(name) && errs.length === before, `markers ${markers}, pin ${pins}, new errors ${errs.length - before}`);
  await page.screenshot({ path: path.join(out, `patient-${i}.jpg`), type: 'jpeg', quality: 70 });
}

// 2. Tabs: clicking another exercise tab makes it active and changes the card title.
{
  const tabBtn = page.locator('[data-ref="tab-2"]');
  const label = (await tabBtn.innerText()).trim();
  await tabBtn.click();
  await page.waitForTimeout(500);
  const active = (await text(page, 'tab-active')).trim();
  const visit = await text(page, 'visit-card');
  ok('tab click activates tab', active === label, `active "${active}", visit "${visit.replace(/\n/g, ' / ')}"`);
}

// 3. X button hides then shows the connector; a marker click expands that marker.
{
  const hasPath = () => page.evaluate(() => !!document.querySelector('path[data-connector]'));
  const before = await hasPath();
  await page.click('[data-ref="visit-close"]');
  await page.waitForTimeout(600);
  const hidden = !(await hasPath());
  await page.click('[data-ref="visit-close"]');
  await page.waitForTimeout(1200);
  const back = await hasPath();
  ok('X toggles connector', before && hidden && back, `before ${before}, hidden ${hidden}, back ${back}`);
  const markers = page.locator('[data-ref="figure"] button[aria-label*="repetări cu greșeli"]');
  const n = await markers.count();
  if (n > 1) {
    const target = markers.nth(n - 1);
    const lbl = await target.getAttribute('aria-label');
    await target.click({ force: true });
    await page.waitForTimeout(1000);
    const cls = await target.getAttribute('class');
    ok('marker click expands it', (cls || '').includes('66px'), lbl);
  } else ok('marker click expands it', false, `only ${n} markers`);
  await page.screenshot({ path: path.join(out, 'marker-picked.jpg'), type: 'jpeg', quality: 70 });
}

// 4. Zoom in/out moves the camera (canvas pixels change), rotate toggles its label.
{
  const canvasShot = async () => (await page.locator('[data-ref="figure"] canvas').screenshot()).toString('base64');
  const a = await canvasShot();
  await page.click('[data-ref="zoom-in"]');
  await page.waitForTimeout(1200);
  const b = await canvasShot();
  await page.screenshot({ path: path.join(out, 'zoomed.jpg'), type: 'jpeg', quality: 70 });
  await page.click('[data-ref="zoom-out"]');
  await page.waitForTimeout(1200);
  ok('zoom in changes the figure', a !== b);
  const r0 = await page.getAttribute('[data-ref="rotate"]', 'aria-label');
  await page.click('[data-ref="rotate"]');
  await page.waitForTimeout(1500);
  const r1 = await page.getAttribute('[data-ref="rotate"]', 'aria-label');
  const c = await canvasShot();
  await page.waitForTimeout(800);
  const d = await canvasShot();
  ok('rotate toggles and turns the body', r0 !== r1 && c !== d, `${r0} -> ${r1}`);
  await page.click('[data-ref="rotate"]');
}

// 5. Timeline +/- change the number of days shown.
{
  const labels = async () => page.evaluate(() => [...document.querySelectorAll('[data-day-label]')].length);
  const l0 = await labels();
  await page.click('[data-ref="timeline-out"]');
  await page.waitForTimeout(500);
  const l1 = await labels();
  await page.click('[data-ref="timeline-in"]');
  await page.waitForTimeout(500);
  const l2 = await labels();
  ok('timeline +/- changes days', l1 !== l0 || l2 !== l1, `labels ${l0} -> ${l1} -> ${l2}`);
}
ok('no console errors on 1536x921', errs.length === 0, errs.slice(0, 3).join(' | '));
await page.close();

// 6. Fit at Alex's real viewport (1536 x 864 CSS px at 1.25) and a small laptop (1280 x 720).
for (const [w, h] of [[1536, 864], [1280, 720]]) {
  const { page: p2, errs: e2 } = await open(w, h);
  const fit = await p2.evaluate(() => ({ sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight }));
  ok(`fits ${w}x${h} without scroll`, fit.sw <= fit.iw && fit.sh <= fit.ih, JSON.stringify(fit) + ` errors ${e2.length}`);
  ok(`no console errors on ${w}x${h}`, e2.length === 0, e2.slice(0, 2).join(' | '));
  await p2.screenshot({ path: path.join(out, `fit-${w}x${h}.jpg`), type: 'jpeg', quality: 70 });
  await p2.close();
}
console.log(results.join('\n'));
await browser.close();
