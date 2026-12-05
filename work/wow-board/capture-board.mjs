// Capture every scout candidate's live demo at Alex's window size (1536 CSS, deviceScaleFactor 1.25, Edge).
// Usage: node capture-board.mjs <boardDir> [onlyKeysOrLensesCsv] [selectorsJson]
// Reads <boardDir>/scouts/*.jsonl, dedupes, writes <boardDir>/captures/<key>.jpg (+ -f1/-f2 frames for motion,
// + -page.jpg = the top of the page as loaded) and <boardDir>/captures/manifest.json.
// Element: the scout's selector, else an override from selectorsJson ({key: selector}), else an automatic pick
// (the first big visible svg/canvas/video/iframe outside header/nav/aside/footer, widened to its preview box).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

// Optional 4th arg: a manifest file of its own (verifier recaptures), overlaid on manifest.json by merge-verified.mjs.
const [board, only, selFile, manFile] = process.argv.slice(2);
const outDir = path.join(board, 'captures');
fs.mkdirSync(outDir, { recursive: true });
const overrides = selFile && fs.existsSync(selFile) ? JSON.parse(fs.readFileSync(selFile, 'utf8')) : {};

const items = [];
const seen = new Set();
for (const f of fs.readdirSync(path.join(board, 'scouts')).filter((x) => x.endsWith('.jsonl')).sort()) {
  const lens = f.replace('.jsonl', '');
  for (const line of fs.readFileSync(path.join(board, 'scouts', f), 'utf8').split(/\r?\n/)) {
    if (!line.trim()) continue;
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    const k = (o.demo_url || '') + '|' + (o.selector || '') + '|' + (o.name || '').toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    items.push({ ...o, lens });
  }
}
const perLens = {};
items.forEach((it) => {
  perLens[it.lens] = (perLens[it.lens] || 0) + 1;
  it.key = `${it.lens}-${String(perLens[it.lens]).padStart(2, '0')}`;
});
const todo = only ? items.filter((it) => only.split(',').some((o) => o === it.key || o === it.lens)) : items;

const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 1536, height: 900 }, deviceScaleFactor: 1.25, colorScheme: 'light', locale: 'en-US' });
// Docs sites that default to dark (next-themes etc.): ask for light before their scripts run.
await ctx.addInitScript(() => {
  try {
    for (const k of ['theme', 'color-theme', 'vite-ui-theme', 'nextra-theme', 'mantine-color-scheme-value', 'chakra-ui-color-mode']) localStorage.setItem(k, 'light');
  } catch {}
});
const manifestPath = manFile ? path.resolve(manFile) : path.join(outDir, 'manifest.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};

const DECLINE = /^(reject all|decline|necessary only|only necessary|reject|refuse|deny|got it|accept necessary)$/i;
async function dismiss(page) {
  for (const b of await page.locator('button, a[role=button]').all().catch(() => [])) {
    const t = ((await b.innerText().catch(() => '')) || '').trim();
    if (DECLINE.test(t)) { await b.click({ timeout: 1000 }).catch(() => {}); break; }
  }
}

// Mark the automatic demo pick with data-autocrop and return its locator (or null).
async function autoPick(page) {
  const ok = await page.evaluate(() => {
    document.querySelectorAll('[data-autocrop]').forEach((e) => e.removeAttribute('data-autocrop'));
    const vis = (el) => {
      const cs = getComputedStyle(el);
      return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05;
    };
    const cands = [...document.querySelectorAll('svg, canvas, video, iframe')].filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 160 || r.height < 110) return false;
      if (el.closest('header, nav, aside, footer, [role=navigation], [role=banner]')) return false;
      if (el.parentElement && el.parentElement.closest('svg')) return false;
      return vis(el);
    });
    if (!cands.length) {
      // DOM-only demos: the first visible preview panel that is not a code block.
      const panel = [...document.querySelectorAll('[role=tabpanel], [data-slot*=preview], [class*=preview i]')].find((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 240 && r.height > 160 && r.width < 1300 && vis(el) && !el.querySelector('pre, code') && !el.closest('nav, aside, header, footer');
      });
      if (!panel) return false;
      panel.setAttribute('data-autocrop', '1');
      return true;
    }
    const area = (el) => { const r = el.getBoundingClientRect(); return r.width * r.height; };
    const max = Math.max(...cands.map(area));
    const pick = cands.find((el) => area(el) >= 0.4 * max);
    const r0 = pick.getBoundingClientRect();
    let box = pick;
    for (let p = pick.parentElement; p && p !== document.body; p = p.parentElement) {
      const r = p.getBoundingClientRect();
      if (r.width > Math.min(1240, Math.max(r0.width * 2.8, 520)) || r.height > Math.min(860, Math.max(r0.height * 2.6, 380))) break;
      box = p;
    }
    box.setAttribute('data-autocrop', '1');
    return true;
  });
  return ok ? page.locator('[data-autocrop]').first() : null;
}

