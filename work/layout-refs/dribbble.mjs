// Dribbble search (signed out): shot id, title, designer, image and teaser video per card.
// Usage: node dribbble.mjs <outDir> "<query1>|<query2>|..."
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const out = process.argv[2];
const queries = process.argv[3].split('|');
fs.mkdirSync(path.join(out, 'img'), { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1536, height: 900 } });
const all = {};
for (const q of queries) {
  await page.goto(`https://dribbble.com/search/${encodeURIComponent(q)}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 1600); await page.waitForTimeout(700); }
  const cards = await page.evaluate(() => [...document.querySelectorAll('[id^=screenshot-]')].map((c) => {
    const a = c.querySelector('a[href*="/shots/"]');
    const img = c.querySelector('img');
    const ss = img?.getAttribute('srcset') || img?.getAttribute('data-srcset') || '';
    const last = ss.split(',').map((s) => s.trim().split(' ')[0]).filter(Boolean).pop();
    const vid = c.querySelector('video source, video');
    return {
      id: c.id.replace('screenshot-', ''),
      href: a ? a.href : '',
      title: (c.querySelector('.shot-title')?.textContent || img?.alt || '').trim(),
      by: (c.querySelector('.display-name')?.textContent || '').trim(),
      img: last || img?.src || '',
      video: vid?.getAttribute('src') || vid?.getAttribute('data-src') || '',
    };
  }));
  let n = 0;
  for (const c of cards) {
    if (!c.id || all[c.id]) continue;
    all[c.id] = { ...c, query: q };
    n++;
  }
  console.log(q, cards.length, 'new', n);
  fs.writeFileSync(path.join(out, 'shots.json'), JSON.stringify(all, null, 1));
}
fs.writeFileSync(path.join(out, 'shots.json'), JSON.stringify(all, null, 1));
// Small copies for contact sheets.
let i = 0;
for (const s of Object.values(all)) {
  if (!s.img) continue;
  const u = s.img.replace(/\?.*$/, '') + '?resize=800x600&vertical=center';
  try {
    const r = await fetch(u);
    if (r.ok) fs.writeFileSync(path.join(out, 'img', `d${s.id}.jpg`), Buffer.from(await r.arrayBuffer()));
    i++;
  } catch {}
}
console.log('shots', Object.keys(all).length, 'images', i);
await browser.close();
