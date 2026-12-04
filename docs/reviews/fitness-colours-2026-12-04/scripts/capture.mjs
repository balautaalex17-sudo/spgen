// Captures the first two screens of each site at 1536 x 864 and measures colours two ways:
//   1. roles from computed styles (surfaces, text, buttons, saturated colours), read in the page
//   2. a sampled pixel palette of the screenshot (photos and video dominate it, so it is labelled "sampled")
// Cookie banners are hidden with CSS, never accepted. Usage: node capture.mjs [slug ...]
import { chromium } from 'file:///C:/Users/cycla/.claude/skills/playwright-skill/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const sites = JSON.parse(fs.readFileSync(path.join(here, 'sites.json'), 'utf8'));
const only = process.argv.slice(2);
const todo = sites.filter((s) => only.length === 0 || only.includes(s.slug));

const HIDE_CSS = `
#onetrust-consent-sdk,#onetrust-banner-sdk,.onetrust-pc-dark-filter,#CybotCookiebotDialog,#CybotCookiebotDialogBodyUnderlay,
#usercentrics-root,#truste-consent-track,.osano-cm-window,.cc-window,.cc-banner,#cookie-law-info-bar,#cmpbox,#cmpbox2,
.didomi-popup-container,#didomi-host,#sp_message_container_1,[id^="sp_message_container"],.qc-cmp2-container,#qc-cmp2-container,
[id*="cookie" i][role="dialog"],[class*="cookie-banner" i],[class*="cookie-consent" i],[class*="cookieconsent" i],[id*="cookie-banner" i],
[id*="consent" i][role="dialog"],[class*="consent-banner" i],[class*="CookieBanner" i],[class*="cookiebanner" i],[aria-label*="cookie" i],
[aria-label*="consent" i],[data-testid*="cookie" i],[data-testid*="consent" i],[class*="gdpr" i][class*="banner" i]
{display:none !important;visibility:hidden !important}
html,body{overflow:auto !important}
`;

