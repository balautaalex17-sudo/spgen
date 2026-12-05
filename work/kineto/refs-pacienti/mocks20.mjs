// Kineto Pacienți mocks 2001-2004, injected under the real /terapeut top bar like work/kineto/mocks17.mjs:
// the same 2043 x 885 area at 0.94 under the 68 bar, 44 edges, cards from 184 to 810 like Calendar, 24 between cards.
// Alex: "you choose and create mocks", from boards 1901-1919 (references) and 1951-1964 (components):
// 2001 patient cards that lead with the diagnosis (1909), the zone's own bone render on each card, and the big code
//      with the patients who came in under it (1911 Gimkit + 1919 Recently Registered)
// 2002 two-column rows, name plus one line (1902 Hevy Coach), zone tabs with counts (1953), split code tiles (1960),
//      recently linked as a timeline (1964)
// 2003 full-width table with a search and filter buttons (1954, 1906), the code beside the title like Calendar's
//      room link (1957)
// 2004 before anyone has linked (1962), beside what the patient types on Meet (1958)
// All data is sample. Usage (dev server on 3217): node work/kineto/refs-pacienti/mocks20.mjs [id ...]
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");

const OUT = fileURLToPath(new URL("../../../docs/reviews/kineto-pacienti-refs-2026-12-05/mocks/", import.meta.url));
mkdirSync(OUT, { recursive: true });

// The Overview's tokens (today/tokens.ts), as in mocks17.
const T = { ink: "#15191c", mute: "#56595d", well: "#ebeaea", cell: "#f4f3f4", hair: "#eeedee", y: "#fcf23b", yWash: "#fcfbef" };
const SH = {
  card: "0 1px 3px rgb(20 24 28 / 0.025), 0 4px 10px -3px rgb(20 24 28 / 0.05), 0 12px 24px -10px rgb(20 24 28 / 0.10)",
  control: "0 1px 2px rgb(20 24 28 / 0.08), 0 3px 8px -3px rgb(20 24 28 / 0.10)",
  cta: "inset 0 1px 0 rgb(255 255 255 / 0.55), 0 2px 4px rgb(140 125 0 / 0.18), 0 14px 28px -10px rgb(190 170 0 / 0.55)",
};
const svg = (d, s = 20, w = 1.75) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" style="flex:none">${d}</svg>`;
const ico = {
  copy: (s = 18) => svg(`<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>`, s, 1.8),
  search: svg(`<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>`, 18, 1.8),
  arrow: svg(`<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`, 18, 1.8),
  right: svg(`<path d="m9 18 6-6-6-6"/>`, 20, 1.8),
  plusCircle: svg(`<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>`, 17, 1.8),
  userPlus: svg(`<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M22 11h-6"/>`, 26, 1.8),
};
const card = (x, y, w, h, inner) => `<section style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#fff;border-radius:28px;box-shadow:${SH.card}">${inner}</section>`;
const dot = `<span style="display:inline-block;width:4px;height:4px;border-radius:50%;background:${T.mute};margin:0 10px;vertical-align:middle"></span>`;
const title = (h, sub) => `<div style="position:absolute;left:44px;top:44px"><h1 style="margin:0;font-size:41px;line-height:45px;font-weight:600;letter-spacing:-0.025em;white-space:nowrap">${h}</h1><p style="margin:12px 0 0;font-size:17px;white-space:nowrap;color:${T.mute}">${sub}</p></div>`;
const yBtn = (label, icon, { h = 56, fs = 17, full = false } = {}) => `<span style="display:${full ? "flex" : "inline-flex"};align-items:center;justify-content:center;gap:10px;height:${h}px;padding:0 26px;border-radius:${h / 2}px;background:${T.y};box-shadow:${SH.cta};font-size:${fs}px;font-weight:600;white-space:nowrap">${icon}${label}</span>`;
const ghost = (label, icon = "", h = 44, fs = 15) => `<span style="display:inline-flex;align-items:center;justify-content:center;gap:8px;height:${h}px;${label ? "padding:0 18px;" : `width:${h}px;`}border-radius:${h / 2}px;background:#fff;box-shadow:inset 0 0 0 1px ${T.hair}, ${SH.control};font-size:${fs}px;font-weight:500;white-space:nowrap;flex:none">${icon}${label}</span>`;
const avatar = (n, s = 40, bg = T.well) => `<span style="display:inline-grid;place-items:center;width:${s}px;height:${s}px;border-radius:50%;background:${bg};font-size:${Math.round(s * 0.34)}px;font-weight:600;flex:none">${n}</span>`;
const eyebrow = (t) => `<div style="font-size:15px;font-weight:600;letter-spacing:.02em;text-transform:uppercase;color:${T.mute}">${t}</div>`;
const grid = (cx, cy) => `<div aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px);background-size:96px 96px,96px 96px,24px 24px,24px 24px;-webkit-mask-image:radial-gradient(ellipse 1100px 640px at ${cx}px ${cy}px,#000 0%,rgb(0 0 0 / .55) 45%,transparent 100%)"></div>`;
const tabs = (items, on = 0) => `<div style="display:inline-flex;gap:4px;padding:4px;border-radius:26px;background:${T.well}">${items.map(([l, n], i) => `<span style="display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;border-radius:22px;font-size:16px;font-weight:${i === on ? 600 : 500};${i === on ? `background:#fff;box-shadow:${SH.control}` : ""}">${l}<span style="font-size:14px;font-weight:500;color:${T.mute}">${n}</span></span>`).join("")}</div>`;
const search = (x, y, w, h = 46, label = "Caută după nume sau diagnostic") => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${h / 2}px;background:#fff;box-shadow:inset 0 0 0 1px ${T.hair}, ${SH.control};display:flex;align-items:center;gap:10px;padding:0 18px;box-sizing:border-box;font-size:16px;color:${T.mute}">${ico.search}${label}</div>`;

