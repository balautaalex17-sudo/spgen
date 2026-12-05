// Build the 401+ board from captures/manifest.json + verified.json (+ ideas.json).
// Usage: node build-board.mjs <boardDir>
import fs from 'node:fs';
import path from 'node:path';

const board = process.argv[2];
const merged = path.join(board, 'board-manifest.json');
const manifest = JSON.parse(fs.readFileSync(fs.existsSync(merged) ? merged : path.join(board, 'captures', 'manifest.json'), 'utf8'));
const verified = JSON.parse(fs.readFileSync(path.join(board, 'verified.json'), 'utf8'));
const ideas = fs.existsSync(path.join(board, 'ideas.json')) ? JSON.parse(fs.readFileSync(path.join(board, 'ideas.json'), 'utf8')) : [];

const SECTIONS = [
  ['health', 'Sănătate: piese din aplicațiile de sănătate', 'Scorul recuperării, inele de obiective, harta durerii pe corp, unghiul genunchiului'],
  ['progress', 'Progresul tău: grafice în timp', 'Cât îndoi genunchiul (118° spre 130°), durerea 0-10, Repetări pe zi'],
  ['graphs', 'Tipuri de grafice noi', 'Unghiuri, greșeli pe repetare, aderență, recuperare'],
  ['numbers', 'Numere mari și titluri', '„4 din 8 repetări corecte”, 118°, „86 % făcute”'],
  ['figure', 'În jurul corpului 3D', 'Markerii numerotați, zoom și rotire'],
  ['cards', 'Carduri', 'Greșelile din set cu „Te ajută”, exercițiile din Plan'],
  ['timeline', 'Recuperare și calendar', 'Cele 12 săptămâni, pașii următori, programarea din Meet'],
  ['shop', 'Marketplace', 'Echipamentul cu prețuri'],
  ['help', 'Help și Prevention', 'Filmarea pentru kinetoterapeut, întrebările de prevenție'],
  ['motion', 'Mișcare între stări', 'Schimbarea taburilor, deschiderea unui card, setul terminat'],
  ['new', 'Noi și originale', 'Lucruri apărute recent sau pe care puține aplicații le folosesc'],
];

// Captures that show a state reached by a click, not the page at rest; one is a frame of the README's GIF.
const STATE_NOTE = {
  'cards-01': 'captură după un clic', 'motion-03': 'captură după un clic', 'motion-04': 'captură după un clic',
  'motion-10': 'captură după un clic', 'shop-media-quiz-01': 'captură după un clic', 'shop-media-quiz-03': 'captură după un clic',
  'shop-media-quiz-06': 'captură după un clic', 'timeline-calendar-15': 'captură după derulare',
  'timeline-calendar-10': 'cadru din GIF-ul din README',
};
// The scouts guessed the engine behind shadcn.io's charts; the page itself only says shadcn.io.
const libName = (s) => String(s ?? '').replace(/^shadcn\.io charts \(.*\)$/, 'shadcn.io charts');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let n = 401;
const numberOf = {};
let body = '';
for (const [id, title, inLobby] of SECTIONS) {
  const rows = verified.filter((v) => v.keep && v.section === id);
  if (!rows.length) continue;
  body += `<section><h2>${esc(title)}</h2><p class="in">În Lobby: ${esc(inLobby)}</p><div class="grid">`;
  for (const v of rows) {
    const m = manifest[v.key];
    if (!m || !m.ok) continue;
    const num = n++;
    numberOf[v.key] = num;
    const it = m.item;
    const frames = v.frames === false ? [] : m.files.filter((f) => /-f\d\.jpg$/.test(f));
    const main = v.image === 'page' && m.page ? m.page : m.files.find((f) => !/-f\d\.jpg$/.test(f));
    body += `<article><div class="num">${num}</div>
<img class="main" src="captures/${esc(main)}" alt="">
${frames.length ? `<div class="frames">${frames.map((f) => `<img src="captures/${esc(f)}" alt="">`).join('')}<span>cadre la 0,3 s și 1,2 s</span></div>` : ''}
<h3>${esc(v.caption)}</h3>
${STATE_NOTE[v.key] ? `<p class="meta">${esc(STATE_NOTE[v.key])}</p>` : ''}
<p class="meta">${esc(libName(it.library))} · ${esc(v.licence)}${it.deps ? ' · ' + esc(it.deps) : ''}${it.paid ? ' · <b>plătit</b>' : ''}</p>
<p class="idea"><b>Idee:</b> ${esc(v.idea)}</p>
<p class="meta"><a href="${esc(it.demo_url)}">${esc(it.demo_url)}</a></p>
<p class="use ${v.use === 'drop in' ? 'drop' : 'port'}">${esc(v.use)}${v.use_note ? ' (' + esc(v.use_note) + ')' : ''}</p>
</article>`;
  }
  body += `</div></section>`;
}

