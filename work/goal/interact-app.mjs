// Click through the patient app's six tabs on /app: each nav click sets the hash, marks the tab active,
// swaps the centre and panel, keeps the frame (left column, timeline), and logs no console errors.
// Usage (from a folder where playwright resolves): node interact-app.mjs <outDir>
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
const page = await browser.newPage({ viewport: { width: 1536, height: 921 }, deviceScaleFactor: 1 });
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 200)));
const results = [];
const ok = (name, pass, info = '') => results.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  (' + info + ')' : ''}`);

await page.goto('http://localhost:3217/app', { waitUntil: 'load', timeout: 120000 });
await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' });
await page.waitForTimeout(6000);

const tabs = ['Plan', 'Marketplace', 'Prevention', 'Help', 'Meet', 'Overview'];
for (const label of tabs) {
  const before = errs.length;
  await page.locator('[data-ref="nav-pill"] a', { hasText: label }).click();
  await page.waitForTimeout(2500);
  const hash = await page.evaluate(() => location.hash);
  const active = (await page.locator('[data-ref="nav-pill"] a[aria-current="page"]').first().innerText()).trim();
  // The day strip went (Alex, 2026-12-05): the frame is the left column and the contact row.
  const frame = (await page.locator('[data-ref="patient-card"]').count()) === 1 && (await page.locator('[data-ref="contact-row"]').count()) === 1 && (await page.locator('[data-ref="timeline-track"]').count()) === 0;
  const figure = await page.locator('[data-ref="figure"]').count();
  const fit = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight }));
  ok(`tab ${label}`, hash === '#' + label.toLowerCase() && active === label && frame && errs.length === before && fit.sh <= 921,
    `hash ${hash}, active "${active}", frame ${frame}, overview figure ${figure}, page ${fit.sw}x${fit.sh}, new errors ${errs.length - before}`);
  await page.screenshot({ path: path.join(out, `tab-${label.toLowerCase()}.png`) });
}

// Back button returns to the previous tab; a direct link opens a tab.
await page.goBack();
await page.waitForTimeout(1200);
ok('back button returns to Meet', (await page.evaluate(() => location.hash)) === '#meet');
await page.goto('http://localhost:3217/app#marketplace', { waitUntil: 'load' });
await page.waitForTimeout(3000);
ok('direct link opens Marketplace', (await page.locator('[data-ref="nav-pill"] a[aria-current="page"]').first().innerText()).trim() === 'Marketplace');
ok('no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
console.log(results.join('\n'));
await browser.close();