// ---------- Sample patients: the Overview mocks' people, newest link first; Cristina linked today ----------
const P = [
  { i: "CP", first: "Cristina", last: "Pavel", age: 52, dx: "Hernie de disc lombară", z: "Spate", since: "azi, 15:20", short: "azi, 15:20", lastW: "niciunul încă", isNew: true },
  { i: "ID", first: "Ioana", last: "Dobre", age: 29, dx: "Tendinopatie rotuliană", z: "Genunchi", since: "25 noiembrie", short: "25 nov.", lastW: "acum 3 zile" },
  { i: "AM", first: "Ana", last: "Matei", age: 36, dx: "Durere lombară nespecifică", z: "Spate", since: "16 noiembrie", short: "16 nov.", lastW: "ieri, 21:15" },
  { i: "RI", first: "Radu", last: "Ilie", age: 41, dx: "Leziune de menisc, după tratament", z: "Genunchi", since: "12 noiembrie", short: "12 nov.", lastW: "azi, 06:50" },
  { i: "MS", first: "Mihai", last: "Stan", age: 45, dx: "Sindrom de impingement al umărului", z: "Umăr", since: "9 noiembrie", short: "9 nov.", lastW: "azi, 07:25" },
  { i: "ER", first: "Elena", last: "Radu", age: 58, dx: "Umăr înghețat, faza de dezghețare", z: "Umăr", since: "2 noiembrie", short: "2 nov.", lastW: "ieri, 19:40" },
  { i: "AP", first: "Andrei", last: "Popa", age: 34, dx: "Ligament încrucișat anterior, operat", z: "Genunchi", since: "23 octombrie", short: "23 oct.", lastW: "azi, 08:10" },
  { i: "VE", first: "Vlad", last: "Ene", age: 27, dx: "Ligament încrucișat anterior, operat", z: "Genunchi", since: "28 septembrie", short: "28 sept.", lastW: "azi, 09:02" },
];
const name = (p) => `${p.first} ${p.last}`;
const CODE = "482913";
const ZONES = [["Toți", 8], ["Genunchi", 4], ["Umăr", 2], ["Spate", 2]];
const SUB = `8 pacienți legați de tine${dot}unul nou azi${dot}date demonstrative`;

