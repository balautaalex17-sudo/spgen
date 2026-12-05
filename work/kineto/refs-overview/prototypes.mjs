// Kineto Overview prototypes 1881-1883, injected under the real /terapeut top bar (same stage area as the built tabs
// and mocks 1701-1704: 2043 x 885 at 0.94 under the 68 bar, 44 edges, 24 between cards). Each copies one reference
// screen from board 1801-1820 with Kineto content (Alex, 2026-12-05: "create prototypes", directions "you choose"):
//   1881 after 1801 ABC Trainerize home (real product): needs-attention counts, today's activity, messages, session, reps.
//   1882 after 1812 Vita: two-tone greeting with three notes, reps against workouts field, when mistakes happen, patients to watch.
//   1883 after 1816 Therapist's home: upcoming sessions with last time's summary, the week and today's timeline.
// Helpers and tokens copied from work/kineto/mocks17.mjs. All data is sample and says so on screen.
// Usage (dev server on 3217): node work/kineto/refs-overview/prototypes.mjs [id ...]
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");

const OUT = "C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/docs/reviews/kineto-overview-refs-2026-12-05/prototypes";
const CHECK = process.env.CHECK_DIR;
mkdirSync(OUT, { recursive: true });

const T = { ink: "#15191c", dark: "#1d2226", mute: "#56595d", well: "#ebeaea", cell: "#f4f3f4", hair: "#eeedee", y: "#fcf23b", yWash: "#fcfbef", navOn: "#fcf9d2" };
const SH = {
  card: "0 1px 3px rgb(20 24 28 / 0.025), 0 4px 10px -3px rgb(20 24 28 / 0.05), 0 12px 24px -10px rgb(20 24 28 / 0.10)",
  control: "0 1px 2px rgb(20 24 28 / 0.08), 0 3px 8px -3px rgb(20 24 28 / 0.10)",
  cta: "inset 0 1px 0 rgb(255 255 255 / 0.55), 0 2px 4px rgb(140 125 0 / 0.18), 0 14px 28px -10px rgb(190 170 0 / 0.55)",
  sel: "0 0 0 2px #e6dc78, 0 1px 2px rgb(120 110 0 / 0.08), 0 16px 34px -16px rgb(170 150 0 / 0.32)",
};
const svg = (d, s = 20, w = 1.75) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" style="flex:none">${d}</svg>`;
const ico = {
  video: (s = 20) => svg(`<path d="m16 13 5.2 3.1a.5.5 0 0 0 .8-.4V8.3a.5.5 0 0 0-.8-.4L16 11"/><rect x="2" y="6" width="14" height="12" rx="2"/>`, s),
  chat: (s = 18) => svg(`<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>`, s, 1.8),
  link: (s = 18) => svg(`<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>`, s, 1.8),
  arrow: (s = 18) => svg(`<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`, s, 1.8),
  left: (s = 18) => svg(`<path d="m15 18-6-6 6-6"/>`, s, 2),
  right: (s = 18) => svg(`<path d="m9 18 6-6-6-6"/>`, s, 2),
  scan: (s = 26) => svg(`<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="1"/><path d="M18.94 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.88 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.88 0"/>`, s, 1.7),
  calX: (s = 26) => svg(`<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="m14 14-4 4"/><path d="m10 14 4 4"/>`, s, 1.7),
  msg: (s = 26) => svg(`<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/>`, s, 1.7),
  down: (s = 26) => svg(`<path d="M16 17h6v-6"/><path d="m22 17-8.5-8.5-5 5L2 7"/>`, s, 1.7),
};
const card = (x, y, w, h, inner, extra = "") => `<section style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#fff;border-radius:28px;box-shadow:${SH.card};overflow:hidden;${extra}">${inner}</section>`;
const title = (h, sub, h2 = "") => `<div style="position:absolute;left:44px;top:44px"><h1 style="margin:0;font-size:41px;line-height:45px;font-weight:600;letter-spacing:-0.025em;white-space:nowrap;color:${T.ink}">${h}${h2 ? `<br><span style="color:${T.mute};font-weight:500">${h2}</span>` : ""}</h1>${sub ? `<p style="margin:12px 0 0;font-size:17px;white-space:nowrap;color:${T.mute}">${sub}</p>` : ""}</div>`;
const dot = `<span style="display:inline-block;width:4px;height:4px;border-radius:50%;background:${T.mute};margin:0 10px;vertical-align:middle"></span>`;
const yBtn = (label, icon = "", h = 61, fs = 24) => `<span style="display:inline-flex;align-items:center;justify-content:center;gap:12px;height:${h}px;padding:0 28px;border-radius:${h / 2}px;background:${T.y};box-shadow:${SH.cta};font-size:${fs}px;font-weight:600;color:${T.ink};white-space:nowrap">${icon}${label}</span>`;
const ghost = (label, icon = "", h = 44, fs = 15) => `<span style="display:inline-flex;align-items:center;justify-content:center;gap:8px;height:${h}px;padding:0 ${label ? 18 : 0}px;${label ? "" : `width:${h}px;`}border-radius:${h / 2}px;background:#fff;box-shadow:inset 0 0 0 1px ${T.hair}, ${SH.control};font-size:${fs}px;font-weight:500;color:${T.ink};white-space:nowrap">${icon}${label}</span>`;
const avatar = (n, s = 40, bg = T.well, ring = false) => `<span style="display:inline-grid;place-items:center;width:${s}px;height:${s}px;border-radius:50%;background:${bg};font-size:${Math.round(s * 0.34)}px;font-weight:600;color:${T.ink};flex:none;${ring ? "box-shadow:0 0 0 3px #fff" : ""}">${n}</span>`;
const faces = (list, s = 36) => `<span style="display:inline-flex;gap:6px">${list.map((n) => avatar(n, s)).join("")}</span>`;
const eyebrow = (t) => `<div style="font-size:15px;font-weight:600;letter-spacing:.02em;text-transform:uppercase;color:${T.mute}">${t}</div>`;
const grid = (cx, cy) => `<div aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px);background-size:96px 96px,96px 96px,24px 24px,24px 24px;-webkit-mask-image:radial-gradient(ellipse 1100px 640px at ${cx}px ${cy}px,#000 0%,rgb(0 0 0 / .55) 45%,transparent 100%)"></div>`;
const tabs = (items, on = 0, h = 40, fs = 15) => `<div style="display:inline-flex;gap:4px;padding:4px;border-radius:${h / 2 + 4}px;background:${T.well}">${items.map(([l, n], i) => `<span style="display:inline-flex;align-items:center;gap:8px;height:${h}px;padding:0 16px;border-radius:${h / 2}px;font-size:${fs}px;font-weight:${i === on ? 600 : 500};${i === on ? `background:#fff;box-shadow:${SH.control}` : ""}">${l}${n === undefined ? "" : `<span style="font-size:14px;font-weight:500;color:${T.mute}">${n}</span>`}</span>`).join("")}</div>`;
const head = (t, n, right = "") => `<div style="position:absolute;left:28px;right:28px;top:22px;height:40px;display:flex;align-items:center;gap:12px"><span style="font-size:20px;font-weight:700">${t}</span>${n === "" ? "" : `<span style="font-size:15px;color:${T.mute}">${n}</span>`}<span style="flex:1"></span>${right}</div>`;
/** The "needs you" mark: a yellow dot ringed in ink (same mark as the unread mark on 1701). */
const mark = (s = 10) => `<span style="display:inline-block;flex:none;width:${s}px;height:${s}px;border-radius:50%;background:${T.y};box-shadow:0 0 0 1.5px ${T.ink}"></span>`;

