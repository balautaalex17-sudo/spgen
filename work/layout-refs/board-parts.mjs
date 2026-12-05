// Capture a board's index.html in ~1100 px wide JPG parts, cut at card/section tops.
// Usage: node board-parts.mjs <boardDir> [maxPartHeight=1900]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const board = path.resolve(process.argv[2]);
const maxH = Number(process.argv[3] || 1900);
const types = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json', '.gif': 'image/gif' };
const server = http.createServer((req, res) => {
  const p = path.join(board, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
  if (!p.startsWith(board) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1100, height: 1000 }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load' });
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
});
const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')));
const { cuts, total } = await page.evaluate(() => {
  const ys = new Set([0]);
  for (const el of document.querySelectorAll('section, article, .idea-row, .idea')) ys.add(Math.round(el.getBoundingClientRect().top + scrollY) - 12);
  return { cuts: [...ys].filter((y) => y >= 0).sort((a, b) => a - b), total: document.documentElement.scrollHeight };
});
cuts.push(total);
// Greedy: take the farthest cut that keeps the part under maxH.
const parts = [];
let start = 0;
while (start < total) {
  let end = cuts.filter((y) => y > start && y - start <= maxH).pop();
  if (!end) end = Math.min(total, start + maxH);
  parts.push([start, end]);
  start = end;
}
const out = path.join(board, 'parts');
fs.mkdirSync(out, { recursive: true });
let i = 1;
for (const [a, b] of parts) {
  await page.setViewportSize({ width: 1100, height: b - a });
  await page.evaluate((y) => window.scrollTo(0, y), a);
  await page.waitForTimeout(150);
  const f = path.join(out, `part-${String(i++).padStart(2, '0')}.jpg`);
  await page.screenshot({ path: f, type: 'jpeg', quality: 82 });
}
console.log('parts', parts.length, 'total', total, 'broken images', broken.length, broken.slice(0, 5).join(' '));
await browser.close();
server.close();