// The app's own bone close-ups (public/renders/<zone>-bones.png), cropped round each zone's joint.
const BONE = {
  Genunchi: { src: "/renders/genunchi-bones.png", w: 262, h: 860, jx: 0.5, jy: 0.5 },
  Umăr: { src: "/renders/umar-bones.png", w: 390, h: 860, jx: 0.36, jy: 0.45 },
  Spate: { src: "/renders/spate-bones.png", w: 488, h: 860, jx: 0.5, jy: 0.42 },
};
const bone = (z, bw, bh, zoom = 2.1) => {
  const b = BONE[z], H = bh * zoom, W = (H * b.w) / b.h;
  return `background:url(${b.src}) no-repeat;background-size:${W}px ${H}px;background-position:${bw / 2 - b.jx * W}px ${bh / 2 - b.jy * H}px`;
};

// ---------- 2001: cards that lead with the diagnosis (1909) + the big code with who came in (1911 + 1919) ----------
const m2001 = () => {
  const cw = (1478 - 72) / 4, ch = (626 - 24) / 2, BW = 200;
  const cards = P.map((p, k) => {
    const x = 44 + (k % 4) * (cw + 24), y = 184 + Math.floor(k / 4) * (ch + 24);
    return card(x, y, cw, ch, `
      <div aria-hidden="true" style="position:absolute;right:0;top:0;bottom:0;width:${BW}px;border-radius:0 28px 28px 0;${bone(p.z, BW, ch)};-webkit-mask-image:linear-gradient(90deg,transparent 0%,rgb(0 0 0 / .8) 55%,#000 100%)"></div>
      <div style="position:absolute;left:24px;top:24px">${avatar(p.i, 48, p.isNew ? T.y : T.well)}</div>
      <div style="position:absolute;left:24px;top:86px;width:250px">
        <div style="font-size:20px;line-height:26px;font-weight:600;white-space:nowrap">${name(p)}</div>
        <div style="margin-top:2px;font-size:15px;color:${T.mute};white-space:nowrap">${p.age} de ani${dot}${p.z}</div>
      </div>
      <div style="position:absolute;left:24px;top:150px;width:215px">
        <div style="font-size:14px;color:${T.mute}">Diagnostic</div>
        <div style="margin-top:3px;font-size:17px;line-height:23px;font-weight:600">${p.dx}</div>
      </div>
      <div style="position:absolute;left:24px;right:20px;bottom:20px;display:flex;align-items:center;justify-content:space-between">
        <span style="font-size:14px;${p.isNew ? "font-weight:600" : `color:${T.mute}`}">${p.isNew ? "S-a legat azi, la 15:20" : `Cu tine din ${p.since}`}</span>${ghost("", ico.arrow, 40)}
      </div>`);
  }).join("");
  const recent = P.slice(0, 4);
  const side = card(1546, 184, 453, 626, `
    <div style="position:absolute;left:30px;right:30px;top:28px">
      ${eyebrow("Codul tău")}
      <div style="margin-top:4px;font-size:74px;line-height:82px;font-weight:700;letter-spacing:.03em;font-variant-numeric:tabular-nums;white-space:nowrap">${CODE.slice(0, 3)} ${CODE.slice(3)}</div>
      <div style="margin-top:6px;font-size:16px;line-height:23px;color:${T.mute}">Pacientul îl scrie în tab-ul Meet când vrea prima ședință live și apare aici, sub cod.</div>
      <div style="margin-top:20px">${yBtn("Copiază codul", ico.copy(), { full: true })}</div>
    </div>
    <div style="position:absolute;left:30px;right:30px;top:290px;height:1px;background:${T.hair}"></div>
    <div style="position:absolute;left:30px;right:30px;top:312px">
      <div style="display:flex;align-items:baseline;gap:12px"><span style="font-size:20px;font-weight:700">Au intrat cu codul</span><span style="font-size:15px;color:${T.mute}">ultimii 4</span></div>
      ${recent.map((p, k) => `<div style="display:flex;align-items:center;gap:14px;height:64px;${k ? `box-shadow:0 -1px 0 ${T.hair}` : "margin-top:10px"}">${avatar(p.i, 40, p.isNew ? T.y : T.well)}
        <div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:600">${name(p)}</div><div style="font-size:14px;color:${T.mute};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.dx}</div></div>
        <span style="font-size:14px;white-space:nowrap;${p.isNew ? "font-weight:600" : `color:${T.mute}`}">${p.short}</span></div>`).join("")}
    </div>`);
  return grid(760, 470) + title("Pacienți", SUB) + search(1522 - 420, 44, 420) + cards + side;
};