// ---------- Sample patients (same people, ages and diagnoses as mocks 1701-1704 and the Calendar's pool) ----------
// reps / wrong = this week's camera reps; done / plan = workouts done of those planned this week.
const P = {
  andrei: { i: "AP", n: "Andrei Popa", age: 34, dx: "Ligament încrucișat anterior, operat", z: "Genunchi", reps: 142, wrong: 21, done: 6, plan: 7, unread: 0,
    days: [20, 18, 0, 22, 21, 0, 19, 20, 22, 0, 21, 20, 23, 22], bad: [8, 11, 13], why: "<b>21 din 142</b> de repetări cu genunchiul spre interior" },
  elena: { i: "ER", n: "Elena Radu", age: 58, dx: "Umăr înghețat, faza de dezghețare", z: "Umăr", reps: 110, wrong: 8, done: 5, plan: 7, unread: 1,
    days: [16, 0, 15, 17, 0, 16, 15, 0, 16, 17, 15, 0, 16, 15], bad: [], why: "Ți-a scris la <b>08:12</b>: se oprește când o trage umărul?" },
  mihai: { i: "MS", n: "Mihai Stan", age: 45, dx: "Sindrom de impingement al umărului", z: "Umăr", reps: 180, wrong: 31, done: 7, plan: 7, unread: 1,
    days: [25, 26, 24, 27, 0, 25, 26, 27, 25, 26, 26, 26, 27, 25], bad: [9, 12, 13], why: "Se leagănă din șolduri la <b>31 din 180</b> de repetări" },
  ana: { i: "AM", n: "Ana Matei", age: 36, dx: "Durere lombară nespecifică", z: "Spate", reps: 96, wrong: 12, done: 4, plan: 7, unread: 1,
    days: [14, 0, 0, 15, 0, 13, 0, 0, 14, 13, 0, 12, 0, 15], bad: [13], why: "<b>4 din 7</b> antrenamente; o doare după podul fesier" },
  ioana: { i: "ID", n: "Ioana Dobre", age: 29, dx: "Entorsă de gleznă", z: "Gleznă", reps: 60, wrong: 5, done: 3, plan: 7, unread: 0,
    days: [10, 9, 0, 10, 11, 0, 10, 9, 10, 0, 11, 0, 0, 0], bad: [], why: "<b>Niciun antrenament de 3 zile</b>" },
  vlad: { i: "VE", n: "Vlad Ene", age: 27, dx: "Ligament încrucișat anterior, operat", z: "Genunchi", reps: 120, wrong: 6, done: 7, plan: 7, unread: 0,
    days: [18, 17, 18, 0, 19, 18, 17, 18, 19, 18, 18, 18, 19, 18], bad: [], why: "Merge bine: <b>6 greșeli din 120</b>" },
  radu: { i: "RI", n: "Radu Ilie", age: 41, dx: "Leziune de menisc, după tratament", z: "Genunchi", reps: 150, wrong: 9, done: 6, plan: 7, unread: 0,
    days: [22, 21, 0, 22, 23, 21, 0, 22, 21, 22, 0, 23, 22, 21], bad: [], why: "Merge bine: <b>9 greșeli din 150</b>" },
};
const ALL = Object.values(P);
const pct = (p) => Math.round(((p.reps - p.wrong) / p.reps) * 100);
const REPS = ALL.reduce((s, p) => s + p.reps, 0); // 858
const WRONG = ALL.reduce((s, p) => s + p.wrong, 0); // 92
const first = (p) => p.n.split(" ")[0];