async function findEl(page, it) {
  const sel = overrides[it.key] || it.selector;
  if (sel) {
    const el = page.locator(sel).first();
    if (await el.count().catch(() => 0)) return { el, how: overrides[it.key] ? 'override' : 'scout' };
  }
  const el = await autoPick(page);
  return { el, how: el ? 'auto' : 'none' };
}

async function captureOne(it) {
  const page = await ctx.newPage();
  const rec = { key: it.key, name: it.name, library: it.library, lens: it.lens, demo_url: it.demo_url, ok: false, files: [] };
  try {
    await page.goto(it.demo_url, { waitUntil: 'load', timeout: 45000 });
    await page.waitForTimeout(2500);
    await dismiss(page);
    await page.screenshot({ path: path.join(outDir, `${it.key}-page.jpg`), type: 'jpeg', quality: 80 });
    rec.page = `${it.key}-page.jpg`;
    let { el, how } = await findEl(page, it);
    rec.how = how;
    const shoot = async (suffix) => {
      const file = path.join(outDir, `${it.key}${suffix}.jpg`);
      if (el) {
        await el.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(1200); // lazy iframes (shadcn.io previews) load only once scrolled into view
      }
      const box = el ? await el.boundingBox().catch(() => null) : null;
      if (box && box.width > 40 && box.height > 40) {
        const pad = 16;
        const x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad);
        const clip = { x, y, width: Math.min(1536 - x, box.width + pad * 2), height: Math.min(900 - y, box.height + pad * 2) };
        await page.screenshot({ path: file, type: 'jpeg', quality: 85, clip });
      } else {
        await page.screenshot({ path: file, type: 'jpeg', quality: 85 });
      }
      rec.files.push(path.basename(file));
    };
    const moving = /motion|gsap|framer|three|lottie|rive|shader/i.test(it.deps || '') || it.lens === 'motion';
    if (moving) {
      await page.reload({ waitUntil: 'load', timeout: 45000 }).catch(() => {});
      await dismiss(page);
      ({ el } = await findEl(page, it));
      await page.waitForTimeout(300); await shoot('-f1');
      await page.waitForTimeout(900); await shoot('-f2');
      await page.waitForTimeout(2300); await shoot('');
    } else {
      await shoot('');
    }
    rec.ok = true;
    rec.element = !!el;
  } catch (e) {
    rec.error = String(e).slice(0, 200);
  }
  manifest[it.key] = { ...rec, item: it };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1));
  console.log(rec.ok ? 'ok ' : 'ERR', it.key, rec.how || '', it.name, rec.error || '');
  await page.close();
}

// Three pages at a time; one process owns the manifest.
const queue = [...todo];
await Promise.all([0, 1, 2].map(async () => { while (queue.length) await captureOne(queue.shift()); }));
await browser.close();
console.log('done', todo.length);