// ---------- 2002: two-column rows (1902) + zone tabs (1953) + split tiles (1960) + timeline (1964) ----------
const m2002 = () => {
  const colW = (1478 - 48 - 24) / 2, top = 96, rh = (602 - top) / 4;
  const rows = P.map((p, k) => {
    const x = 24 + Math.floor(k / 4) * (colW + 24), y = top + (k % 4) * rh;
    return `<div style="position:absolute;left:${x}px;top:${y}px;width:${colW}px;height:${rh}px;display:flex;align-items:center;gap:18px;${k % 4 ? `box-shadow:0 -1px 0 ${T.hair}` : ""}">
      ${avatar(p.i, 56, p.isNew ? T.y : T.well)}
      <div style="flex:1;min-width:0">
        <div style="font-size:19px;line-height:25px;font-weight:600">${name(p)}</div>
        <div style="font-size:15px;line-height:21px;color:${T.mute}">${p.age} de ani${dot}${p.z}</div>
        <div style="margin-top:5px;font-size:17px;line-height:23px">${p.dx}</div>
      </div>
      <div style="text-align:right;white-space:nowrap"><div style="font-size:14px;color:${T.mute}">${p.isNew ? "s-a legat" : "cu tine din"}</div><div style="margin-top:2px;font-size:16px;${p.isNew ? "font-weight:600" : ""}">${p.since}</div></div>
      <span style="color:${T.mute};margin-left:4px">${ico.right}</span>
    </div>`;
  }).join("");
  const list = card(44, 184, 1478, 626, `<div style="position:absolute;left:24px;top:20px">${tabs(ZONES)}</div>${search(1478 - 24 - 400, 23, 400)}${rows}`);
  const tile = (c) => `<span style="display:grid;place-items:center;width:56px;height:72px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 1.5px ${T.hair}, ${SH.control};font-size:36px;font-weight:700">${c}</span>`;
  const tiles = `<div style="display:flex;align-items:center;gap:8px">${[...CODE.slice(0, 3)].map(tile).join("")}<span style="width:9px;height:3px;border-radius:2px;background:${T.mute};margin:0 4px"></span>${[...CODE.slice(3)].map(tile).join("")}</div>`;
  const recent = P.slice(0, 4);
  const side = card(1546, 184, 453, 626, `
    <div style="position:absolute;left:30px;right:30px;top:28px">
      ${eyebrow("Codul tău")}
      <div style="margin-top:12px">${tiles}</div>
      <div style="margin-top:14px;font-size:16px;line-height:23px;color:${T.mute}">Spune-l pe bucăți, 482 apoi 913. Pacientul îl scrie în tab-ul Meet.</div>
      <div style="margin-top:18px">${yBtn("Copiază codul", ico.copy(), { full: true })}</div>
    </div>
    <div style="position:absolute;left:30px;right:30px;top:300px;height:1px;background:${T.hair}"></div>
    <div style="position:absolute;left:30px;right:30px;top:322px">
      <div style="display:flex;align-items:baseline;gap:12px"><span style="font-size:20px;font-weight:700">Legați recent</span><span style="font-size:15px;color:${T.mute}">ultimii 4</span></div>
      <div style="position:relative;margin-top:16px">
        <div style="position:absolute;left:5px;top:12px;bottom:46px;width:2px;background:${T.hair}"></div>
        ${recent.map((p) => `<div style="position:relative;padding-left:30px;height:62px">
          <span style="position:absolute;left:0;top:5px;width:12px;height:12px;border-radius:50%;box-sizing:border-box;${p.isNew ? `background:${T.y};box-shadow:0 0 0 1.5px ${T.ink}` : `background:#fff;border:2px solid ${T.ink}`}"></span>
          <div style="display:flex;align-items:baseline;gap:8px;white-space:nowrap"><span style="font-size:16px;font-weight:600">${name(p)}</span><span style="font-size:15px;color:${T.mute}">s-a legat</span><span style="margin-left:auto;font-size:14px;${p.isNew ? "font-weight:600" : `color:${T.mute}`}">${p.short}</span></div>
          <div style="margin-top:2px;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.dx}</div>
        </div>`).join("")}
      </div>
    </div>`);
  return grid(760, 470) + title("Pacienți", SUB) + list + side;
};