// ---------- 1881: after 1801 ABC Trainerize home ----------
const m1881 = () => {
  const cell = (icon, n, word, who, last) => `<div style="flex:1;display:flex;gap:18px;padding:0 28px;${last ? "" : `box-shadow:1px 0 0 ${T.hair}`}">
      <span style="margin-top:8px;color:${T.ink}">${icon}</span>
      <div style="min-width:0"><div style="font-size:44px;line-height:48px;font-weight:700;letter-spacing:-0.02em">${n}</div>
      <div style="margin-top:2px;font-size:17px;font-weight:600">${word}</div><div style="margin-top:4px;font-size:15px;line-height:20px;color:${T.mute}">${who}</div></div></div>`;
  const need = card(44, 146, 1955, 186, head("Au nevoie de tine", "5 pacienți", ghost("Toți pacienții", ico.arrow(16), 40, 15)) +
    `<div style="position:absolute;left:0;right:0;top:78px;display:flex">
      ${cell(ico.scan(), "2", "greșesc mișcarea", "Andrei: 21 din 142, Mihai: 31 din 180")}
      ${cell(ico.calX(), "1", "fără antrenament de 3 zile", "Ioana Dobre, gleznă")}
      ${cell(ico.msg(), "3", "mesaje necitite", "Elena, Mihai și Ana")}
      ${cell(ico.down(), "1", "se antrenează rar", "Ana: 4 din 7 antrenamente", true)}</div>`);

  const ev = [
    ["", "Ședința <b>Spate: zona lombară</b> s-a ținut: au venit 4 din 4", "10:00"],
    ["VE", "<b>Vlad Ene</b> a terminat antrenamentul: 6 greșeli din 120 de repetări", "09:02"],
    ["ER", "<b>Elena Radu</b> ți-a scris: „Mă opresc când mă trage umărul?”", "08:12", true],
    ["AP", "<b>Andrei Popa</b> a terminat genuflexiunea pe un picior: 21 din 142 cu genunchiul spre interior", "08:10", true],
    ["MS", "<b>Mihai Stan</b> ți-a trimis un video cu atingerile de umăr în plank", "07:31", true],
    ["RI", "<b>Radu Ilie</b> a terminat antrenamentul: 9 greșeli din 150 de repetări", "06:50"],
  ];
  const feed = card(44, 356, 820, 454, head("Ce s-a întâmplat azi", "6") +
    ev.map(([a, t, h, m], k) => `<div style="position:absolute;left:28px;right:28px;top:${78 + k * 61}px;height:61px;display:flex;align-items:center;gap:16px;${k ? `box-shadow:0 -1px 0 ${T.hair}` : ""}">
      ${a ? avatar(a, 38) : `<span style="display:inline-grid;place-items:center;width:38px;height:38px;border-radius:50%;background:${T.cell};flex:none">${ico.video(18)}</span>`}
      <span style="flex:1;font-size:16px;line-height:21px">${t}</span>${m ? mark(9) : ""}<span style="width:52px;text-align:right;font-size:15px;color:${T.mute}">${h}</span></div>`).join(""));

  const msgs = card(888, 356, 520, 215, head("Mesaje", "", ghost("Deschide Chat", ico.chat(16), 40, 15)) +
    `<div style="position:absolute;left:28px;top:80px;display:flex;align-items:baseline;gap:12px"><span style="font-size:44px;line-height:48px;font-weight:700">3</span><span style="font-size:17px;font-weight:600">mesaje necitite</span></div>
     <div style="position:absolute;left:28px;right:28px;top:146px;display:flex;align-items:center;gap:14px">${faces(["ER", "MS", "AM"], 40)}<span style="font-size:15px;line-height:20px;color:${T.mute}">Elena întreabă de umăr, Mihai a trimis un video, Ana spune că o doare</span></div>`);

  const today = ["AP", "VE", "RI", "MC", "ER", "ST"];
  const sess = card(888, 595, 520, 215, `<div style="position:absolute;left:28px;top:24px">${eyebrow("Azi, 18:00")}</div>
     <div style="position:absolute;left:28px;right:28px;top:50px;font-size:20px;line-height:26px;font-weight:700">Genunchi după operația de ligament</div>
     <div style="position:absolute;left:28px;top:84px;display:flex;align-items:center;gap:12px">${faces(today, 34)}<span style="font-size:15px;color:${T.mute}">6 din 8 locuri</span></div>
     <div style="position:absolute;left:28px;bottom:24px">${yBtn("Pornește ședința", ico.video(24))}</div>`);

  const sorted = [...ALL].sort((a, b) => pct(a) - pct(b));
  // each row: name and "N greșite din M", then one bar split into correct (ink) and wrong (well), as in board 1851
  const rrow = (p, k) => `<div style="position:absolute;left:28px;right:28px;top:${104 + k * 48}px;height:48px;padding-top:6px;box-sizing:border-box;${k ? `box-shadow:0 -1px 0 ${T.hair}` : ""}">
      <div style="display:flex;align-items:baseline;gap:10px;font-size:15px"><span><b style="font-weight:600">${p.n}</b><span style="color:${T.mute}">, ${p.z.toLowerCase()}</span></span><span style="flex:1"></span><span><b style="font-weight:600">${pct(p)}% corecte</b><span style="color:${T.mute}">, ${p.wrong} greșite din ${p.reps}</span></span></div>
      <div style="margin-top:8px;height:8px;border-radius:4px;background:${T.well};overflow:hidden;display:flex"><span style="width:${pct(p)}%;background:${T.ink};border-radius:4px"></span></div></div>`;
  const reps = card(1432, 356, 567, 454, head("Repetări corecte", "", tabs([["Puține"], ["Toate"]], 0, 34, 14)) +
    `<div style="position:absolute;left:28px;right:28px;top:72px;font-size:15px;line-height:20px;color:${T.mute}">Săptămâna asta, <b style="color:${T.ink}">${REPS - WRONG} din ${REPS}</b> de repetări au fost corecte.</div>` +
    sorted.map(rrow).join(""));
  return grid(1000, 470) + title("Bună ziua, Irina", `Sâmbătă, 5 decembrie. 5 pacienți au nevoie de tine azi${dot}date demonstrative`) + need + feed + msgs + sess + reps;
};

