// Merge the verifiers' output into what build-board.mjs reads.
// Usage: node merge-verified.mjs <boardDir>
// In:  captures/manifest.json (full run) overlaid with verified/manifest-*.json (recaptures), verified/*.jsonl
// Out: board-manifest.json, verified.json (kept + dropped, kept sorted by section then fit), a printed summary.
import fs from 'node:fs';
import path from 'node:path';

const board = process.argv[2];
const vdir = path.join(board, 'verified');
const manifest = JSON.parse(fs.readFileSync(path.join(board, 'captures', 'manifest.json'), 'utf8'));
for (const f of fs.readdirSync(vdir).filter((x) => /^manifest-.*\.json$/.test(x))) {
  const over = JSON.parse(fs.readFileSync(path.join(vdir, f), 'utf8'));
  for (const [k, v] of Object.entries(over)) if (v.ok) manifest[k] = v;
}
fs.writeFileSync(path.join(board, 'board-manifest.json'), JSON.stringify(manifest, null, 1));

const byKey = {};
for (const f of fs.readdirSync(vdir).filter((x) => x.endsWith('.jsonl'))) {
  for (const line of fs.readFileSync(path.join(vdir, f), 'utf8').split(/\r?\n/)) {
    if (!line.trim()) continue;
    try { const o = JSON.parse(line); byKey[o.key] = { ...o, group: f.replace('.jsonl', '') }; } catch { console.log('bad line in', f, line.slice(0, 80)); }
  }
}
const all = Object.values(byKey);
const norm = (u) => String(u || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/+(?=#|$)/, '');

// One demo found by two lenses: same page and one name contains the other. Keep the higher fit.
const nm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const keptSoFar = [];
for (const v of all.filter((x) => x.keep).sort((a, b) => (b.fit || 0) - (a.fit || 0))) {
  const m = manifest[v.key];
  if (!m || !m.ok) { v.keep = false; v.drop_reason = 'no capture'; continue; }
  const u = norm(m.item.demo_url), n = nm(m.item.name);
  const twin = keptSoFar.find((o) => o.u === u && (o.n.includes(n) || n.includes(o.n)));
  if (twin) { v.keep = false; v.drop_reason = `duplicate of ${twin.key}`; continue; }
  keptSoFar.push({ key: v.key, u, n });
}

// Twins found on different pages by two lenses, compared by eye (2026-12-05): same component, keep one.
const TWIN = {
  'shop-media-quiz-13': 'cards-08', // Throw Deck
  'timeline-calendar-08': 'motion-11', // iOS wheel picker
  'new-original-07': 'graph-types-04', // waffle, identical capture
  'graph-types-01': 'new-original-05', // tick gauge with ruler and needle
};
for (const v of all) if (v.keep && TWIN[v.key] && byKey[TWIN[v.key]]?.keep) { v.keep = false; v.drop_reason = `duplicate of ${TWIN[v.key]}`; }

// The health scout's finds get their own first section (Alex: "health related as much").
for (const v of all) if (v.keep && v.key.startsWith('health-')) v.section = 'health';
const ORDER = ['health', 'progress', 'graphs', 'numbers', 'figure', 'cards', 'timeline', 'shop', 'help', 'motion', 'new'];
const kept = all.filter((v) => v.keep).sort((a, b) => ORDER.indexOf(a.section) - ORDER.indexOf(b.section) || (b.fit || 0) - (a.fit || 0));
const dropped = all.filter((v) => !v.keep);
fs.writeFileSync(path.join(board, 'verified.json'), JSON.stringify([...kept, ...dropped], null, 1));

const count = (arr, f) => arr.reduce((acc, x) => ((acc[f(x)] = (acc[f(x)] || 0) + 1), acc), {});
const allKeys = Object.keys(manifest);
console.log('verified', all.length, 'of', allKeys.length, 'captured; missing:', allKeys.filter((k) => !byKey[k]).join(', ') || 'none');
console.log('kept', kept.length, count(kept, (v) => v.section));
console.log('dropped', dropped.length, count(dropped, (v) => String(v.drop_reason || '?').split(/[:;(]/)[0].slice(0, 40)));
console.log('licence not checked:', kept.filter((v) => /not checked/i.test(v.licence || '')).map((v) => v.key).join(', ') || 'none');
console.log('bad section:', kept.filter((v) => !ORDER.includes(v.section)).map((v) => `${v.key}=${v.section}`).join(', ') || 'none');
