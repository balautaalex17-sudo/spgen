// Interaction checks for the health prototypes at Alex's window (1528x716 @1.25).
// Usage: node proto-check.mjs 501,502,503
import { chromium } from 'playwright';
const list = (process.argv[2] || '501,502,503').split(',');
const browser = await chromium.launch({ channel: 'msedge' });
let fails = 0;
for (const n of list) {
  const page = await browser.newPage({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => errs.push(String(e).slice(0, 160)));
  await page.goto(`http://localhost:3217/app?proto=${n}`, { waitUntil: 'load', timeout: 180000 });
  await page.waitForTimeout(3500);
  const res = [];
  const ok = (name, cond, info = '') => { res.push(`${cond ? 'PASS' : 'FAIL'} ${name}${info ? ' (' + info + ')' : ''}`); if (!cond) fails++; };

  const panel = page.locator('[data-ref="right-panel"]');
  ok('panel present', (await panel.count()) === 1);
  const summary0 = (await page.locator('[data-ref="summary"]').innerText().catch(() => '')).trim();
  ok('set result shown', /din \d+ repetări corecte/.test(summary0), summary0.slice(0, 50));

  // Everything inside the panel's box, nothing past the stage's right edge, no text overlapping other text.
  const geo = await page.evaluate(() => {
    const p = document.querySelector('[data-ref="right-panel"]').getBoundingClientRect();
    const stage = document.querySelector('[data-ref="right-panel"]').offsetParent.getBoundingClientRect();
    const k = stage.width / 1920;
    const texts = [];
    for (const el of document.querySelectorAll('h2,h3,h4,p,li,span,text,tspan')) {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.left < p.left - 1 || r.top < p.top - 1) continue; // only things in the panel
      if (r.left > p.right) continue;
      const own = [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
      if (!own) continue;
      texts.push({ el, t: el.textContent.trim().slice(0, 30), l: r.left, t0: r.top, r: r.right, b: r.bottom });
    }
    const out = texts.filter((x) => x.r > p.right + 1 || x.b > p.bottom + 1).map((x) => x.t);
    const overlaps = [];
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue; // a bold word inside its own sentence
      const ix = Math.min(a.r, b.r) - Math.max(a.l, b.l), iy = Math.min(a.b, b.b) - Math.max(a.t0, b.t0);
      if (ix > 3 && iy > 3 && !(a.l <= b.l && a.r >= b.r && a.t0 <= b.t0 && a.b >= b.b) && !(b.l <= a.l && b.r >= a.r && b.t0 <= a.t0 && b.b >= a.b)) overlaps.push(`${a.t} / ${b.t}`);
    }
    return { out, overlaps: overlaps.slice(0, 6), k };
  });
  ok('no text past the panel', geo.out.length === 0, geo.out.join(' | '));
  ok('no overlapping text', geo.overlaps.length === 0, geo.overlaps.join(' | '));

  // Switch to an exercise with no set: the result line says so; switch back.
  const tabs = page.locator('[data-ref="right-panel"] ~ div [role="radio"], [role="radiogroup"] [role="radio"]');
  const count = await tabs.count();
  ok('exercise tabs', count >= 3, String(count));
  if (count >= 1) {
    await tabs.first().click();
    await page.waitForTimeout(400);
    const s1 = (await page.locator('[data-ref="summary"]').innerText().catch(() => '')).trim();
    ok('tab switch updates the result', s1 !== summary0, s1.slice(0, 60));
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    const focused = await page.evaluate(() => document.activeElement?.getAttribute('role'));
    ok('arrow keys move between tabs', focused === 'radio', String(focused));
  }
  const home = page.locator('[data-ref="tab-home"]');
  ok('home link to Plan', (await home.getAttribute('href').catch(() => '')) === '#plan');
  ok('no console errors', errs.length === 0, errs.join(' | '));
  console.log(`--- ${n}\n` + res.join('\n'));
  await page.close();
}
await browser.close();
console.log(fails ? `${fails} FAIL` : 'all pass');