// Runs in the page. Returns raw measurements for the current viewport.
function measure() {
  const vw = innerWidth, vh = innerHeight;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => {
    if (!c || c === 'transparent') return [0, 0, 0, 0];
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = '#000';
    cx.fillStyle = c;
    cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const hex = (a) => '#' + [a[0], a[1], a[2]].map((v) => v.toString(16).padStart(2, '0')).join('');
  const sat = (a) => {
    const r = a[0] / 255, g = a[1] / 255, b = a[2] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return 0;
    const d = mx - mn;
    return l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  };
  const lum = (a) => 0.2126 * (a[0] / 255) + 0.7152 * (a[1] / 255) + 0.0722 * (a[2] / 255);

  // Surfaces: for each grid point, first opaque background up the tree, or "media" for pictures.
  const surf = {};
  let media = 0, total = 0;
  const NX = 32, NY = 18;
  for (let i = 0; i < NX; i++) {
    for (let j = 0; j < NY; j++) {
      total++;
      const el = document.elementFromPoint(((i + 0.5) * vw) / NX, ((j + 0.5) * vh) / NY);
      let got = null, isMedia = false;
      for (let e = el; e; e = e.parentElement) {
        const tn = e.tagName;
        if (tn === 'IMG' || tn === 'VIDEO' || tn === 'CANVAS' || tn === 'PICTURE') { isMedia = true; break; }
        const cs = getComputedStyle(e);
        if (cs.backgroundImage !== 'none') { isMedia = true; break; }
        const bg = rgba(cs.backgroundColor);
        if (bg[3] >= 0.9) { got = hex(bg); break; }
      }
      if (isMedia) media++;
      else { const k = got || '#ffffff'; surf[k] = (surf[k] || 0) + 1; }
    }
  }

  // Text colours by character count, and the first visible h1.
  const text = {};
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = tw.nextNode())) {
    const t = n.nodeValue.trim();
    if (t.length < 2) continue;
    const p = n.parentElement;
    if (!p) continue;
    const r = p.getBoundingClientRect();
    if (r.width === 0 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
    const cs = getComputedStyle(p);
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.3) continue;
    const c = rgba(cs.color);
    if (c[3] < 0.5) continue;
    const k = hex(c);
    text[k] = (text[k] || 0) + t.length;
  }
  let h1 = null;
  for (const e of document.querySelectorAll('h1')) {
    const r = e.getBoundingClientRect();
    if (r.width > 0 && r.bottom > 0 && r.top < vh) {
      const cs = getComputedStyle(e);
      h1 = { text: e.innerText.trim().slice(0, 80), color: hex(rgba(cs.color)), size: cs.fontSize, family: cs.fontFamily.split(',')[0].replace(/["']/g, '') };
      break;
    }
  }

  // Buttons and links with a filled background.
  const ctas = [];
  for (const e of document.querySelectorAll('a,button,[role=button],input[type=submit]')) {
    const r = e.getBoundingClientRect();
    if (r.width < 60 || r.height < 28 || r.height > 100 || r.width * r.height > 70000) continue;
    if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.5) continue;
    const bg = rgba(cs.backgroundColor);
    const hasImg = cs.backgroundImage !== 'none';
    const txt = (e.innerText || e.value || '').trim().replace(/\s+/g, ' ');
    if (!txt || txt.length > 40) continue;
    if (bg[3] < 0.9 && !hasImg) continue;
    const px = Math.min(vw - 1, Math.max(0, r.left + r.width / 2)), py = Math.min(vh - 1, Math.max(0, r.top + r.height / 2));
    const top = document.elementFromPoint(px, py);
    if (!top || !(e === top || e.contains(top))) continue;
    ctas.push({
      text: txt.slice(0, 28), bg: hex(bg), bgAlpha: bg[3], hasImg, color: hex(rgba(cs.color)),
      rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
      inHeader: !!e.closest('header,nav'), radius: cs.borderRadius,
    });
  }

  // Saturated colours in styles, weighted by area (backgrounds) or characters (text).
  const acc = {};
  const add = (a, w) => {
    if (a[3] < 0.9) return;
    const s = sat(a), l = lum(a);
    if (s < 0.3 || l < 0.08 || l > 0.93) return;
    const k = hex(a);
    acc[k] = (acc[k] || 0) + w;
  };
  let seen = 0;
  for (const e of document.querySelectorAll('body *')) {
    if (++seen > 4000) break;
    const r = e.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const w = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
    if (w > 0 && w < vw * vh * 0.5) add(rgba(cs.backgroundColor), w);
    if (e.children.length === 0 && (e.textContent || '').trim().length > 1) add(rgba(cs.color), (e.textContent || '').trim().length * 120);
    if (e instanceof SVGElement && w > 0 && w < 40000) { add(rgba(cs.fill), w * 0.5); add(rgba(cs.stroke), w * 0.2); }
  }

  const theme = document.querySelector('meta[name="theme-color"]');
  const body = (document.body.innerText || '').slice(0, 700);
  return {
    surfaces: surf, media: media / total, text, h1, ctas, accents: acc,
    themeColor: theme ? theme.content : null, title: document.title,
    blockedHint: /captcha|verify you are human|access denied|just a moment|attention required|are you a robot|unusual traffic|pardon our interruption|request blocked|checking your browser/i.test(body + ' ' + document.title),
    bodyLen: (document.body.innerText || '').length,
  };
}

// Runs in a blank page: sampled palette of a screenshot, and the dominant colour inside rectangles.
async function analyse(util, b64, rects) {
  return util.evaluate(async ({ b64, rects }) => {
    const img = new Image();
    img.src = 'data:image/jpeg;base64,' + b64;
    await img.decode();
    const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
    const cluster = (d, step) => {
      const bins = new Map();
      for (let i = 0; i < d.length; i += 4 * step) {
        const k = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
        const b = bins.get(k) || { n: 0, r: 0, g: 0, b: 0 };
        b.n++; b.r += d[i]; b.g += d[i + 1]; b.b += d[i + 2];
        bins.set(k, b);
      }
      const arr = [...bins.values()].sort((a, b) => b.n - a.n);
      const cl = [];
      for (const b of arr) {
        const r = b.r / b.n, g = b.g / b.n, bl = b.b / b.n;
        let best = null, bd = 1e9;
        for (const c of cl) { const dd = Math.hypot(r - c.r, g - c.g, bl - c.b); if (dd < bd) { bd = dd; best = c; } }
        if (best && bd < 34) {
          const n = best.n + b.n;
          best.r = (best.r * best.n + r * b.n) / n; best.g = (best.g * best.n + g * b.n) / n; best.b = (best.b * best.n + bl * b.n) / n; best.n = n;
        } else cl.push({ r, g, b: bl, n: b.n });
      }
      const tot = cl.reduce((a, c) => a + c.n, 0);
      return cl.sort((a, b) => b.n - a.n).map((c) => ({ hex: hex(c.r, c.g, c.b), pct: c.n / tot }));
    };
    const W = 320, H = Math.round((320 * img.height) / img.width);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, W, H);
    const palette = cluster(x.getImageData(0, 0, W, H).data, 1).slice(0, 8);
    const full = document.createElement('canvas');
    full.width = img.width; full.height = img.height;
    const fx = full.getContext('2d', { willReadFrequently: true });
    fx.drawImage(img, 0, 0);
    const inRect = rects.map(([rx, ry, rw, rh]) => {
      const px = Math.max(0, Math.round(rx + rw * 0.15)), py = Math.max(0, Math.round(ry + rh * 0.2));
      const pw = Math.max(2, Math.round(rw * 0.7)), ph = Math.max(2, Math.round(rh * 0.6));
      const d = fx.getImageData(px, py, Math.min(pw, img.width - px), Math.min(ph, img.height - py)).data;
      return cluster(d, 1)[0]?.hex || null;
    });
    return { palette, inRect };
  }, { b64, rects });
}

