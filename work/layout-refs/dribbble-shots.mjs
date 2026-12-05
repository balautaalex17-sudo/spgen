// Open each picked Dribbble shot page: designer, full image, any mp4. Saves after every shot.
// Usage: node dribbble-shots.mjs <picks.json> <outDir>
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const picks = JSON.parse(fs.readFileSync(process.argv[2], 'utf8').replace(/^﻿/, ''));
const out = process.argv[3];
fs.mkdirSync(out, { recursive: true });
const metaFile = path.join(out, 'shots-full.json');
const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1536, height: 900 } });
for (const p of picks) {
  if (meta[p.id]?.img) continue;
  try {
    await page.goto(p.href, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(2500);
    const info = await page.evaluate(() => {
      const og = document.querySelector('meta[property="og:title"]')?.content || '';
      const imgs = [...document.querySelectorAll('img')].map((i) => {
        const ss = i.getAttribute('srcset') || i.getAttribute('data-srcset') || '';
        return ss.split(',').map((s) => s.trim().split(' ')[0]).filter(Boolean).pop() || i.src;
      }).filter((u) => /cdn\.dribbble\.com\/userupload/.test(u));
      const vids = [...document.querySelectorAll('video, video source')].map((v) => v.getAttribute('src') || v.getAttribute('data-src') || '').filter((u) => /\.mp4/.test(u));
      return { og, imgs: [...new Set(imgs.map((u) => u.replace(/\?.*$/, '')))], vids: [...new Set(vids)] };
    });
    const rec = { ...p, og: info.og, imgs: info.imgs.slice(0, 6), vids: info.vids.slice(0, 3) };
    const first = rec.imgs[0];
    if (first) {
      const r = await fetch(first + '?resize=1600x1200&vertical=center');
      if (r.ok) { fs.writeFileSync(path.join(out, `d${p.n}.jpg`), Buffer.from(await r.arrayBuffer())); rec.img = `d${p.n}.jpg`; }
    }
    if (rec.vids[0]) {
      const r = await fetch(rec.vids[0]);
      if (r.ok) { fs.writeFileSync(path.join(out, `d${p.n}.mp4`), Buffer.from(await r.arrayBuffer())); rec.mp4 = `d${p.n}.mp4`; }
    }
    meta[p.id] = rec;
    console.log(p.n, '|', info.og.slice(0, 80), '| imgs', info.imgs.length, '| vids', info.vids.length);
  } catch (e) {
    console.log(p.n, 'failed', String(e).slice(0, 120));
  }
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 1));
}
await browser.close();