// ---------- 2003: full-width table with a search and filters (1954, 1906), the code by the title (1957) ----------
const m2003 = () => {
  const code = `<div style="position:absolute;right:44px;top:44px;height:46px;display:flex;align-items:center;gap:14px">
    <span style="font-size:15px;color:${T.mute}">Codul tău, pentru pacienții noi</span>
    <span style="display:flex;align-items:center;gap:14px;height:46px;padding:0 6px 0 20px;border-radius:23px;background:#fff;box-shadow:${SH.control}">
      <span style="font-size:21px;font-weight:700;letter-spacing:.1em;font-variant-numeric:tabular-nums">${CODE.slice(0, 3)} ${CODE.slice(3)}</span>
      <span style="display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:${T.well}">${ico.copy(16)}</span>
    </span></div>`;
  const cols = [
    [270, "Nume", (p) => `<span style="display:flex;align-items:center;gap:12px">${avatar(p.i, 36, p.isNew ? T.y : T.well)}<b style="font-weight:600">${p.last}</b></span>`],
    [170, "Prenume", (p) => p.first],
    [120, "Vârstă", (p) => `${p.age} de ani`],
    [0, "Diagnostic", (p) => p.dx],
    [150, "Zonă", (p) => p.z],
    [190, "Cu tine din", (p) => (p.isNew ? `<b style="font-weight:600">${p.since}</b>` : p.since)],
    [210, "Ultimul antrenament", (p) => `<span style="color:${T.mute}">${p.lastW}</span>`],
    [36, "", () => `<span style="color:${T.mute};display:flex">${ico.right}</span>`],
  ];
  const cell = (w) => `${w ? `width:${w}px;flex:none;` : "flex:1;"}min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis`;
  const headRow = `<div style="position:absolute;left:40px;right:40px;top:90px;display:flex;gap:20px;font-size:14px;color:${T.mute}">${cols.map(([w, l]) => `<span style="${cell(w)}">${l}</span>`).join("")}</div>`;
  const rows = P.map((p, k) => `<div style="position:absolute;left:24px;right:24px;top:${122 + k * 60}px;height:60px;display:flex;align-items:center;gap:20px;padding:0 16px;font-size:16px;box-shadow:0 -1px 0 ${T.hair}">${cols.map(([w, , f]) => `<div style="${cell(w)}">${f(p)}</div>`).join("")}</div>`).join("");
  const tools = `${search(24, 20, 380)}<div style="position:absolute;left:420px;top:21px;display:flex;gap:10px">${ghost("Zonă", ico.plusCircle)}${ghost("Cu tine din", ico.plusCircle)}</div>
    <div style="position:absolute;right:40px;top:32px;font-size:15px;color:${T.mute}">8 pacienți${dot}apasă un rând ca să-i deschizi fișa</div>`;
  return grid(1000, 470) + title("Pacienți", SUB) + code + card(44, 184, 1955, 626, tools + headRow + rows);
};

