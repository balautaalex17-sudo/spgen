// Compact list of kept verified items: key, section, fit, use, name (from the manifest), first 90 chars of the idea.
import fs from 'node:fs';
import path from 'node:path';
const board = process.argv[2];
const full = process.argv[3] === 'full';
const man = JSON.parse(fs.readFileSync(path.join(board, 'captures', 'manifest.json'), 'utf8'));
const vdir = path.join(board, 'verified');
for (const f of fs.readdirSync(vdir).filter((x) => x.endsWith('.jsonl'))) {
  for (const line of fs.readFileSync(path.join(vdir, f), 'utf8').split(/\r?\n/)) {
    if (!line.trim()) continue;
    const o = JSON.parse(line);
    if (!o.keep) continue;
    const name = (man[o.key]?.item?.name || '').slice(0, 50);
    console.log(`${o.key} | ${o.section} | ${o.fit} | ${o.use} | ${name}${full ? ' || ' + (o.idea || '').slice(0, 110) : ''}`);
  }
}