// ---------- 1882: after 1812 Vita ----------
const m1882 = () => {
  const note = (x, w, k, v) => `<div style="position:absolute;left:${x}px;top:52px;width:${w}px"><div style="font-size:15px;font-weight:600">${k}</div><div style="margin-top:6px;font-size:15px;line-height:21px;color:${T.mute}">${v}</div></div>`;
  const legend = `<div style="display:grid;gap:7px;margin-top:6px;font-size:15px;color:${T.mute}">
      <span style="display:flex;align-items:center;gap:10px">${mark(10)}are nevoie de tine</span>
      <span style="display:flex;align-items:center;gap:10px"><span style="width:10px;height:10px;border-radius:50%;background:${T.ink}"></span>merge bine</span></div>`;
  const notes = note(980, 330, "Azi", "<b style='color:#15191c'>5 din 7 pacienți au nevoie de tine.</b> 2 greșesc mișcarea, 3 ți-au scris, 1 nu s-a antrenat de 3 zile.") +
    note(1350, 300, "Ședința de azi", "<b style='color:#15191c'>18:00, Genunchi după operația de ligament.</b> 6 din 8 locuri, Andrei e printre ei.") +
    `<div style="position:absolute;left:1690px;top:52px;width:300px"><div style="font-size:15px;font-weight:600">Cum citești</div>${legend}</div>`;

  const sec = (x, y, n, t, sub) => `<div style="position:absolute;left:${x}px;top:${y}px;display:flex;align-items:baseline;gap:12px;white-space:nowrap"><span style="font-size:15px;color:${T.mute}">${n}</span><span style="font-size:20px;font-weight:700">${t}</span><span style="font-size:15px;color:${T.mute}">${sub}</span></div>`;

  // (01) correct reps against workouts done: x 40..100 %, y 80..100 %
  const FW = 1150, FH = 372, px0 = 70, px1 = FW - 50, py0 = 56, py1 = FH - 56;
  const X = (v) => px0 + ((v - 35) / 72) * (px1 - px0), Y = (v) => py1 - ((v - 79) / 21) * (py1 - py0);
  const need = new Set(["andrei", "mihai", "elena", "ana", "ioana"]);
  const lab = { andrei: [14, -14], mihai: [-172, -14], elena: [14, -14], ana: [14, -14], ioana: [14, -14], vlad: [-148, -42], radu: [14, -14] };
  const pts = Object.entries(P).map(([k, p]) => {
    const x = X((p.done / p.plan) * 100), y = Y(((p.reps - p.wrong) / p.reps) * 100);
    const [dx, dy] = lab[k];
    const d = need.has(k) ? `<span style="position:absolute;left:${x - 7}px;top:${y - 7}px;width:14px;height:14px;border-radius:50%;background:${T.y};box-shadow:0 0 0 2px ${T.ink}"></span>` : `<span style="position:absolute;left:${x - 6}px;top:${y - 6}px;width:12px;height:12px;border-radius:50%;background:${T.ink}"></span>`;
    return d + `<span style="position:absolute;left:${x + dx}px;top:${y + dy}px;height:28px;padding:0 12px;border-radius:14px;background:#fff;box-shadow:${SH.control};display:flex;align-items:center;font-size:14px;font-weight:600;white-space:nowrap">${p.n}<span style="font-weight:500;color:${T.mute};margin-left:6px">${pct(p)}%</span></span>`;
  }).join("");
  const lines = `<div style="position:absolute;left:${X(75)}px;top:16px;height:${py1 - 16}px;border-left:1.5px dashed #c9c8ca"></div><div style="position:absolute;left:${px0}px;width:${px1 - px0}px;top:${Y(90)}px;border-top:1.5px dashed #c9c8ca"></div>`;
  const corner = (x, y, t, al = "left") => `<div style="position:absolute;${al}:${x}px;top:${y}px;font-size:14px;font-weight:600;color:${T.mute}">${t}</div>`;
  const axes = `<div style="position:absolute;left:${px0}px;right:50px;top:${FH - 34}px;display:flex;justify-content:space-between;font-size:14px;color:${T.mute}"><span>puține antrenamente</span><span>antrenamente făcute din cele planificate</span><span>toate</span></div>
     <div style="position:absolute;left:22px;top:${Y(100) - 8}px;font-size:13px;color:${T.mute}">100%</div><div style="position:absolute;left:22px;top:${Y(90) - 8}px;font-size:13px;color:${T.mute}">90%</div><div style="position:absolute;left:22px;top:${Y(80) - 8}px;font-size:13px;color:${T.mute}">80%</div>`;
  const field = card(44, 196, FW, FH + 2, "" +
    corner(px0 + 8, 20, "Corect, dar rar") + corner(40, 20, "Merge bine", "right") + corner(px0 + 8, Y(90) + 10, "Rar și cu greșeli") + corner(40, Y(90) + 10, "Se antrenează, dar greșește", "right") +
    lines + pts + axes);

  // (02) when mistakes happen: wrong reps by day and hour (sums to 92)
  const M = [[0, 1, 0, 0, 0, 1, 2, 4, 2], [1, 0, 0, 0, 1, 1, 2, 5, 2], [0, 1, 0, 1, 0, 1, 3, 4, 3], [0, 0, 1, 0, 0, 2, 2, 6, 2], [1, 0, 0, 0, 1, 1, 3, 5, 3], [0, 1, 1, 0, 0, 1, 2, 4, 3], [1, 1, 0, 0, 1, 2, 3, 6, 4]];
  const D = ["Lun", "Mar", "Mie", "Joi", "Vin", "Sâm", "Dum"], H = ["06", "08", "10", "12", "14", "16", "18", "20", "22"];
  const cw = 64, rh = 32, gx = 74, gy = 56;
  const dots = M.map((row, r) => `<div style="position:absolute;left:28px;top:${gy + r * rh}px;height:${rh}px;line-height:${rh}px;font-size:14px;color:${T.mute}">${D[r]}</div>` +
    row.map((v, c) => { const s = v ? 7 + v * 3 : 5; const cx = gx + c * cw + cw / 2, cy = gy + r * rh + rh / 2;
      return `<span style="position:absolute;left:${cx - s / 2}px;top:${cy - s / 2}px;width:${s}px;height:${s}px;border-radius:50%;${v >= 5 ? `background:${T.y};box-shadow:0 0 0 1.5px ${T.ink}` : v ? `background:${T.ink}` : `background:#d6d5d7`}"></span>`; }).join("")).join("") +
    H.map((h, c) => `<div style="position:absolute;left:${gx + c * cw}px;width:${cw}px;top:${gy + 7 * rh + 4}px;text-align:center;font-size:13px;color:${T.mute}">${h}</div>`).join("");
  const when = card(1218, 196, 781, FH + 2, `<div style="position:absolute;left:28px;top:22px;font-size:15px;color:${T.mute}">Repetări greșite, după zi și oră, ultimele 7 zile; galben = multe greșeli</div>` + dots +
    `<div style="position:absolute;left:28px;right:28px;bottom:22px;display:flex;gap:12px;align-items:flex-start">${mark(10).replace("display:inline-block", "display:inline-block;margin-top:6px")}<span style="font-size:16px;line-height:22px"><b>Cele mai multe greșeli vin seara, între 20:00 și 22:00: 34 din 92.</b> Duminica sunt cele mai multe.</span></div>`);

  // (03) patients to watch: 14 days, one dot per day (size = reps that day, yellow = many wrong reps)
  const strip = (p) => `<div style="display:flex;align-items:center;gap:0;margin-top:14px;height:26px">${p.days.map((v, i) => {
    const s = v ? 8 + (v / 27) * 12 : 6; const bad = p.bad.includes(i);
    return `<span style="width:28px;display:grid;place-items:center"><span style="width:${s}px;height:${s}px;border-radius:50%;${bad ? `background:${T.y};box-shadow:0 0 0 1.5px ${T.ink}` : v ? `background:${T.ink}` : `box-shadow:inset 0 0 0 1.5px #c9c8ca`}"></span></span>`; }).join("")}</div>
    <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:13px;color:${T.mute};width:392px"><span>22 nov.</span><span>azi</span></div>`;
  const watch = [P.andrei, P.mihai, P.ana, P.ioana];
  const W4 = (1955 - 3 * 24) / 4;
  const cards = watch.map((p, k) => card(44 + k * (W4 + 24), 626, W4, 184, `<div style="padding:22px 26px">
      <div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:700">${p.n}</div><div style="margin-top:2px;font-size:14px;color:${T.mute};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.dx}</div></div>
      <div style="text-align:right"><div style="font-size:24px;line-height:26px;font-weight:700">${pct(p)}%</div><div style="font-size:13px;color:${T.mute}">corecte</div></div></div>
      <div style="margin-top:10px;font-size:15px;line-height:20px">${p.why}</div>${strip(p)}</div>`)).join("");

  return grid(700, 420) + title("Bună ziua,", "", "Irina.") + notes +
    sec(44, 160, "01", "Repetări corecte față de antrenamente", "un punct = un pacient") +
    `<div style="position:absolute;right:${2043 - 44 - 1150}px;top:150px">${tabs([["Toți", 7], ["Genunchi", 3], ["Umăr", 2], ["Spate", 1], ["Gleznă", 1]], 0, 34, 14)}</div>` +
    sec(1218, 160, "02", "Când greșesc", "") +
    sec(44, 590, "03", "Pacienți de urmărit", `punct = o zi, mai mare = mai multe repetări, galben = multe greșeli${dot}date demonstrative`) +
    field + when + cards;
};

// ---------- 1883: after 1816 Therapist's home ----------
const m1883 = () => {
  const row = (o) => `<div style="position:absolute;left:12px;right:12px;top:${o.y}px;height:${o.h}px;border-radius:24px;padding:20px 22px;box-sizing:border-box;display:flex;gap:24px;${o.on ? `background:${T.yWash};box-shadow:${SH.sel}` : o.k ? `box-shadow:0 -1px 0 ${T.hair};border-radius:0` : ""}">
      <div style="width:96px;flex:none"><div style="font-size:28px;line-height:32px;font-weight:700">${o.time}</div><div style="margin-top:2px;font-size:15px;color:${T.mute}">${o.day}</div></div>
      <div style="flex:1;min-width:0"><div style="font-size:20px;line-height:26px;font-weight:700">${o.t}</div>
        <div style="margin-top:6px;display:flex;align-items:center;gap:12px;font-size:15px;color:${T.mute}">${o.faces ? faces(o.faces, 30) : ""}<span>${o.seats}</span></div>
        <div style="margin-top:${o.on ? 16 : 10}px;font-size:15px;line-height:21px">${o.on ? `<div style="font-weight:600">Data trecută, miercuri 2 decembrie</div>` : ""}<span style="color:${o.on ? T.ink : T.mute}">${o.last}</span></div></div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:12px">${o.on ? yBtn("Pornește ședința", ico.video(24)) + ghost("Trimite linkul", ico.link(16), 44, 15) : ghost("Trimite linkul", ico.link(16), 44, 15)}</div></div>`;
  const list = card(44, 150, 1180, 660, head("Următoarele 4 ședințe", "", ghost("Vezi calendarul", ico.arrow(16), 40, 15)) +
    row({ y: 76, h: 190, on: true, time: "18:00", day: "azi", t: "Genunchi după operația de ligament", faces: ["AP", "VE", "RI", "MC", "ER", "ST"], seats: "6 din 8 locuri",
      last: "Au venit 8 din 8. La genuflexiunea pe un picior, 3 au dus genunchiul spre interior: Andrei, George și Maria. Începe cu ea și urmărește-i pe ei trei." }) +
    row({ y: 290, h: 120, time: "19:00", day: "marți 8", t: "Umăr: mobilitate", seats: "5 din 8 locuri", last: "Data trecută (joi, 3 decembrie): au venit 6, nicio greșeală semnalată." }) +
    row({ y: 410, h: 120, k: 1, time: "18:00", day: "joi 10", t: "Gleznă: echilibru", seats: "3 din 8 locuri", last: "Data trecută (luni, 30 noiembrie): au venit 7; Ioana s-a oprit la jumătate." }) +
    row({ y: 530, h: 120, k: 1, time: "10:00", day: "sâmbătă 12", t: "Genunchi după operația de ligament", seats: "3 din 8 locuri", last: "Prima ședință de dimineață a grupei." }));

  const days = [["L", 30], ["M", 1], ["M", 2], ["J", 3], ["V", 4], ["S", 5], ["D", 6]];
  const week = `<div style="position:absolute;left:28px;right:28px;top:78px;display:flex;justify-content:space-between">${days.map(([d, n], i) => `<div style="width:72px;height:76px;border-radius:24px;display:grid;place-items:center;align-content:center;gap:2px;${i === 5 ? `background:${T.y};box-shadow:${SH.cta}` : ""}"><span style="font-size:14px;color:${i === 5 ? T.ink : T.mute}">${d}</span><span style="font-size:22px;font-weight:${i === 5 ? 700 : 600}">${n}</span></div>`).join("")}</div>`;
  const who = [
    [P.andrei, "21 din 142 cu genunchiul spre interior", true],
    [P.vlad, "merge bine: 6 greșeli din 120"],
    [P.radu, "merge bine: 9 greșeli din 150"],
    [{ i: "MC", n: "Maria Cojocaru" }, "a greșit genuflexiunea data trecută", true],
    [{ i: "ER", n: "Elisabeta Rusu" }, "proteză de genunchi: fără sărituri"],
    [{ i: "ST", n: "Sorin Tudor" }, "tendinită rotuliană: fără încărcare"],
  ];
  const tl = `<div style="position:absolute;left:28px;right:28px;top:176px;display:flex;font-size:14px;color:${T.mute}"><span style="width:92px">Ora</span><span>Cine vine</span></div>
    <div style="position:absolute;left:28px;right:28px;top:206px;height:60px;display:flex;align-items:center;opacity:.6"><div style="width:92px"><div style="font-size:16px;font-weight:600">10:00</div><div style="font-size:13px;color:${T.mute}">11:00</div></div>
      <div><div style="font-size:16px;font-weight:600">Spate: zona lombară</div><div style="font-size:14px;color:${T.mute}">s-a ținut, au venit 4</div></div></div>
    <div style="position:absolute;left:28px;right:28px;top:274px;display:flex">
      <div style="width:92px;flex:none"><div style="font-size:16px;font-weight:700">18:00</div><div style="font-size:13px;color:${T.mute}">19:00</div></div>
      <div style="flex:1;border-left:1.5px solid ${T.hair};padding-left:18px">
        <div style="font-size:16px;font-weight:700">Genunchi după operația de ligament</div>
        ${who.map(([p, w, m]) => `<div style="display:flex;align-items:center;gap:12px;height:56px;${"box-shadow:0 -1px 0 " + T.hair}">${avatar(p.i, 34)}<div style="flex:1;min-width:0"><div style="font-size:15px;font-weight:600">${p.n}</div><div style="font-size:14px;color:${T.mute}">${w}</div></div>${m ? mark(10) : ""}</div>`).join("")}
      </div></div>`;
  const cal = card(1248, 150, 751, 660, head("Calendar", "30 noiembrie - 6 decembrie", `<span style="display:flex;gap:8px">${ghost("", ico.left(), 40)}${ghost("", ico.right(), 40)}</span>`) + week + tl);
  return grid(900, 470) + title("Bună, Irina. Să începem lucrul de azi.", `Sâmbătă, 5 decembrie: o ședință s-a ținut, următoarea e la 18:00${dot}date demonstrative`) + list + cal;
};

const MOCKS = {
  "1881-overview-trainerize": { build: m1881 },
  "1882-overview-vita": { build: m1882 },
  "1883-overview-therapist-home": { build: m1883 },
};

const want = process.argv.slice(2);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
for (const [id, m] of Object.entries(MOCKS)) {
  if (want.length && !want.some((w) => id.startsWith(w))) continue;
  await page.goto("about:blank");
  await page.goto("http://localhost:3217/terapeut#overview", { waitUntil: "load", timeout: 120000 });
  await page.waitForSelector("[data-ref=kineto-overview]", { timeout: 60000 });
  await page.evaluate((html) => {
    const stage = document.querySelector("[data-lobby]");
    stage.querySelectorAll("[data-ref^=kineto-]").forEach((el) => (el.style.display = "none"));
    document.querySelectorAll("nextjs-portal").forEach((el) => el.remove());
    const layer = document.createElement("div");
    layer.setAttribute("data-mock", "");
    layer.style.cssText = "position:absolute;left:0;top:68px;width:2043px;height:885px;transform:scale(0.94);transform-origin:0 0;color:#15191c";
    layer.innerHTML = html;
    stage.appendChild(layer);
  }, m.build());
  await page.waitForTimeout(700);
  // Report anything that spills past its card or the stage, so a capture is never judged with clipped text.
  const spill = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll("[data-mock] section").forEach((s) => {
      const r = s.getBoundingClientRect();
      s.querySelectorAll("*").forEach((e) => {
        const b = e.getBoundingClientRect();
        if (!b.width || !b.height) return;
        if (b.right > r.right + 1 || b.bottom > r.bottom + 1 || b.left < r.left - 1) out.push((e.textContent || e.tagName).trim().slice(0, 50));
      });
    });
    const st = document.querySelector("[data-mock]").getBoundingClientRect();
    return { out: [...new Set(out)].slice(0, 12), stageBottom: Math.round(st.bottom), vh: innerHeight };
  });
  console.log(id, JSON.stringify(spill));
  await page.screenshot({ path: `${OUT}/${id}.jpg`, type: "jpeg", quality: 90 });
  if (CHECK) await page.screenshot({ path: `${CHECK}/${id}.jpg`, type: "jpeg", quality: 62 });
  console.log("wrote", id);
}
await browser.close();
