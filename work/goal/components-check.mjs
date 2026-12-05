// Scripted checks for the library components on /app at Alex's window size (1528x716 at 1.25).
import { chromium } from 'playwright';
import fs from 'node:fs';
const [out, clip] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 240)); });
page.on('pageerror', (e) => errs.push('pageerror ' + String(e).slice(0, 240)));
const res = [];
const ok = (n, p, i = '') => res.push(`${p ? 'PASS' : 'FAIL'}  ${n}${i ? '  (' + i + ')' : ''}`);
const go = async (hash) => { await page.goto('about:blank'); await page.goto('http://localhost:3217/app' + hash, { waitUntil: 'load', timeout: 180000 }); await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' }); await page.waitForTimeout(5000); };
const shot = (n) => page.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 88 });

await go('');
// Font
const font = await page.evaluate(() => getComputedStyle(document.querySelector('[data-ref="nav-pill"] a')).fontFamily);
ok('font is Instrument Sans', font.includes('Instrument Sans'), font);
// Pill Nav fills its box
const nav = await page.evaluate(() => {
  const b = document.querySelector('[data-ref="nav-pill"]').getBoundingClientRect();
  const u = document.querySelector('[data-ref="nav-pill"] ul').getBoundingClientRect();
  return { box: Math.round(b.width), ul: Math.round(u.width), right: Math.round(b.right - u.right), left: Math.round(u.left - b.left) };
});
ok('Pill Nav fills the copied pill', Math.abs(nav.left - nav.right) < 14 && nav.ul > nav.box - 30, JSON.stringify(nav));
// NumberFlow present
const nf = await page.locator('number-flow-react').count();
// Adherence, reps and bad reps in the left column (the sent-set chips went with the right panel's cleanup).
// The vitals row left the patient card in another session's cleanup; adherence keeps NumberFlow.
ok('NumberFlow on the numbers', nf >= 1, `${nf} number-flow elements`);
// Charts
const area = await page.locator('.recharts-area-area').count();
const radial = await page.locator('.recharts-radial-bar-sector').count();
ok('shadcn area chart renders', area === 2, `${area} areas`);
ok('shadcn radial chart renders', radial >= 1, `${radial} sectors`);
await page.hover('.recharts-surface >> nth=0', { position: { x: 120, y: 30 } });
await page.waitForTimeout(400);
const tip = await page.locator('.recharts-tooltip-wrapper').first().innerText().catch(() => '');
ok('area chart tooltip names the day', /Corecte/.test(tip), tip.replace(/\n/g, ' ').slice(0, 60));
await shot('overview-top');
// Tracker
await page.mouse.wheel(0, 400);
await page.waitForTimeout(800);
const bars = page.locator('button[aria-label^="Repetarea"]');
const nBars = await bars.count();
ok('Tracker: one bar per rep', nBars === 8, `${nBars} bars`);
await bars.nth(2).hover();
await page.waitForTimeout(700);
const ttxt = await page.locator('[data-slot="tooltip-content"], [role="tooltip"]').first().innerText().catch(() => '');
ok('Tracker tooltip on hover', /Rep\. 3/.test(ttxt), ttxt.slice(0, 50));
// Alex removed the bottom day strip (2026-12-05).
ok('No day strip in the patient app', (await page.locator('[data-ref="timeline-track"]').count()) === 0);
const sh = await page.evaluate(() => document.querySelector('.h-dvh').scrollHeight);
ok('Page fits his window (no scroll)', sh <= 717, `scrollHeight ${sh}`);
await shot('overview-bottom');
// Nav click
await page.locator('[data-ref="nav-pill"] a', { hasText: 'Meet' }).first().click();
await page.waitForTimeout(2000);
ok('Pill Nav opens Meet', (await page.evaluate(() => location.hash)) === '#meet' && (await page.locator('[data-ref="nav-pill"] a[aria-current="page"]').first().innerText()).includes('Meet'));
// Meet calendar
const sessDays = await page.locator('[data-meet="calendar"] button[data-date]:not([disabled])').count();
const before = await page.locator('[data-meet="detail"] h3').innerText();
const btns = page.locator('[data-meet="calendar"] button[data-date]:not([disabled])');
let after = before;
for (let i = 0; i < sessDays && after === before; i++) { await btns.nth(i).click(); await page.waitForTimeout(300); after = await page.locator('[data-meet="detail"] h3').innerText(); }
ok('Meet calendar: session days clickable, detail follows', sessDays > 2 && after !== before, `${sessDays} session days, "${before}" -> "${after}"`);
await shot('meet');
// Help upload
await go('#help');
await page.locator('[data-ref="help-file"] ~ input[type=file], input[type=file]').first().setInputFiles(clip);
await page.waitForTimeout(2500);
const label = await page.locator('[data-ref="help-frame"]').innerText();
ok('Help: Ark upload loads the chosen video', /Video de|Video ales/.test(label), label.replace(/\n/g, ' ').slice(0, 80));
await shot('help');
ok('no console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
console.log(res.join('\n'));
await browser.close();