// ---------- 2004: before anyone has linked (1962), beside what the patient types (1958) ----------
const m2004 = () => {
  const faces = ["AP", "ER", "MS", "AM", "", "ID", "VE", "RI", "CP"];
  const size = [40, 46, 52, 58, 72, 58, 52, 46, 40], fade = [0.25, 0.4, 0.55, 0.75, 1, 0.75, 0.55, 0.4, 0.25];
  const row = `<div style="display:flex;align-items:center;justify-content:center;gap:12px">${faces.map((f, k) => f
    ? `<span style="opacity:${fade[k]}">${avatar(f, size[k])}</span>`
    : `<span style="display:grid;place-items:center;width:${size[k]}px;height:${size[k]}px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 1.5px ${T.hair}, ${SH.control}">${ico.userPlus}</span>`).join("")}</div>`;
  const empty = `<div style="position:absolute;left:0;width:1300px;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
      ${row}
      <div style="margin-top:28px;font-size:28px;line-height:34px;font-weight:700">Încă niciun pacient</div>
      <div style="margin-top:10px;width:640px;font-size:17px;line-height:25px;color:${T.mute}">Dă-le pacienților codul tău. Când îl scriu în tab-ul Meet, apar aici cu numele, vârsta și diagnosticul.</div>
      <div style="margin-top:26px;font-size:84px;line-height:90px;font-weight:700;letter-spacing:.04em;font-variant-numeric:tabular-nums">${CODE.slice(0, 3)} ${CODE.slice(3)}</div>
      <div style="margin-top:22px">${yBtn("Copiază codul", ico.copy())}</div>
    </div>`;
  const box = (c) => `<span style="display:grid;place-items:center;width:60px;height:72px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 1.5px ${T.hair}, ${SH.control};font-size:32px;font-weight:600">${c}</span>`;
  const patient = `<div style="position:absolute;left:1300px;top:32px;bottom:32px;width:1px;background:${T.hair}"></div>
    <div style="position:absolute;left:1348px;right:48px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center">
      ${eyebrow("Ce vede pacientul")}
      <div style="margin-top:8px;font-size:20px;line-height:26px;font-weight:700">În tab-ul Meet, prima dată când vrea o ședință live</div>
      <div style="margin-top:26px;font-size:15px;font-weight:600">Codul kinetoterapeutului tău</div>
      <div style="margin-top:10px;display:flex;gap:10px">${[...CODE].map(box).join("")}</div>
      <div style="margin-top:18px">${ghost("Leagă-mă de kinetoterapeut", "", 52, 16)}</div>
      <div style="margin-top:26px;font-size:16px;line-height:24px;color:${T.mute}">Din acel moment îl vezi aici și îl poți invita la ședințe. Un pacient are un singur kinetoterapeut: dacă scrie alt cod, trece la acela.</div>
    </div>`;
  return grid(650, 470) + title("Pacienți", `Încă niciun pacient legat de tine${dot}date demonstrative`) + card(44, 184, 1955, 626, empty + patient);
};

const MOCKS = {
  "2001-pacienti-cards-code": m2001,
  "2002-pacienti-rows-tiles": m2002,
  "2003-pacienti-table": m2003,
  "2004-pacienti-empty": m2004,
};

const want = process.argv.slice(2);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
for (const [id, build] of Object.entries(MOCKS)) {
  if (want.length && !want.some((w) => id.startsWith(w))) continue;
  await page.goto("about:blank");
  await page.goto("http://localhost:3217/terapeut#pacienti", { waitUntil: "load", timeout: 120000 });
  await page.waitForSelector("[data-ref=kineto-pacienti]", { timeout: 60000 });
  await page.evaluate(async ({ html, srcs }) => {
    await Promise.all(srcs.map((s) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = s; })));
    const stage = document.querySelector("[data-lobby]");
    stage.querySelectorAll("[data-ref^=kineto-]").forEach((el) => (el.style.display = "none"));
    // The Next dev badge isn't part of the app: keep it out of the picture.
    document.querySelectorAll("nextjs-portal").forEach((el) => el.remove());
    const layer = document.createElement("div");
    layer.setAttribute("data-mock", "");
    layer.style.cssText = "position:absolute;left:0;top:68px;width:2043px;height:885px;transform:scale(0.94);transform-origin:0 0;color:#15191c";
    layer.innerHTML = html;
    stage.appendChild(layer);
  }, { html: build(), srcs: Object.values(BONE).map((b) => b.src) });
  await page.waitForTimeout(800);
  // Text that spills out of its box would show as clipped or overlapping: list any.
  const spill = await page.evaluate(() => [...document.querySelectorAll("[data-mock] div, [data-mock] span")]
    .filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow !== "ellipsis" && e.clientWidth > 0)
    .map((e) => e.textContent.trim().slice(0, 40)).slice(0, 8));
  if (spill.length) console.log(id, "spills:", spill);
  await page.screenshot({ path: `${OUT}${id}.jpg`, type: "jpeg", quality: 90 });
  console.log("wrote", id);
}
await browser.close();
