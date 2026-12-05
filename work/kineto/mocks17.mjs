// Kineto Overview and Pacienți mocks 1701-1704, injected under the real /terapeut top bar (the tab's own page,
// no relabelling). Same area as the built tabs: 2043 x 885 at 0.94 under the 68 bar, 44 edges, 24 between cards.
// 1701 Overview after board ref 1601 (Lumen), 1702 Overview after 1607 (Everfit Check-in),
// 1703 Pacienți after 1611 (RxFlow list + detail), 1704 Pacienți after 1612 (Mediva table) + 1620 (invite panel).
// All data is sample. Usage (dev server on 3217): node work/kineto/mocks17.mjs [id ...]
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire(new URL("../meeting-check/package.json", import.meta.url));
const { chromium } = require("playwright");

const OUT = "docs/reviews/kineto-2026-12-05/mocks";
const CHECK = process.env.CHECK_DIR;
mkdirSync(OUT, { recursive: true });

const T = { ink: "#15191c", dark: "#1d2226", mute: "#56595d", well: "#ebeaea", cell: "#f4f3f4", hair: "#eeedee", y: "#fcf23b", yWash: "#fcfbef", navOn: "#fcf9d2" };
const SH = {
  card: "0 1px 3px rgb(20 24 28 / 0.025), 0 4px 10px -3px rgb(20 24 28 / 0.05), 0 12px 24px -10px rgb(20 24 28 / 0.10)",
  control: "0 1px 2px rgb(20 24 28 / 0.08), 0 3px 8px -3px rgb(20 24 28 / 0.10)",
  cta: "inset 0 1px 0 rgb(255 255 255 / 0.55), 0 2px 4px rgb(140 125 0 / 0.18), 0 14px 28px -10px rgb(190 170 0 / 0.55)",
  sel: "0 0 0 2px #e6dc78, 0 1px 2px rgb(120 110 0 / 0.08), 0 16px 34px -16px rgb(170 150 0 / 0.32)",
};
const svg = (d, s = 20, w = 1.75) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ico = {
  video: svg(`<path d="m16 13 5.2 3.1a.5.5 0 0 0 .8-.4V8.3a.5.5 0 0 0-.8-.4L16 11"/><rect x="2" y="6" width="14" height="12" rx="2"/>`),
  chat: svg(`<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>`, 18, 1.8),
  copy: svg(`<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>`, 18, 1.8),
  search: svg(`<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>`, 18, 1.8),
  arrow: svg(`<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`, 18, 1.8),
  check: svg(`<path d="M20 6 9 17l-5-5"/>`, 16, 2.2),
  plus: svg(`<path d="M5 12h14"/><path d="M12 5v14"/>`, 18, 2),
};
const card = (x, y, w, h, inner, extra = "") => `<section style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#fff;border-radius:28px;box-shadow:${SH.card};${extra}">${inner}</section>`;
const title = (h, sub) => `<div style="position:absolute;left:44px;top:44px"><h1 style="margin:0;font-size:41px;line-height:45px;font-weight:600;letter-spacing:-0.025em;white-space:nowrap;color:${T.ink}">${h}</h1><p style="margin:12px 0 0;font-size:17px;white-space:nowrap;color:${T.mute}">${sub}</p></div>`;
const dot = `<span style="display:inline-block;width:4px;height:4px;border-radius:50%;background:${T.mute};margin:0 10px;vertical-align:middle"></span>`;
const yBtn = (label, icon = "", h = 52, fs = 17) => `<span style="display:inline-flex;align-items:center;justify-content:center;gap:10px;height:${h}px;padding:0 24px;border-radius:${h / 2}px;background:${T.y};box-shadow:${SH.cta};font-size:${fs}px;font-weight:600;color:${T.ink};white-space:nowrap">${icon}${label}</span>`;
const ghost = (label, icon = "", h = 44, fs = 15) => `<span style="display:inline-flex;align-items:center;justify-content:center;gap:8px;height:${h}px;padding:0 ${label ? 18 : 0}px;${label ? "" : `width:${h}px;`}border-radius:${h / 2}px;background:#fff;box-shadow:inset 0 0 0 1px ${T.hair}, ${SH.control};font-size:${fs}px;font-weight:500;color:${T.ink};white-space:nowrap">${icon}${label}</span>`;
const avatar = (n, s = 40, bg = T.well) => `<span style="display:inline-grid;place-items:center;width:${s}px;height:${s}px;border-radius:50%;background:${bg};font-size:${Math.round(s * 0.34)}px;font-weight:600;color:${T.ink};flex:none">${n}</span>`;
const eyebrow = (t) => `<div style="font-size:15px;font-weight:600;letter-spacing:.02em;text-transform:uppercase;color:${T.mute}">${t}</div>`;
const grid = (cx, cy) => `<div aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px);background-size:96px 96px,96px 96px,24px 24px,24px 24px;-webkit-mask-image:radial-gradient(ellipse 1100px 640px at ${cx}px ${cy}px,#000 0%,rgb(0 0 0 / .55) 45%,transparent 100%)"></div>`;
const tabs = (items, on = 0) => `<div style="display:inline-flex;gap:4px;padding:4px;border-radius:26px;background:${T.well}">${items.map(([l, n], i) => `<span style="display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;border-radius:22px;font-size:16px;font-weight:${i === on ? 600 : 500};${i === on ? `background:#fff;box-shadow:${SH.control}` : ""}">${l}<span style="font-size:14px;font-weight:500;color:${T.mute}">${n}</span></span>`).join("")}</div>`;
/** Correct reps share over the last 14 days, as a small line with today's point marked. */
const spark = (vals, w = 116, h = 34) => {
  const lo = Math.min(...vals) - 0.05, hi = Math.max(...vals) + 0.05;
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * (w - 8) + 4, h - 4 - ((v - lo) / (hi - lo)) * (h - 8)]);
  const [lx, ly] = pts[pts.length - 1];
  return `<svg width="${w}" height="${h}" style="flex:none;overflow:visible"><polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${T.ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${lx}" cy="${ly}" r="4.5" fill="${T.y}" stroke="${T.ink}" stroke-width="1.5"/></svg>`;
};

