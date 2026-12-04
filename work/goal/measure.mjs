// Capture /terapeut at the picture's frame (1536 x 921) and record every [data-ref] box and fill.
// Usage (from a folder where playwright resolves): node measure.mjs <outDir> [width x height] [url]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const [out, size = '1536x921', url = 'http://localhost:3217/terapeut'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
const errs = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text().slice(0, 240)}`); });
page.on('pageerror', (e) => errs.push('pageerror: ' + String(e).slice(0, 240)));
await page.goto(url, { waitUntil: 'load', timeout: 120000 });
// The Next dev badge is not part of the screen.
await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' });
await page.waitForTimeout(7000);
await page.mouse.move(2, 2);
const tag = `${w}x${h}`;
await page.screenshot({ path: path.join(out, `app-${tag}.png`) });
const rects = await page.evaluate(() => {
  const stage = document.querySelector('[data-ref="nav-pill"]')?.closest('div[style*="scale"]');
  const m = stage ? getComputedStyle(stage).transform : 'none';
  const s = m && m.startsWith('matrix(') ? parseFloat(m.slice(7)) : 1;
  const sr = stage ? stage.getBoundingClientRect() : { left: 0, top: 0 };
  const o = {};
  for (const el of document.querySelectorAll('[data-ref]')) {
    const r = el.getBoundingClientRect();
    o[el.dataset.ref] = { x: Math.round((r.left - sr.left) / s), y: Math.round((r.top - sr.top) / s), w: Math.round(r.width / s), h: Math.round(r.height / s), bg: getComputedStyle(el).backgroundColor };
  }
  // Overflow check: any text box wider than its parent.
  const over = [];
  for (const el of document.querySelectorAll('h1,h2,h3,p,span,a,button,div')) {
    if (el.children.length === 0 && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible') over.push((el.textContent || '').slice(0, 40));
  }
  return { scale: s, rects: o, overflow: over.slice(0, 20), doc: { w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight } };
});
fs.writeFileSync(path.join(out, `rects-${tag}.json`), JSON.stringify(rects, null, 1));
console.log('scale', rects.scale, 'doc', rects.doc, 'refs', Object.keys(rects.rects).length, 'errors', errs.length);
for (const e of errs.slice(0, 10)) console.log('   ', e);
await browser.close();