async function doSite(ctx, util, s) {
  const out = { ...s, measuredAt: '2026-12-04', viewport: [1536, 864], shots: [], pos: [] };
  const page = await ctx.newPage();
  try {
    const resp = await page.goto(s.url, { waitUntil: 'domcontentloaded', timeout: 35000 });
    out.status = resp ? resp.status() : null;
    out.finalUrl = page.url();
    await page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await page.addStyleTag({ content: HIDE_CSS }).catch(() => {});
    await page.waitForTimeout(3500);
    const ys = [0, 900];
    for (let k = 0; k < ys.length; k++) {
      await page.evaluate((y) => window.scrollTo(0, y), ys[k]);
      await page.waitForTimeout(1500);
      const buf = await page.screenshot({ type: 'jpeg', quality: 80 });
      const file = `${s.slug}-${k + 1}.jpg`;
      fs.writeFileSync(path.join(root, 'raw', file), buf);
      const m = await page.evaluate(measure);
      const rects = m.ctas.filter((c) => c.hasImg).map((c) => c.rect);
      const a = await analyse(util, buf.toString('base64'), rects);
      let ri = 0;
      for (const c of m.ctas) if (c.hasImg) c.sampled = a.inRect[ri++];
      out.shots.push(file);
      out.pos.push({ y: ys[k], ...m, palette: a.palette });
    }
    out.ok = true;
  } catch (e) {
    out.ok = false;
    out.error = String(e).slice(0, 200);
  } finally {
    await page.close().catch(() => {});
  }
  fs.writeFileSync(path.join(root, 'data', `${s.slug}.json`), JSON.stringify(out, null, 1));
  console.log(out.ok ? 'OK ' : 'ERR', s.slug, out.status ?? '', out.ok ? (out.pos[0].blockedHint ? 'BLOCKED?' : '') : out.error);
}

let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--force-color-profile=srgb'] });
} catch {
  browser = await chromium.launch({ headless: true, args: ['--force-color-profile=srgb'] });
}
const util = await (await browser.newContext()).newPage();
const queue = [...todo];
const worker = async () => {
  const ctx = await browser.newContext({ viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1, locale: 'en-US', colorScheme: 'light', reducedMotion: 'reduce' });
  while (queue.length) {
    const s = queue.shift();
    let timer;
    await Promise.race([doSite(ctx, util, s), new Promise((r) => { timer = setTimeout(() => { console.log('TIMEOUT', s.slug); r(); }, 90000); })]);
    clearTimeout(timer);
  }
  await ctx.close();
};
await Promise.all([worker(), worker(), worker()]);
await browser.close();