// ---------- Sample patients (the app's PATIENTS, ages and link dates invented like the rest) ----------
const P = [
  { i: "AP", first: "Andrei", last: "Popa", age: 34, dx: "Ligament încrucișat anterior, operat", z: "Genunchi", since: "23 octombrie", next: "Azi, 18:00", unread: 0, lastW: "azi, 08:10", need: true,
    say: "<b>21 din 142</b> de repetări cu genunchiul spre interior săptămâna asta", spark: [.7, .72, .69, .74, .73, .75, .78, .76, .8, .79, .82, .8, .84, .85] },
  { i: "ER", first: "Elena", last: "Radu", age: 58, dx: "Umăr înghețat, faza de dezghețare", z: "Umăr", since: "2 noiembrie", next: "Marți, 19:00", unread: 1, lastW: "ieri, 19:40", need: true,
    say: "Te-a întrebat ceva <b>azi la 08:12</b>: dacă se oprește când o trage umărul", spark: [.7, .74, .73, .78, .76, .8, .79, .82, .81, .8, .84, .83, .82, .81] },
  { i: "MS", first: "Mihai", last: "Stan", age: 45, dx: "Sindrom de impingement al umărului", z: "Umăr", since: "9 noiembrie", next: "Marți, 19:00", unread: 1, lastW: "azi, 07:25", need: true,
    say: "Se leagănă din șolduri la <b>31 din 180</b> de repetări; un video nevăzut de ieri", spark: [.6, .62, .66, .64, .7, .72, .71, .75, .74, .77, .78, .76, .78, .78] },
  { i: "AM", first: "Ana", last: "Matei", age: 36, dx: "Durere lombară nespecifică", z: "Spate", since: "16 noiembrie", next: "Nicio ședință", unread: 1, lastW: "ieri, 21:15", need: true,
    say: "A făcut <b>58%</b> din antrenamente; spune că o doare după podul fesier", spark: [.72, .7, .66, .68, .65, .62, .66, .64, .63, .66, .65, .67, .66, .66] },
  { i: "ID", first: "Ioana", last: "Dobre", age: 29, dx: "Entorsă de gleznă", z: "Gleznă", since: "25 noiembrie", next: "Miercuri, 18:00", unread: 0, lastW: "acum 3 zile", need: true,
    say: "<b>Niciun antrenament de 3 zile</b>", spark: [.6, .63, .65, .66, .7, .68, .67, .67, .67, .67, .67, .67, .67, .67] },
  { i: "VE", first: "Vlad", last: "Ene", age: 27, dx: "Ligament încrucișat anterior, operat", z: "Genunchi", since: "28 septembrie", next: "Azi, 18:00", unread: 0, lastW: "azi, 09:02", need: false,
    say: "Merge bine: <b>6 greșeli din 120</b> de repetări", spark: [.86, .88, .9, .89, .91, .92, .93, .92, .94, .95, .94, .95, .95, .95] },
  { i: "RI", first: "Radu", last: "Ilie", age: 41, dx: "Leziune de menisc, după tratament", z: "Genunchi", since: "12 noiembrie", next: "Sâmbătă, 10:00", unread: 0, lastW: "azi, 06:50", need: false,
    say: "Merge bine: <b>9 greșeli din 150</b> de repetări", spark: [.84, .85, .87, .86, .89, .9, .9, .91, .92, .92, .93, .94, .94, .94] },
];
const name = (p) => `${p.first} ${p.last}`;
const unreadMark = (n) => (n ? `<span style="display:inline-flex;align-items:center;gap:8px;font-size:15px"><span style="width:10px;height:10px;border-radius:50%;background:${T.y};box-shadow:0 0 0 1.5px ${T.ink}"></span>${n} nou</span>` : `<span style="font-size:15px;color:${T.mute}">nimic nou</span>`);

