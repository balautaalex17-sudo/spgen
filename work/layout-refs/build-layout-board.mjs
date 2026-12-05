// Build the 601+ layout reference board (health panel) from items.json + captions.jsonl.
// Usage: node build-layout-board.mjs <boardDir> <items.json> <captions.jsonl>
import fs from 'node:fs';
import path from 'node:path';

const [board, itemsFile, capFile] = process.argv.slice(2);
const items = JSON.parse(fs.readFileSync(itemsFile, 'utf8').replace(/^﻿/, ''));
const caps = {};
for (const line of fs.readFileSync(capFile, 'utf8').split(/\r?\n/)) {
  if (!line.trim()) continue;
  try { const o = JSON.parse(line); caps[o.key] = o; } catch { console.log('bad line', line.slice(0, 60)); }
}
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The three cards from the 4 December board (docs/reviews/lobby-refs-2026-12-04 in the main checkout), captions written from the images.
const OLD = [
  { key: 'old-77', img: 'old-77.jpg', kind: 'Designer concept (Dribbble), nr. 77 pe tabla din 4 decembrie', title: 'Motus · Samir Fahlane', url: 'https://dribbble.com/shots/27876816',
    caption: 'Site și telefon: un genunchi de sticlă care strălucește roșu în centru, titlul mare „Rehab built around your next match.” cu ultimele cuvinte în roșu și patru cifre dedesubt; pe telefon, „Week 4” cu 2/5 într-un inel.',
    take: 'genunchiul randat mare ca obiect principal, cu un singur punct de culoare acolo unde e problema; e deja în docs/plan/inspo/2-motus.jpg.' },
  { key: 'old-53', img: 'old-53.png', kind: 'Marketing image, nr. 53 pe tabla din 4 decembrie', title: 'Kemtai CARE', url: 'https://kemtai.com/kemtai-care-end-to-end/',
    caption: 'Lista exercițiilor cu scor (81 %, 73 %), iar la cel deschis două omulețe din linii, „Me” lângă „Baseline”, segmentul greșit în roșu, sfaturile și repetările în dreapta și puncte colorate pe bara de timp.',
    take: 'setul trimis arătat ca omuleț lângă mișcarea corectă, cu greșelile ca puncte pe bara de timp, în loc de cardurile de text.' },
  { key: 'old-67', img: 'old-67.jpg', kind: 'Store screenshot, nr. 67 pe tabla din 4 decembrie', title: 'Hinge Health', url: 'https://apps.apple.com/us/app/hinge-health/id1429270372',
    caption: 'Un inel verde mare cu „5/5 Weekly Goal”, dedesubt două cifre mici cu iconițe (5 sesiuni, 1 săptămână la rând) și un calendar pe lună.',
    take: 'o singură fracție mare într-un inel ca prim lucru, cu două cifre mici sub ea.' },
];

const SECTIONS = [
  ['old', 'Din cercetarea din 4 decembrie', 'Cele trei carduri de pe tabla de atunci care se potrivesc panoului din dreapta (numerele vechi sunt în eticheta fiecăruia).'],
  ['body', 'Corpul ca obiect principal', 'Genunchiul sau corpul mare în centru, cu cifrele așezate pe el.'],
  ['score', 'O cifră mare cu personalitate', 'Un număr sau un inel care se vede primul, cu restul mic în jur.'],
  ['photo', 'Fotografie sau video care duce ecranul', 'O persoană sau un peisaj în spate, cifrele deasupra.'],
  ['clinic', 'Panouri de recuperare și kinetoterapie', 'Ecrane făcute chiar pentru recuperare, ca structură.'],
  ['app', 'Aplicații reale, din App Store', 'Ecrane din aplicații lansate, din galeriile lor din App Store (imaginea are banda lor de marketing).'],
];

const rows = { old: OLD.map((o) => ({ ...o, frames: [], section: 'old' })) };
for (const it of items) {
  const c = caps[it.key];
  if (!c || c.keep === false) continue;
  const raw = path.join(board, 'raw');
  const img = fs.readdirSync(raw).find((f) => f === `${it.key}.jpg`);
  const frames = (it.frames || []).length ? [1, 2, 3, 4].map((i) => `${it.key}-f${i}.jpg`).filter((f) => fs.existsSync(path.join(raw, f))) : [];
  (rows[c.section] ||= []).push({ ...it, ...c, img, frames, mp4: fs.existsSync(path.join(raw, `${it.key}.mp4`)) ? `${it.key}.mp4` : '' });
}
for (const k of Object.keys(rows)) if (k !== 'old') rows[k].sort((a, b) => (b.charisma + b.fit) - (a.charisma + a.fit));