let ideasHtml = '';
if (ideas.length) {
  ideasHtml = `<section class="ideas"><h2>Idei: cum s-ar folosi împreună</h2>` +
    ideas.map((d) => `<div class="idea-row"><h3>${esc(d.title)}</h3><p>${esc(d.text)}</p><p class="meta">Numere: ${(d.keys || []).map((k) => numberOf[k]).filter(Boolean).join(', ') || '-'}</p></div>`).join('') +
    `</section>`;
}

const html = `<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>Lobby: componente wow (401+)</title>
<style>
body{margin:0;background:#dfdfd7;color:#121818;font:15px/1.45 "Instrument Sans",system-ui,sans-serif}
header,section{max-width:1440px;margin:0 auto;padding:28px 40px}
h1{font-size:30px;font-weight:300;margin:0 0 8px}h2{font-size:22px;font-weight:600;margin:0}
.lead{max-width:880px;color:#3f4443}.in{color:#5c605d;margin:4px 0 18px;font-size:13px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
article{background:#f0f0ec;border-radius:26px;padding:16px;position:relative}
.num{position:absolute;top:12px;left:12px;background:#121818;color:#fff;font-weight:700;border-radius:999px;padding:4px 12px;font-size:15px;z-index:2}
img.main{width:100%;height:380px;object-fit:contain;object-position:center;background:#fff;border-radius:18px;display:block}
.frames{display:flex;gap:6px;margin-top:6px;align-items:center}.frames img{width:24%;height:90px;object-fit:contain;border-radius:10px;background:#fff}.frames span{font-size:12px;color:#5c605d}
h3{font-size:16px;font-weight:600;margin:12px 0 4px}.meta{font-size:13px;color:#5c605d;margin:2px 0;word-break:break-all}
.idea{margin:6px 0;color:#3f4443}.use{display:inline-block;margin:6px 0 0;font-size:13px;font-weight:600;border-radius:999px;padding:3px 10px;background:#fff}
.use.drop{background:#f3ff47}
.ideas .idea-row{background:#f0f0ec;border-radius:22px;padding:16px 20px;margin:10px 0}
a{color:#121818}
</style></head><body>
<header><h1>Lobby: cele mai faine componente React (401+)</h1>
<p class="lead">Fiecare număr e demo-ul live al componentei, capturat azi (5 decembrie 2026) de pe pagina librăriei, la 1536 px și scalare 1,25 în Edge. Componentele care se mișcă au și două cadre mici de la început. Nimic nu e instalat. Licențele sunt verificate azi. „drop in” = codul se ia direct și se recolorează cu culorile Lobby; „read and port” = îi copiem ideea în codul nostru. Fiecare are o idee de folosire cu datele din Lobby (exemplele sunt date demonstrative). Ideile care combină mai multe componente sunt la final; prototipurile 501-503 sunt construite din primele trei.</p></header>
${body}
${ideasHtml}
</body></html>`;
fs.writeFileSync(path.join(board, 'index.html'), html);
fs.writeFileSync(path.join(board, 'numbers.json'), JSON.stringify(numberOf, null, 1));
console.log('items', Object.keys(numberOf).length, 'last', n - 1);