// ---------- 1701: Overview after 1601 (Lumen) ----------
const m1701 = () => {
  const stat = (n, l, last) => `<div style="padding:0 0 0 28px;${last ? "" : `margin-right:28px;`}border-left:1px solid #d9d8da"><div style="font-size:44px;line-height:48px;font-weight:700;letter-spacing:-0.02em">${n}</div><div style="margin-top:4px;font-size:15px;color:${T.mute};white-space:nowrap">${l}</div></div>`;
  const stats = `<div style="position:absolute;right:44px;top:40px;display:flex">${stat("7", "pacienți legați de tine")}${stat("5", "au nevoie de tine")}${stat("3", "mesaje necitite", true)}</div>`;
  const rows = P.map((p, k) => `<div style="position:absolute;left:12px;right:12px;top:${104 + k * 72}px;height:68px;border-radius:20px;display:flex;align-items:center;gap:24px;padding:0 16px;${k ? `box-shadow:0 -1px 0 ${T.hair}` : ""}">
      <div style="width:380px;display:flex;align-items:center;gap:14px">${avatar(p.i, 42)}<div style="min-width:0"><div style="font-size:17px;font-weight:600">${name(p)}</div><div style="font-size:14px;color:${T.mute};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.age} de ani${dot}${p.dx}</div></div></div>
      <div style="width:440px;display:flex;align-items:center;gap:18px">${spark(p.spark)}<span style="font-size:15px;line-height:20px">${p.say}</span></div>
      <div style="width:150px;font-size:15px">${p.next}</div>
      <div style="flex:1;display:flex;justify-content:flex-end;white-space:nowrap">${unreadMark(p.unread)}</div></div>`).join("");
  const list = card(44, 184, 1210, 626, `
    <div style="position:absolute;left:28px;top:26px;display:flex;align-items:baseline;gap:12px"><span style="font-size:20px;font-weight:700">Pacienții tăi</span><span style="font-size:15px;color:${T.mute}">7</span></div>
    <div style="position:absolute;left:28px;right:28px;top:72px;display:flex;gap:24px;font-size:14px;color:${T.mute}"><span style="width:380px">Pacient</span><span style="width:440px">Repetări corecte, ultimele 14 zile</span><span style="width:150px">Următoarea ședință</span><span style="flex:1;text-align:right">Mesaje</span></div>
    ${rows}`);
  const today = card(1278, 184, 721, 262, `<div style="padding:26px 30px">
    ${eyebrow("Azi, sâmbătă 5 decembrie")}
    <div style="margin-top:18px;display:flex;align-items:center;gap:18px;height:64px;opacity:.72"><span style="width:64px;font-size:20px;font-weight:600">10:00</span><div style="flex:1"><div style="font-size:17px;font-weight:600">Spate: zona lombară</div><div style="font-size:14px;color:${T.mute}">Ținută, au venit 4</div></div>${svg(`<path d="M20 6 9 17l-5-5"/>`, 18, 2)}</div>
    <div style="margin-top:12px;display:flex;align-items:center;gap:18px;height:96px;padding:0 18px;margin-left:-18px;margin-right:-18px;border-radius:22px;background:${T.yWash};box-shadow:${SH.sel}"><span style="width:64px;font-size:20px;font-weight:700">18:00</span><div style="flex:1"><div style="font-size:17px;font-weight:600">Genunchi după operația de ligament</div><div style="font-size:14px;color:${T.mute}">6 din 8 rezervate${dot}peste o oră</div></div>${yBtn("Pornește", ico.video, 50, 16)}</div>
  </div>`);
  const watch = P.filter((p) => p.need).slice(0, 4);
  const follow = card(1278, 470, 721, 340, `<div style="padding:24px 30px">
    <div style="display:flex;align-items:baseline;gap:12px"><span style="font-size:20px;font-weight:700">De urmărit</span><span style="font-size:15px;color:${T.mute}">5</span></div>
    ${watch.map((p, k) => `<div style="display:flex;align-items:center;gap:14px;padding:11px 0;${k ? `border-top:1px solid ${T.hair}` : "margin-top:6px"}">${avatar(p.i, 40)}<div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:600">${name(p)}</div><div style="font-size:15px;line-height:20px;color:${T.mute}">${p.say.replace(/<\/?b>/g, "")}</div></div>${ghost("Scrie-i", ico.chat, 40)}</div>`).join("")}
  </div>`);
  return grid(640, 470) + title("Bună ziua, Irina", `Azi ai o ședință la 18:00${dot}date demonstrative`) + stats + list + today + follow;
};

// ---------- 1702: Overview after 1607 (Everfit Check-in) ----------
const m1702 = () => {
  const need = P.filter((p) => p.need), well = P.filter((p) => !p.need);
  const tile = (x, l, n, sub) => card(x, 150, 470, 104, `<div style="position:absolute;left:24px;top:18px;font-size:16px;color:${T.mute}">${l}</div><div style="position:absolute;left:24px;top:44px;font-size:40px;line-height:44px;font-weight:700">${n}</div><div style="position:absolute;left:92px;right:20px;top:56px;font-size:15px;line-height:20px">${sub}</div>`, "border-radius:24px");
  const tiles = tile(44, "Au nevoie de tine", "5", "greșeli, mesaje sau zile fără antrenament") + tile(538, "Merg bine", "2", "Vlad și Radu, sub o greșeală din 15") + tile(1032, "Fără antrenament", "1", "Ioana, de 3 zile") + tile(1526, "Mesaje necitite", "3", "Elena, Mihai și Ana");
  const R = 50;
  const row = (p, y) => `<div style="position:absolute;left:12px;right:12px;top:${y}px;height:${R}px;display:flex;align-items:center;gap:24px;padding:0 16px;box-shadow:0 -1px 0 ${T.hair}">
      <div style="width:430px;display:flex;align-items:center;gap:14px">${avatar(p.i, 36)}<div style="min-width:0;white-space:nowrap"><span style="font-size:16px;font-weight:600">${name(p)}</span><span style="font-size:14px;color:${T.mute};margin-left:10px">${p.z}</span></div></div>
      <div style="flex:1;font-size:16px">${p.say}</div>
      <div style="width:190px;font-size:15px;color:${T.mute}">${p.lastW}</div>
      <div style="width:230px;display:flex;justify-content:flex-end;gap:10px">${ghost("Scrie-i", ico.chat, 38, 14)}${ghost("Fișa", "", 38, 14)}</div></div>`;
  const group = (label, n, y) => `<div style="position:absolute;left:12px;right:12px;top:${y}px;height:44px;border-radius:16px;background:${T.cell};display:flex;align-items:center;gap:10px;padding:0 18px;font-size:16px;font-weight:600">${label}<span style="font-weight:500;color:${T.mute}">${n}</span></div>`;
  let y = 56;
  let body = group("Au nevoie de tine", need.length, y);
  y += 48;
  need.forEach((p) => { body += row(p, y); y += R; });
  y += 10;
  body += group("Merg bine", well.length, y);
  y += 48;
  well.forEach((p) => { body += row(p, y); y += R; });
  const list = card(44, 278, 1955, 532, `<div style="position:absolute;left:28px;right:28px;top:20px;display:flex;gap:24px;font-size:14px;color:${T.mute}"><span style="width:430px">Pacient</span><span style="flex:1">Ce s-a întâmplat săptămâna asta</span><span style="width:190px">Ultimul antrenament</span><span style="width:230px"></span></div>${body}`);
  return grid(1000, 470) + title("Overview", `Cine are nevoie de tine săptămâna asta, din seturile făcute cu camera${dot}date demonstrative`) + tiles + list;
};

// ---------- Pacienți: the code and the table rows ----------
const CODE = "482913";
const codePill = `<div style="position:absolute;right:44px;top:40px;text-align:right">
  <div style="display:inline-flex;align-items:center;gap:16px;height:60px;padding:0 8px 0 24px;border-radius:30px;background:#fff;box-shadow:${SH.card}"><span style="font-size:15px;color:${T.mute}">Codul tău</span><span style="font-size:28px;font-weight:700;letter-spacing:.12em">${CODE.slice(0, 3)} ${CODE.slice(3)}</span>${ghost("Copiază", ico.copy, 44, 15)}</div>
  <div style="margin-top:10px;font-size:14px;color:${T.mute}">Pacientul nou îl scrie în tab-ul Meet și apare aici.</div></div>`;
const zones = [["Toți", 7], ["Genunchi", 3], ["Umăr", 2], ["Spate", 1], ["Gleznă", 1]];
const tableRows = (cols, pick = -1, top = 64, R = 66) =>
  P.map((p, k) => `<div style="position:absolute;left:12px;right:12px;top:${top + k * R}px;height:${R - 4}px;border-radius:18px;display:flex;align-items:center;gap:20px;padding:0 16px;${k === pick ? `background:${T.yWash};box-shadow:${SH.sel}` : k ? `box-shadow:0 -1px 0 ${T.hair}` : ""}">${cols.map(([w, f]) => `<div style="${w ? `width:${w}px;` : "flex:1;"}min-width:0;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${f(p, k === pick)}</div>`).join("")}</div>`).join("");
const head = (cols) => `<div style="position:absolute;left:28px;right:28px;top:22px;display:flex;gap:20px;font-size:14px;color:${T.mute}">${cols.map(([w, l]) => `<span style="${w ? `width:${w}px` : "flex:1"}">${l}</span>`).join("")}</div>`;

// ---------- 1703: Pacienți after 1611 (RxFlow: list + the picked patient) ----------
const m1703 = () => {
  const cols = [
    [250, (p, on) => `<span style="display:flex;align-items:center;gap:12px">${avatar(p.i, 38, on ? T.y : T.well)}<b style="font-weight:600">${p.last}</b></span>`],
    [150, (p) => p.first],
    [90, (p) => `${p.age}`],
    [0, (p) => p.dx],
    [170, (p) => `<span style="color:${T.mute}">${p.since}</span>`],
  ];
  const list = card(44, 222, 1200, 588, head([[250, "Nume"], [150, "Prenume"], [90, "Vârstă"], [0, "Diagnostic"], [170, "Cu tine din"]]) + tableRows(cols, 0) +
    `<div style="position:absolute;left:28px;bottom:22px;font-size:14px;color:${T.mute}">Apasă un rând ca să vezi pacientul</div>`);
  const p = P[0];
  const fact = (k, v) => `<div style="padding:14px 0;border-top:1px solid ${T.hair}"><div style="font-size:14px;color:${T.mute}">${k}</div><div style="margin-top:4px;font-size:17px;line-height:24px">${v}</div></div>`;
  const detail = card(1268, 222, 731, 588, `<div style="padding:30px 32px">
    <div style="display:flex;gap:16px;align-items:center">${avatar(p.i, 64, T.navOn)}<div><div style="font-size:26px;font-weight:700">${name(p)}</div><div style="font-size:16px;color:${T.mute}">${p.age} de ani${dot}cu tine din ${p.since}</div></div></div>
    <div style="margin-top:20px">${fact("Diagnostic", "Ligament încrucișat anterior, genunchiul drept, operat")}${fact("Abonament", "Pro, săptămâna 6 de recuperare")}${fact("Următoarea ședință", "Azi, 18:00, genunchi după operația de ligament")}${fact("Săptămâna asta, cu camera", "142 de repetări, 21 cu genunchiul spre interior")}${fact("Ultimul antrenament", "Genuflexiune pe un picior, azi, 08:10")}</div>
  </div>
  <div style="position:absolute;left:32px;right:32px;bottom:28px;display:flex;gap:12px">${yBtn("Deschide fișa", ico.arrow, 56)}${ghost("Scrie-i", ico.chat, 56, 16)}</div>`);
  const bar = `<div style="position:absolute;left:44px;top:150px">${tabs(zones)}</div><div style="position:absolute;left:880px;top:150px;width:364px;height:52px;border-radius:26px;background:#fff;box-shadow:${SH.control};display:flex;align-items:center;gap:10px;padding:0 20px;font-size:16px;color:${T.mute}">${ico.search}Caută după nume</div>`;
  return grid(640, 470) + title("Pacienți", `7 pacienți legați de tine${dot}date demonstrative`) + codePill + bar + list + detail;
};

// ---------- 1704: Pacienți after 1612 (Mediva table) + 1620 (invite panel) ----------
const m1704 = () => {
  const cols = [
    [250, (p) => `<span style="display:flex;align-items:center;gap:12px">${avatar(p.i, 38)}<b style="font-weight:600">${p.last}</b></span>`],
    [140, (p) => p.first],
    [80, (p) => `${p.age}`],
    [0, (p) => p.dx],
    [160, (p) => `<span style="color:${T.mute}">${p.since}</span>`],
    [170, (p) => `<span style="color:${T.mute}">${p.lastW}</span>`],
  ];
  const table = card(44, 222, 1290, 588, head([[250, "Nume"], [140, "Prenume"], [80, "Vârstă"], [0, "Diagnostic"], [160, "Cu tine din"], [170, "Ultimul antrenament"]]) + tableRows(cols) +
    `<div style="position:absolute;left:28px;bottom:22px;font-size:14px;color:${T.mute}">Apasă un rând ca să deschizi fișa pacientului</div>`);
  const box = (c) => `<span style="display:grid;place-items:center;width:72px;height:86px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 1.5px ${T.hair}, ${SH.control};font-size:40px;font-weight:700">${c}</span>`;
  const recent = [["ID", "Ioana Dobre", "s-a legat pe 25 noiembrie"], ["AM", "Ana Matei", "s-a legat pe 16 noiembrie"], ["RI", "Radu Ilie", "s-a legat pe 12 noiembrie"]];
  const invite = card(1358, 150, 641, 660, `<div style="padding:34px 36px">
    <div style="font-size:28px;line-height:34px;font-weight:700">Adaugă un pacient</div>
    <div style="margin-top:10px;font-size:17px;line-height:25px;color:${T.mute}">Dă-i codul tău. Îl scrie în tab-ul Meet prima dată când vrea o ședință live, și apare în listă.</div>
    <div style="margin-top:26px;display:flex;gap:10px">${[...CODE].map(box).join("")}</div>
    <div style="margin-top:20px">${yBtn("Copiază codul", ico.copy, 58, 18).replace("display:inline-flex", "display:flex")}</div>
    <div style="margin-top:28px;height:1px;background:${T.hair}"></div>
    <div style="margin-top:22px">${eyebrow("Legați recent")}</div>
    ${recent.map(([i, n, w]) => `<div style="margin-top:14px;display:flex;align-items:center;gap:14px">${avatar(i, 40)}<span style="flex:1;font-size:16px;font-weight:600">${n}</span><span style="font-size:15px;color:${T.mute}">${w}</span></div>`).join("")}
  </div>
  <div style="position:absolute;left:36px;right:36px;bottom:28px;font-size:14px;line-height:20px;color:${T.mute}">Același cod pentru toți pacienții tăi. Un pacient are un singur kinetoterapeut: dacă scrie alt cod, trece la acela.</div>`);
  const bar = `<div style="position:absolute;left:44px;top:150px">${tabs([["Toți", 7], ["S-au antrenat azi", 4], ["Fără antrenament de 3 zile", 1]])}</div>`;
  return grid(700, 470) + title("Pacienți", `Numele, vârsta și diagnosticul fiecăruia${dot}date demonstrative`) + bar + table + invite;
};

const MOCKS = {
  "1701-overview-lumen": { hash: "overview", build: m1701 },
  "1702-overview-checkin": { hash: "overview", build: m1702 },
  "1703-pacienti-list-detail": { hash: "pacienti", build: m1703 },
  "1704-pacienti-table-invite": { hash: "pacienti", build: m1704 },
};

const want = process.argv.slice(2);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
for (const [id, m] of Object.entries(MOCKS)) {
  if (want.length && !want.some((w) => id.startsWith(w))) continue;
  await page.goto("about:blank");
  await page.goto(`http://localhost:3217/terapeut#${m.hash}`, { waitUntil: "load", timeout: 120000 });
  await page.waitForSelector(`[data-ref=kineto-${m.hash}]`, { timeout: 60000 });
  await page.evaluate((html) => {
    const stage = document.querySelector("[data-lobby]");
    stage.querySelectorAll("[data-ref^=kineto-]").forEach((el) => (el.style.display = "none"));
    // The Next dev badge isn't part of the app: keep it out of the picture.
    document.querySelectorAll("nextjs-portal").forEach((el) => el.remove());
    const layer = document.createElement("div");
    layer.setAttribute("data-mock", "");
    layer.style.cssText = "position:absolute;left:0;top:68px;width:2043px;height:885px;transform:scale(0.94);transform-origin:0 0;color:#15191c";
    layer.innerHTML = html;
    stage.appendChild(layer);
  }, m.build());
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${id}.jpg`, type: "jpeg", quality: 90 });
  if (CHECK) await page.screenshot({ path: `${CHECK}/${id}.jpg`, type: "jpeg", quality: 62 });
  console.log("wrote", id);
}
await browser.close();