let n = 601;
const numberOf = {};
let body = '';
for (const [id, title, lead] of SECTIONS) {
  const list = rows[id] || [];
  if (!list.length) continue;
  body += `<section><h2>${esc(title)}</h2><p class="in">${esc(lead)}</p><div class="grid">`;
  for (const r of list) {
    const num = n++;
    numberOf[r.key] = num;
    body += `<article><div class="num">${num}</div>
<img class="main" src="raw/${esc(r.img)}" alt="">
${r.frames.length ? `<div class="frames">${r.frames.map((f) => `<img src="raw/${esc(f)}" alt="">`).join('')}</div><p class="fr">Se mișcă (cadre din videoul lui): ${esc(r.motion || '')}</p>` : ''}
<p class="kind">${esc(r.kind)} · <b>${esc(r.title)}</b></p>
<h3>${esc(r.caption)}</h3>
<p class="take"><b>Pentru Lobby:</b> ${esc(r.take)}</p>
<p class="meta"><a href="${esc(r.url)}">${esc(String(r.url).replace(/^https?:\/\/(www\.)?/, '').slice(0, 70))}</a></p>
</article>`;
  }
  body += `</div></section>`;
}

// Content ideas for the panel, each pointing at the refs whose layout fits it.
const ideasFile = path.join(board, 'ideas.json');
let ideasHtml = '';
if (fs.existsSync(ideasFile)) {
  const ideas = JSON.parse(fs.readFileSync(ideasFile, 'utf8'));
  ideasHtml = `<section class="ideas"><h2>Ce punem în panou: 5 idei</h2><p class="in">Fiecare idee răspunde la o singură întrebare pe care o are pacientul când deschide aplicația, și are un singur lucru mare. Numerele de la final arată ecranele de mai jos care se potrivesc.</p><div class="igrid">` +
    ideas.map((d) => `<div class="idea"><div class="iid">${esc(d.id)}</div><h3>${esc(d.title)}</h3><p class="q">„${esc(d.question)}”</p>
<p><b>Primul lucru:</b> ${esc(d.first)}</p><p><b>Apoi:</b> ${esc(d.then)}</p><p><b>Mișcare:</b> ${esc(d.motion)}</p><p class="meta"><b>Date:</b> ${esc(d.data)}</p>
<p class="meta"><b>Ecrane:</b> ${(d.refs || []).map((k) => numberOf[k]).filter(Boolean).join(', ') || '-'}${d.board401 ? ' · ' + esc(d.board401) : ''}</p></div>`).join('') +
    `</div></section>`;
}

const html = `<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>Lobby: layout pentru panoul de sănătate (601+)</title>
<style>
body{margin:0;background:#dfdfd7;color:#121818;font:15px/1.45 "Instrument Sans",system-ui,sans-serif}
header,section{max-width:1440px;margin:0 auto;padding:28px 40px}
h1{font-size:30px;font-weight:300;margin:0 0 8px}h2{font-size:22px;font-weight:600;margin:0}
.lead{max-width:900px;color:#3f4443}.in{color:#5c605d;margin:4px 0 18px;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
article{background:#f0f0ec;border-radius:26px;padding:16px;position:relative}
.num{position:absolute;top:12px;left:12px;background:#121818;color:#fff;font-weight:700;border-radius:999px;padding:4px 12px;font-size:15px;z-index:2}
img.main{width:100%;height:400px;object-fit:contain;background:#fff;border-radius:18px;display:block}
.frames{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px}.frames img{width:100%;height:96px;object-fit:cover;border-radius:10px;background:#fff}
.fr{font-size:13px;color:#3f4443;margin:6px 0 0}
.kind{font-size:13px;color:#5c605d;margin:12px 0 2px}
h3{font-size:16px;font-weight:500;margin:4px 0}.take{margin:6px 0;color:#3f4443}
.meta{font-size:13px;color:#5c605d;margin:2px 0;word-break:break-all}a{color:#121818}
.igrid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}.idea{background:#fff;border-radius:26px;padding:20px 24px;position:relative}
.idea h3{font-size:20px;font-weight:600;margin:0 0 2px 44px}.idea .q{margin:0 0 10px 44px;color:#5c605d}.idea p{margin:6px 0}
.iid{position:absolute;top:18px;left:20px;width:32px;height:32px;border-radius:999px;background:#f3ff47;font-weight:700;display:grid;place-items:center}
</style></head><body>
<header><h1>Lobby: ecrane de copiat pentru panoul de sănătate (601+)</h1>
<p class="lead">Pentru panoul din dreapta al Overview-ului: ecrane care atrag atenția și au o ordine clară, cu mișcare unde există. „Designer concept” = imagine de pe Dribbble, nu o aplicație lansată; „Store screenshot” = aplicația reală, din App Store. Cele care se mișcă au patru cadre din videoul lor (videourile sunt în raw/). Întâi cele 5 idei despre ce să arate panoul (A-E), apoi ecranele. Alege o idee și un ecran pentru aspect (de exemplu „A cu 6xx”) și le copiez în panou cu datele din Lobby.</p></header>
${ideasHtml}
${body}
</body></html>`;
fs.writeFileSync(path.join(board, 'index.html'), html);
fs.writeFileSync(path.join(board, 'numbers.json'), JSON.stringify(numberOf, null, 1));
console.log('items', Object.keys(numberOf).length, 'last', n - 1, 'missing captions', items.filter((i) => !caps[i.key]).map((i) => i.key).join(',') || 'none');
