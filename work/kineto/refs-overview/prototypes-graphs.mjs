// Kineto Overview prototypes 1884-1885: 1882's layout (Alex picked it, 2026-12-05: "something like this but with more
// intuitive graphs"), same title, notes, sections and card boxes; only the three graphs change.
//   1884 plain bars: 01 one row per patient (7 workout squares + a correct-reps bar with a 90% line), 02 a bar per two
//        hours with its number, 03 one bar per day for the last 7 days.
//   1885 like a calendar: 01 patients x last 7 days grid with the reps in each cell, 02 parts of the day x days table
//        with totals, 03 the last 4 weeks as a labelled line (correct % or workouts, whichever the card is about).
// Yellow keeps 1882's meaning: needs you (under 90% correct, a day with 1 in 5 reps wrong, the worst time of day).
// Every number comes from one per-patient, per-day table (DAY below) and is asserted before rendering.
// Usage (dev server on 3217): node work/kineto/refs-overview/prototypes-graphs.mjs [id ...]; CHECK_DIR=<dir> also writes check copies.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");

const OUT = "C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/docs/reviews/kineto-overview-refs-2026-12-05/prototypes";
const CHECK = process.env.CHECK_DIR;
mkdirSync(OUT, { recursive: true });

// ---------- Tokens and helpers (same as prototypes.mjs / mocks17.mjs) ----------
const T = { ink: "#15191c", mute: "#56595d", well: "#ebeaea", cell: "#f4f3f4", hair: "#eeedee", y: "#fcf23b", empty: "#c9c8ca", bar: "#dcdbdd", soft: "#68676e" };
const SH = {
  card: "0 1px 3px rgb(20 24 28 / 0.025), 0 4px 10px -3px rgb(20 24 28 / 0.05), 0 12px 24px -10px rgb(20 24 28 / 0.10)",
  control: "0 1px 2px rgb(20 24 28 / 0.08), 0 3px 8px -3px rgb(20 24 28 / 0.10)",
};
const card = (x, y, w, h, inner) => `<section style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#fff;border-radius:28px;box-shadow:${SH.card};overflow:hidden">${inner}</section>`;
const title = (h, h2) => `<div style="position:absolute;left:44px;top:44px"><h1 style="margin:0;font-size:41px;line-height:45px;font-weight:600;letter-spacing:-0.025em;white-space:nowrap;color:${T.ink}">${h}<br><span style="color:${T.mute};font-weight:500">${h2}</span></h1></div>`;
const dot = `<span style="display:inline-block;width:4px;height:4px;border-radius:50%;background:${T.mute};margin:0 10px;vertical-align:middle"></span>`;
const grid = (cx, cy) => `<div aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px);background-size:96px 96px,96px 96px,24px 24px,24px 24px;-webkit-mask-image:radial-gradient(ellipse 1100px 640px at ${cx}px ${cy}px,#000 0%,rgb(0 0 0 / .55) 45%,transparent 100%)"></div>`;
const tabs = (items, on = 0, h = 34, fs = 14) => `<div style="display:inline-flex;gap:4px;padding:4px;border-radius:${h / 2 + 4}px;background:${T.well}">${items.map(([l, n], i) => `<span style="display:inline-flex;align-items:center;gap:8px;height:${h}px;padding:0 16px;border-radius:${h / 2}px;font-size:${fs}px;font-weight:${i === on ? 600 : 500};${i === on ? `background:#fff;box-shadow:${SH.control}` : ""}">${l}<span style="font-size:14px;font-weight:500;color:${T.mute}">${n}</span></span>`).join("")}</div>`;
/** The "needs you" mark: a yellow dot ringed in ink. */
const mark = (s = 10) => `<span style="display:inline-block;flex:none;width:${s}px;height:${s}px;border-radius:50%;background:${T.y};box-shadow:0 0 0 1.5px ${T.ink}"></span>`;
const yFill = `background:${T.y};box-shadow:inset 0 0 0 1.5px ${T.ink}`;

// ---------- One table: reps and wrong reps per patient per day, Sun 29 Nov .. Sat 5 Dec (today) ----------
const DAY3 = ["Dum", "Lun", "Mar", "Mie", "Joi", "Vin", "Azi"];
const DATE = ["29", "30", "1", "2", "3", "4", ""];
const P = {
  andrei: { n: "Andrei Popa", z: "genunchi", dx: "Ligament încrucișat anterior, operat", reps: [22, 20, 22, 0, 25, 26, 27], wrong: [6, 2, 2, 0, 2, 3, 6],
    why: "<b>21 din 142</b> de repetări cu genunchiul spre interior", weeks: { kind: "pct", v: [74, 79, 82, 85] } },
  mihai: { n: "Mihai Stan", z: "umăr", dx: "Sindrom de impingement al umărului", reps: [27, 25, 26, 25, 26, 25, 26], wrong: [7, 3, 4, 3, 6, 2, 6],
    why: "Se leagănă din șolduri la <b>31 din 180</b> de repetări", weeks: { kind: "pct", v: [86, 85, 84, 83] } },
  ana: { n: "Ana Matei", z: "spate", dx: "Durere lombară nespecifică", reps: [24, 0, 24, 0, 24, 0, 24], wrong: [3, 0, 2, 0, 2, 0, 2],
    why: "Ți-a scris: o doare după podul fesier", weeks: { kind: "done", v: [7, 6, 5, 4] } },
  ioana: { n: "Ioana Dobre", z: "gleznă", dx: "Entorsă de gleznă", reps: [20, 20, 0, 20, 0, 0, 0], wrong: [2, 2, 0, 1, 0, 0, 0],
    why: "<b>Niciun antrenament de 3 zile</b>", weeks: { kind: "done", v: [7, 6, 6, 3] } },
  elena: { n: "Elena Radu", z: "umăr", dx: "Umăr înghețat", reps: [22, 22, 0, 22, 22, 0, 22], wrong: [2, 1, 0, 2, 1, 0, 2] },
  radu: { n: "Radu Ilie", z: "genunchi", dx: "Leziune de menisc", reps: [25, 25, 25, 25, 25, 0, 25], wrong: [2, 1, 1, 2, 1, 0, 2] },
  vlad: { n: "Vlad Ene", z: "genunchi", dx: "Ligament încrucișat anterior, operat", reps: [18, 17, 17, 17, 17, 17, 17], wrong: [1, 1, 1, 1, 0, 1, 1] },
};
const ALL = Object.values(P);
const sum = (a) => a.reduce((s, v) => s + v, 0);
const tot = (p) => sum(p.reps), bad = (p) => sum(p.wrong), done = (p) => p.reps.filter(Boolean).length;
const pct = (p) => Math.round(((tot(p) - bad(p)) / tot(p)) * 100);
const badDay = (p, d) => p.reps[d] > 0 && p.wrong[d] / p.reps[d] >= 0.2; // 1 in 5 reps wrong
const REPS = sum(ALL.map(tot)), WRONG = sum(ALL.map(bad));
const BYDAY = DAY3.map((_, d) => sum(ALL.map((p) => p.wrong[d])));
// Wrong reps by part of the day x day (rows sum to the parts, columns to BYDAY), and by two-hour slot.
const PARTS = [["Dimineața", "06-12", [3, 1, 1, 1, 1, 1, 1]], ["Prânz", "12-16", [1, 1, 0, 0, 1, 0, 1]], ["După-amiaza", "16-20", [6, 2, 3, 2, 3, 2, 6]],
  ["Seara", "20-22", [8, 4, 4, 4, 5, 2, 7]], ["Noaptea", "22-24", [5, 2, 2, 2, 2, 1, 4]]];
const SLOTS = [3, 4, 2, 1, 3, 9, 15, 34, 18]; // 06-08 .. 22-24

// Assert the numbers agree everywhere (the screens write them out, so a mismatch would show).
const want = { andrei: [142, 21, 6], mihai: [180, 31, 7], ana: [96, 9, 4], ioana: [60, 5, 3], elena: [110, 8, 5], radu: [150, 9, 6], vlad: [120, 6, 7] };
const fail = [];
for (const [k, [r, w, d]] of Object.entries(want)) if (tot(P[k]) !== r || bad(P[k]) !== w || done(P[k]) !== d) fail.push(`${k}: ${tot(P[k])}/${bad(P[k])}/${done(P[k])}`);
for (const p of ALL) p.reps.forEach((v, d) => { if (!v && p.wrong[d]) fail.push(`${p.n} wrong on a rest day ${d}`); });
if (P.ioana.reps.slice(4).some(Boolean)) fail.push("Ioana trained in the last 3 days");
const below = ALL.filter((p) => pct(p) < 90).map((p) => p.n).sort().join();
if (below !== "Andrei Popa,Mihai Stan") fail.push(`under 90%: ${below}`);
const badPeople = ALL.filter((p) => p.reps.some((_, d) => badDay(p, d))).map((p) => p.n).sort().join();
if (badPeople !== "Andrei Popa,Mihai Stan") fail.push(`bad days: ${badPeople}`);
PARTS[0][2].forEach((_, d) => { const c = sum(PARTS.map((r) => r[2][d])); if (c !== BYDAY[d]) fail.push(`day ${d}: parts ${c} vs ${BYDAY[d]}`); });
const partSums = PARTS.map((r) => sum(r[2])), slotParts = [sum(SLOTS.slice(0, 3)), sum(SLOTS.slice(3, 5)), sum(SLOTS.slice(5, 7)), SLOTS[7], SLOTS[8]];
if (partSums.join() !== slotParts.join() || sum(SLOTS) !== WRONG) fail.push(`parts ${partSums} slots ${slotParts} total ${sum(SLOTS)} vs ${WRONG}`);
if (Math.max(...BYDAY) !== BYDAY[0]) fail.push("Sunday is not the worst day");
if (P.andrei.weeks.v[3] !== pct(P.andrei) || P.mihai.weeks.v[3] !== pct(P.mihai) || P.ana.weeks.v[3] !== done(P.ana) || P.ioana.weeks.v[3] !== done(P.ioana)) fail.push("weeks");
if (fail.length) { console.error("DATA MISMATCH", fail); process.exit(1); }
console.log("data ok", { REPS, WRONG, BYDAY, pct: Object.fromEntries(Object.entries(P).map(([k, p]) => [k, pct(p)])) });

// ---------- Shared frame: 1882's title, notes, section heads, filters and card boxes ----------
const note = (x, w, k, v) => `<div style="position:absolute;left:${x}px;top:52px;width:${w}px"><div style="font-size:15px;font-weight:600">${k}</div><div style="margin-top:6px;font-size:15px;line-height:21px;color:${T.mute}">${v}</div></div>`;
const sec = (x, y, n, t, sub) => `<div style="position:absolute;left:${x}px;top:${y}px;display:flex;align-items:baseline;gap:12px;white-space:nowrap"><span style="font-size:15px;color:${T.mute}">${n}</span><span style="font-size:20px;font-weight:700">${t}</span><span style="font-size:15px;color:${T.mute}">${sub}</span></div>`;
const FW = 1150, FH = 374, W4 = (1955 - 3 * 24) / 4;
const ROWS = [...ALL].sort((a, b) => pct(a) - pct(b));
const WATCH = [P.andrei, P.mihai, P.ana, P.ioana];
const frame = (s1, s2, s3, sub1, sub2, sub3) => grid(700, 420) + title("Bună ziua,", "Irina.") +
  note(980, 330, "Azi", "<b style='color:#15191c'>5 din 7 pacienți au nevoie de tine.</b> 2 greșesc mișcarea, 3 ți-au scris, 1 nu s-a antrenat de 3 zile.") +
  note(1350, 300, "Ședința de azi", "<b style='color:#15191c'>18:00, Genunchi după operația de ligament.</b> 6 din 8 locuri, Andrei e printre ei.") +
  note(1690, 300, "Ultimele 7 zile", `<b style='color:#15191c'>${REPS - WRONG} din ${REPS}</b> repetări corecte, numărate de cameră de duminică până azi.`) +
  sec(44, 160, "01", s1[0], sub1) +
  `<div style="position:absolute;right:${2043 - 44 - FW}px;top:150px">${tabs([["Toți", 7], ["Genunchi", 3], ["Umăr", 2], ["Spate", 1], ["Gleznă", 1]])}</div>` +
  sec(1218, 160, "02", s2[0], sub2) + sec(44, 590, "03", s3[0], sub3) +
  card(44, 196, FW, FH, s1[1]) + card(1218, 196, 781, FH, s2[1]) +
  WATCH.map((p, k) => card(44 + k * (W4 + 24), 626, W4, 184, s3[1](p))).join("");
const lbl = (x, y, t, extra = "") => `<div style="position:absolute;left:${x}px;top:${y}px;font-size:14px;color:${T.mute};white-space:nowrap;${extra}">${t}</div>`;
const takeaway = (html) => `<div style="position:absolute;left:28px;right:28px;bottom:22px;display:flex;gap:12px;align-items:flex-start">${mark(10).replace("display:inline-block", "display:inline-block;margin-top:6px")}<span style="font-size:16px;line-height:22px">${html}</span></div>`;
const evening = `<b>Cele mai multe greșeli vin seara, între 20:00 și 22:00: ${SLOTS[7]} din ${WRONG}.</b> Duminică: ${BYDAY[0]}.`;
// Card head of section 03: name, diagnosis, and the one number the card is about.
const watchHead = (p) => {
  const big = p.weeks.kind === "pct" ? [`${pct(p)}%`, "corecte"] : [`${done(p)} din 7`, "antrenamente"];
  return `<div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:700">${p.n}</div><div style="margin-top:2px;font-size:14px;color:${T.mute};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.dx}</div></div>
    <div style="text-align:right"><div style="font-size:24px;line-height:26px;font-weight:700;white-space:nowrap">${big[0]}</div><div style="font-size:13px;color:${T.mute}">${big[1]}</div></div></div>
    <div style="margin-top:8px;font-size:15px;line-height:20px;white-space:nowrap">${p.why}</div>`;
};

// ---------- 1884: plain bars ----------
const m1884 = () => {
  // 01: one row per patient, most mistakes on top. Squares = workouts, bar = share of correct reps, dashed line = 90%.
  const BX = 552, BW = 300, line = BX + 0.9 * BW;
  const rows = ROWS.map((p, r) => {
    const y = 58 + r * 42, low = pct(p) < 90;
    const sq = p.reps.map((v) => `<span style="width:16px;height:16px;border-radius:5px;${v ? `background:${T.ink}` : `box-shadow:inset 0 0 0 1.5px ${T.empty}`}"></span>`).join("");
    return `<div style="position:absolute;left:28px;right:28px;top:${y}px;height:42px;${r ? `border-top:1px solid ${T.hair}` : ""}"></div>` +
      `<div style="position:absolute;left:28px;top:${y}px;height:42px;display:flex;align-items:center;font-size:15px;white-space:nowrap"><b style="font-weight:600">${p.n}</b><span style="color:${T.mute}">, ${p.z}</span></div>` +
      `<div style="position:absolute;left:288px;top:${y + 13}px;display:flex;gap:5px">${sq}</div>` +
      `<div style="position:absolute;left:444px;top:${y}px;height:42px;display:flex;align-items:center;font-size:15px">${done(p)} din 7</div>` +
      `<div style="position:absolute;left:${BX}px;top:${y + 14}px;width:${BW}px;height:14px;border-radius:7px;overflow:hidden;${low ? yFill : `background:${T.bar}`}"><div style="width:${pct(p)}%;height:100%;background:${T.ink}"></div></div>` +
      `<div style="position:absolute;right:28px;top:${y}px;height:42px;display:flex;align-items:center;font-size:15px;white-space:nowrap"><b style="font-weight:${low ? 700 : 600}">${pct(p)}% corecte</b><span style="color:${T.mute}">, ${bad(p)} greșite din ${tot(p)}</span></div>`;
  }).join("");
  const s1 = lbl(28, 24, "Pacient") + lbl(288, 24, "Antrenamente făcute") + lbl(BX, 24, "Repetări corecte") + lbl(line - 16, 24, "90%", "font-weight:600;color:#15191c") +
    `<div style="position:absolute;left:${line}px;top:50px;height:${58 + 7 * 42 - 50}px;border-left:1.5px dashed ${T.ink};opacity:.55;z-index:1"></div>` + rows;

  // 02: one bar per two hours with its number; the day line underneath; the sentence.
  const sw = 725 / 9, base = 226, max = Math.max(...SLOTS);
  const bars = SLOTS.map((v, i) => {
    const h = Math.max(3, Math.round((v / max) * 132)), x = 28 + i * sw, peak = v === max;
    return `<div style="position:absolute;left:${x}px;width:${sw}px;top:${base - h - 24}px;text-align:center;font-size:15px;font-weight:${peak ? 700 : 500}">${v}</div>` +
      `<div style="position:absolute;left:${x + sw / 2 - 20}px;top:${base - h}px;width:40px;height:${h}px;border-radius:8px 8px 3px 3px;${peak ? yFill : `background:${T.ink}`}"></div>` +
      `<div style="position:absolute;left:${x}px;width:${sw}px;top:${base + 8}px;text-align:center;font-size:13px;color:${T.mute}">${String(6 + i * 2).padStart(2, "0")}-${String(8 + i * 2).padStart(2, "0")}</div>`;
  }).join("");
  const days = `<div style="position:absolute;left:28px;right:28px;top:${base + 38}px;padding-top:12px;border-top:1px solid ${T.hair};display:flex;align-items:baseline;gap:6px;font-size:15px;white-space:nowrap">
      <span style="color:${T.mute};width:96px">Pe zile</span>${BYDAY.map((v, d) => `<span style="flex:1;text-align:center"><span style="color:${T.mute};font-size:14px">${DAY3[d]}</span> <b style="font-weight:${d === 0 ? 700 : 500}">${v}</b></span>`).join("")}</div>`;
  const s2 = lbl(28, 22, "Repetări greșite în fiecare două ore, ultimele 7 zile", "font-size:15px") + bars + days + takeaway(evening);

  // 03: one bar per day (height = reps that day), yellow = a day with 1 in 5 reps wrong, a flat line = no workout.
  const s3 = (p) => {
    const cw = (W4 - 52) / 7, base = 140;
    const cols = p.reps.map((v, d) => {
      const h = v ? Math.round((v / 27) * 38) : 0, x = cw * d;
      const b = v ? `<div style="position:absolute;left:${x + cw / 2 - 14}px;top:${base - h}px;width:28px;height:${h}px;border-radius:6px 6px 3px 3px;${badDay(p, d) ? yFill : `background:${T.ink}`}"></div>`
        : `<div style="position:absolute;left:${x + cw / 2 - 14}px;top:${base - 2}px;width:28px;height:2px;border-radius:1px;background:${T.empty}"></div>`;
      return b + `<div style="position:absolute;left:${x}px;width:${cw}px;top:${base + 4}px;text-align:center;font-size:13px;${d === 6 ? "font-weight:600" : `color:${T.mute}`}">${DAY3[d]}</div>`;
    }).join("");
    return `<div style="padding:20px 26px">${watchHead(p)}</div><div style="position:absolute;left:26px;right:26px;top:0;bottom:0">${cols}</div>`;
  };
  return frame(["Cum a lucrat fiecare pacient", s1], ["Când greșesc", s2], ["Pacienți de urmărit", s3],
    "ultimele 7 zile; galben = sub 90% corecte", "", `o bară = o zi; galben = zi cu multe greșeli${dot}date demonstrative`);
};

// ---------- 1885: like a calendar ----------
const m1885 = () => {
  // 01: patients x last 7 days; each cell = reps that day, empty = no workout, yellow = 1 in 5 reps wrong that day.
  const X0 = 300, CW = 80;
  const head1 = lbl(28, 24, "Pacient") + DAY3.map((d, i) => lbl(X0 + i * CW, 24, `${d}${DATE[i] ? ` ${DATE[i]}` : ""}`, `width:${CW - 14}px;text-align:center;${i === 6 ? "font-weight:600;color:#15191c" : ""}`)).join("") +
    lbl(870, 24, "Antrenamente", "width:120px;text-align:center") + lbl(1022, 24, "Corecte", "width:100px;text-align:right");
  const rows = ROWS.map((p, r) => {
    const y = 56 + r * 42, low = pct(p) < 90;
    const cells = p.reps.map((v, d) => `<div style="position:absolute;left:${X0 + d * CW}px;top:${y + 6}px;width:${CW - 14}px;height:30px;border-radius:9px;display:grid;place-items:center;font-size:14px;font-weight:${badDay(p, d) ? 700 : 500};${!v ? `box-shadow:inset 0 0 0 1.5px ${T.empty}` : badDay(p, d) ? yFill : `background:${T.cell}`}">${v || ""}</div>`).join("");
    return `<div style="position:absolute;left:28px;right:28px;top:${y}px;height:42px;${r ? `border-top:1px solid ${T.hair}` : ""}"></div>` +
      `<div style="position:absolute;left:28px;top:${y}px;height:42px;display:flex;align-items:center;font-size:15px;white-space:nowrap"><b style="font-weight:600">${p.n}</b><span style="color:${T.mute}">, ${p.z}</span></div>` + cells +
      `<div style="position:absolute;left:870px;width:120px;top:${y}px;height:42px;display:grid;place-items:center;font-size:15px">${done(p)} din 7</div>` +
      `<div style="position:absolute;right:28px;top:${y}px;height:42px;display:flex;align-items:center;font-size:15px;font-weight:${low ? 700 : 500}">${pct(p)}%</div>`;
  }).join("");
  const s1 = head1 + rows;

  // 02: parts of the day x days, numbers written, totals on the right and at the bottom.
  const LX = 28, DX = 236, DW = 62, TX = 753, RH = 34;
  const cell = (x, y, t, bold) => `<div style="position:absolute;left:${x}px;width:${DW}px;top:${y}px;height:${RH}px;display:grid;place-items:center;font-size:15px;font-weight:${bold ? 700 : 500}">${t}</div>`;
  const tcell = (y, t, bold) => `<div style="position:absolute;right:28px;top:${y}px;height:${RH}px;display:flex;align-items:center;font-size:15px;font-weight:${bold ? 700 : 600}">${t}</div>`;
  const maxPart = Math.max(...PARTS.map((r) => sum(r[2])));
  const tbl = lbl(LX, 22, "Repetări greșite, pe zile și ore, ultimele 7 zile", "font-size:15px") +
    DAY3.map((d, i) => lbl(DX + i * DW, 60, d, `width:${DW}px;text-align:center;${i === 6 ? "font-weight:600;color:#15191c" : ""}`)).join("") + lbl(TX - 60, 60, "Total", "width:60px;text-align:right") +
    PARTS.map(([name, hrs, v], r) => {
      const y = 86 + r * RH, top = sum(v) === maxPart;
      return `<div style="position:absolute;left:28px;right:28px;top:${y}px;border-top:1px solid ${T.hair}"></div>` +
        `<div style="position:absolute;left:${LX}px;top:${y}px;height:${RH}px;display:flex;align-items:center;gap:8px;font-size:15px;white-space:nowrap">${top ? mark(10) : ""}<b style="font-weight:600">${name}</b><span style="color:${T.mute};font-size:14px">${hrs}</span></div>` +
        v.map((n, d) => cell(DX + d * DW, y, n, top)).join("") + tcell(y, sum(v), top);
    }).join("") +
    `<div style="position:absolute;left:28px;right:28px;top:${86 + 5 * RH}px;border-top:1.5px solid ${T.ink};opacity:.35"></div>` +
    `<div style="position:absolute;left:${LX}px;top:${86 + 5 * RH}px;height:${RH}px;display:flex;align-items:center;font-size:15px;font-weight:600">Total</div>` +
    BYDAY.map((n, d) => cell(DX + d * DW, 86 + 5 * RH, n, d === 0)).join("") + tcell(86 + 5 * RH, WRONG, true);
  const s2 = tbl + takeaway(evening);

  // 03: the last 4 weeks as a line with every value written: correct % (Andrei, Mihai) or workouts (Ana, Ioana).
  const s3 = (p) => {
    const w = W4 - 52, v = p.weeks.v, pctK = p.weeks.kind === "pct";
    const lo = pctK ? Math.min(...v) - 4 : 0, hi = pctK ? Math.max(...v) + 2 : 7;
    const xs = v.map((_, i) => (w / 8) * (1 + 2 * i)), ys = v.map((n) => 146 - ((n - lo) / (hi - lo)) * 22);
    const WK = ["acum 3 săpt.", "acum 2 săpt.", "săpt. trecută", "săpt. asta"];
    const pts = v.map((n, i) => `<circle cx="${xs[i]}" cy="${ys[i]}" r="${i === 3 ? 5 : 4}" fill="${i === 3 ? T.ink : "#fff"}" stroke="${T.ink}" stroke-width="2"/>`).join("");
    const labels = v.map((n, i) => `<div style="position:absolute;left:${xs[i] - 50}px;width:100px;top:${ys[i] - 23}px;text-align:center;font-size:13px;font-weight:${i === 3 ? 700 : 500}">${pctK ? `${n}%` : `${n} din 7`}</div>` +
      `<div style="position:absolute;left:${xs[i] - 50}px;width:100px;top:156px;text-align:center;font-size:13px;${i === 3 ? "font-weight:600" : `color:${T.mute}`}">${WK[i]}</div>`).join("");
    return `<div style="padding:20px 26px">${watchHead(p)}</div><div style="position:absolute;left:26px;width:${w}px;top:0;bottom:0">
      <svg width="${w}" height="184" style="position:absolute;left:0;top:0;overflow:visible"><polyline points="${xs.map((x, i) => `${x},${ys[i]}`).join(" ")}" fill="none" stroke="${T.ink}" stroke-width="2" stroke-linejoin="round"/>${pts}</svg>${labels}</div>`;
  };
  return frame(["Săptămâna fiecărui pacient", s1], ["Când greșesc", s2], ["Pacienți de urmărit", s3],
    "repetări pe zi; galben = multe greșeli", "", `ultimele 4 săptămâni${dot}date demonstrative`);
};

// ---------- 1886: 1884 after the impeccable critique (Alex picked 1884: "asa si fa analiza ... si layout-ul bun") ----------
// Fixes: one 5-column grid for notes, sections and cards (col = (1955 - 4 x 24) / 5); 03 lists exactly the 5 people the
// lead counts, each with every reason, in 01's order; 01's bar shows the wrong share on 0-20% with a 10% line (the
// correct-share bar was 83-95% full for everyone); day letters over the squares; missed days outlined at 3:1+;
// 02 is one chart (the day row moved into the sentence); the filter sits in 01's head row 12 above its card;
// vertical rhythm 26 / 12 / 34 / 12 and a 44 bottom edge; h2 section titles; names ellipsize.
const NEED = {
  mihai: { big: ["", "greșite"], why: ["Se leagănă din șolduri: <b>31 din 180</b>", "Ți-a scris azi: a trimis un video"] },
  andrei: { big: ["", "greșite"], why: ["Genunchiul spre interior: <b>21 din 142</b>", "Vine azi la ședința de la 18:00"] },
  ana: { big: ["4 din 7", "antrenamente"], why: ["Ți-a scris: o doare după podul fesier"] },
  ioana: { big: ["3 din 7", "antrenamente"], why: ["<b>Niciun antrenament de 3 zile</b>", "Ultimul: miercuri, 20 de repetări"] },
  elena: { big: ["08:12", "ți-a scris"], why: ["Te întreabă dacă se oprește când o trage umărul"] },
};
const wrongPct = (p) => Math.round((bad(p) / tot(p)) * 100);
{
  const f = [];
  if (Object.keys(NEED).join() !== ROWS.filter((p) => Object.values(P).indexOf(p) >= 0).map((p) => Object.keys(P).find((k) => P[k] === p)).filter((k) => NEED[k]).join()) f.push("03 order differs from 01");
  if (ALL.some((p) => wrongPct(p) !== 100 - pct(p))) f.push("wrong% + correct% != 100");
  if (done(P.ana) !== 4 || done(P.ioana) !== 3 || P.ioana.reps[3] !== 20) f.push("03 numbers");
  if (f.length) { console.error("1886 MISMATCH", f); process.exit(1); }
}
const m1886 = (bare = false) => {
  const G = 24, CW5 = (1955 - 4 * G) / 5, col = (i) => 44 + i * (CW5 + G);
  const W1 = 3 * CW5 + 2 * G, X2 = col(3), W2 = 2 * CW5 + G; // 01 spans cols 1-3, 02 cols 4-5
  const HEAD = 160, CARD = bare === 2 ? 44 : bare ? 166 : 214, H3 = bare === 2 ? 250 : bare ? 220 : 199, H1 = bare ? 885 - 44 - CARD - 24 - H3 : 358, H3HEAD = CARD + H1 + 34, CARD3 = bare ? CARD + H1 + 24 : H3HEAD + 36;
  const R0 = bare === 2 ? 72 : bare ? 64 : 50, RH = bare === 2 ? 58 : bare ? 48 : 40, LT = bare === 2 ? 30 : bare ? 26 : 18; // 01: first row, row height, column-label top
  const h2 = (x, y, n, t, sub) => `<div style="position:absolute;left:${x}px;top:${y}px;height:42px;display:flex;align-items:center;gap:12px;white-space:nowrap"><span style="font-size:15px;color:${T.mute}">${n}</span><h2 style="margin:0;font-size:20px;line-height:26px;font-weight:700">${t}</h2><span style="font-size:15px;color:${T.mute}">${sub}</span></div>`;
  const note2 = (i, k, v) => `<div style="position:absolute;left:${col(i)}px;top:52px;width:${CW5}px"><div style="font-size:15px;font-weight:600">${k}</div><div style="margin-top:6px;font-size:15px;line-height:21px;color:${T.mute}">${v}</div></div>`;
  const ink = (s) => `<b style="color:${T.ink}">${s}</b>`;

  // 01: rows in order of wrong share. Squares = workouts per day, bar = wrong reps on 0-20% with the 10% line.
  const DAY1 = ["D", "L", "Ma", "Mi", "J", "V", "Azi"], SQ = 262, STEP = 28, BX = 600, BW = 280, PX = BW / 20, line = BX + 10 * PX;
  const rows = [...ALL].sort((a, b) => wrongPct(b) - wrongPct(a)).map((p, r) => {
    const y = R0 + r * RH, over = wrongPct(p) > 10;
    const sq = p.reps.map((v, d) => `<span style="position:absolute;left:${SQ + d * STEP}px;top:${y + (RH - 20) / 2}px;width:20px;height:20px;border-radius:6px;${v ? `background:${T.ink}` : `box-shadow:inset 0 0 0 1.5px ${T.soft}`}"></span>`).join("");
    return `<div style="position:absolute;left:28px;right:28px;top:${y}px;height:${RH}px;${r ? `border-top:1px solid ${T.hair}` : ""}"></div>` +
      `<div style="position:absolute;left:28px;top:${y}px;width:214px;height:${RH}px;line-height:${RH}px;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><b style="font-weight:600">${p.n}</b><span style="color:${T.mute}">, ${p.z}</span></div>` + sq +
      `<div style="position:absolute;left:478px;top:${y}px;height:${RH}px;line-height:${RH}px;font-size:15px">${done(p)} din 7</div>` +
      `<div style="position:absolute;left:${BX}px;top:${y + (RH - 14) / 2}px;width:${BW}px;height:14px;border-radius:7px;background:${T.well}"></div>` +
      `<div style="position:absolute;left:${BX}px;top:${y + (RH - 14) / 2}px;width:${(bad(p) / tot(p)) * 100 * PX}px;height:14px;border-radius:7px;${over ? yFill : `background:${T.ink}`}"></div>` +
      `<div style="position:absolute;right:28px;top:${y}px;height:${RH}px;line-height:${RH}px;font-size:15px;white-space:nowrap"><b style="font-weight:${over ? 700 : 600}">${wrongPct(p)}% greșite</b><span style="color:${T.mute}">, ${bad(p)} din ${tot(p)}</span></div>`;
  }).join("");
  const s1 = lbl(28, LT, "Pacient") + DAY1.map((d, i) => lbl(SQ + i * STEP - 4, LT, d, `width:28px;text-align:center;${i === 6 ? `font-weight:600;color:${T.ink}` : ""}`)).join("") +
    lbl(478, LT, "Antrenamente") + lbl(BX, LT, "Repetări greșite") + lbl(line - 20, LT, "10%", `width:40px;text-align:center;font-weight:600;color:${T.ink}`) + lbl(BX + BW - 40, LT, "20%", "width:40px;text-align:right") +
    `<div style="position:absolute;left:${line - 0.75}px;top:${R0 - 6}px;height:${7 * RH + 6}px;border-left:1.5px dashed ${T.ink};opacity:.55;z-index:1"></div>` + rows;

  // 02: one chart, bars per two hours with their numbers; Sunday goes into the sentence.
  const sw = (W2 - 56) / 9, base = H1 - 108, max = Math.max(1, ...SLOTS);
  const bars = SLOTS.map((v, i) => {
    const h = Math.max(3, Math.round((v / max) * (bare === 2 ? 270 : bare ? 210 : 160))), x = 28 + i * sw, peak = v === max && v > 0;
    return `<div style="position:absolute;left:${x}px;width:${sw}px;top:${base - h - 24}px;text-align:center;font-size:15px;font-weight:${peak ? 700 : 500}">${v}</div>` +
      `<div style="position:absolute;left:${x + sw / 2 - 20}px;top:${base - h}px;width:40px;height:${h}px;border-radius:8px 8px 3px 3px;${peak ? yFill : `background:${T.ink}`}"></div>` +
      `<div style="position:absolute;left:${x}px;width:${sw}px;top:${base + 8}px;text-align:center;font-size:13px;color:${T.mute}">${String(6 + i * 2).padStart(2, "0")}-${String(8 + i * 2).padStart(2, "0")}</div>`;
  }).join("");
  const s2 = lbl(28, 20, "Repetări greșite în fiecare două ore, ultimele 7 zile", "font-size:15px") + bars +
    takeaway(`<b>Cele mai multe greșeli vin seara, între 20:00 și 22:00: ${SLOTS[7]} din ${WRONG}.</b> Ziua cu cele mai multe a fost duminica: ${BYDAY[0]}.`);

  // 03: the five people the lead counts, in 01's order, every reason on the card, one bar per day.
  const card3 = (k) => {
    const p = P[k], n = NEED[k], big = n.big[0] || `${wrongPct(p)}%`;
    const cw = (CW5 - 56) / 7, b3 = H3 - 40;
    const cols = p.reps.map((v, d) => {
      const h = v ? Math.round((v / 27) * (bare === 2 ? 56 : bare ? 40 : 30)) : 0, x = cw * d;
      const bar = v ? `<div style="position:absolute;left:${x + cw / 2 - 12}px;top:${b3 - h}px;width:24px;height:${h}px;border-radius:6px 6px 3px 3px;${badDay(p, d) ? yFill : `background:${T.ink}`}"></div>`
        : `<div style="position:absolute;left:${x + cw / 2 - 12}px;top:${b3 - 10}px;width:24px;height:10px;border-radius:4px;box-shadow:inset 0 0 0 1.5px ${T.soft}"></div>`;
      return bar + `<div style="position:absolute;left:${x}px;width:${cw}px;top:${b3 + 4}px;text-align:center;font-size:13px;${d === 6 ? "font-weight:600" : `color:${T.mute}`}">${DAY3[d]}</div>`;
    }).join("");
    const why = n.why.length > 1 ? n.why.map((w) => `<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${w}</div>`).join("") : `<div style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${n.why[0]}</div>`;
    return `<div style="padding:20px 28px 0">
      <div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.n}</div><div style="margin-top:2px;font-size:14px;color:${T.mute};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.dx}</div></div>
      <div style="text-align:right;flex:none"><div style="font-size:24px;line-height:26px;font-weight:700;white-space:nowrap">${big}</div><div style="font-size:13px;color:${T.mute}">${n.big[1]}</div></div></div>
      <div style="margin-top:8px;font-size:15px;line-height:20px">${why}</div></div><div style="position:absolute;left:28px;right:28px;top:0;bottom:0">${cols}</div>`;
  };

  return grid(700, 420) + (bare === 2 ? "" : title("Bună ziua,", "Irina.")) + (bare ? "" : "" +
    // The lead (who needs you) is the page's key sentence: two columns wide, at the subtitle size.
    `<div style="position:absolute;left:${col(1)}px;top:52px;width:${2 * CW5 + G}px"><div style="font-size:15px;font-weight:600">Azi</div><div style="margin-top:6px;font-size:17px;line-height:25px;color:${T.mute}">${ink("5 pacienți au nevoie de tine.")} Mihai și Andrei greșesc mișcarea, Elena, Mihai și Ana ți-au scris, Ioana nu s-a antrenat de 3 zile.</div></div>` +
    note2(3, "Ședința de azi", `${ink("18:00, Genunchi după operația de ligament.")} 6 din 8 locuri, Andrei e printre ei.`) +
    note2(4, "Ultimele 7 zile", `${ink(`${REPS - WRONG} din ${REPS}`)} repetări corecte, numărate de cameră de duminică până azi.`) +
    h2(44, HEAD, "01", "Cum a lucrat fiecare pacient", "ultimele 7 zile; galben = peste 10% greșite") +
    `<div style="position:absolute;left:${44 + W1}px;transform:translateX(-100%);top:${HEAD}px">${tabs([["Toți", 7], ["Genunchi", 3], ["Umăr", 2], ["Spate", 1], ["Gleznă", 1]])}</div>` +
    h2(X2, HEAD, "02", "Când greșesc pacienții", "") +
    h2(44, H3HEAD, "03", "Au nevoie de tine", `5 pacienți; o bară = o zi, galben = zi cu multe greșeli${dot}date demonstrative`)) +
    card(44, CARD, W1, H1, s1) + card(X2, CARD, W2, H1, s2) +
    Object.keys(NEED).map((k, i) => card(col(i), CARD3, CW5, H3, card3(k))).join("");
};

const MOCKS = { "1884-overview-bars": m1884, "1885-overview-calendar": m1885, "1886-overview-bars-critiqued": m1886,
  // 1887: 1886 with only the greeting and the cards (Alex: "remove all the text except buna ziua and keep only cards").
  "1887-overview-cards-only": () => m1886(true),
  // 1888: 1887 without the greeting too (Alex: "remove" on a crop of "Bună ziua, Irina."); cards from the top edge.
  "1888-overview-cards-no-title": () => m1886(2) };
const only = process.argv.slice(2);
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
for (const [id, build] of Object.entries(MOCKS)) {
  if (only.length && !only.some((w) => id.startsWith(w))) continue;
  await page.goto("about:blank");
  if (process.env.STANDALONE) {
    // Without the dev server: the same 1920 x 900 stage scaled to the window width, Instrument Sans from Google Fonts,
    // and the real top bar cut from the 1884 capture (taken from the live app on 2026-12-05).
    const bar = `file:///${OUT}/1884-overview-bars.jpg`;
    const doc = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=block"><style>*,::before,::after{box-sizing:border-box;margin:0;padding:0;border:0 solid}html{line-height:1.5;-webkit-text-size-adjust:100%}</style></head><body style="margin:0;background:#f9f7f8;font-family:'Instrument Sans',sans-serif;overflow:hidden"><div data-lobby style="position:relative;width:1920px;height:900px;transform:scale(${1528 / 1920});transform-origin:0 0;overflow:hidden;background:#f9f7f8"><div style="position:absolute;left:0;top:0;width:1920px;height:68px;overflow:hidden;z-index:2"><img src="${bar}" style="width:1920px;display:block"></div></div></body></html>`;
    const file = `${process.env.STANDALONE}/standalone-${id}.html`;
    writeFileSync(file, doc);
    await page.goto(`file:///${file}`, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
  } else {
    await page.goto("http://localhost:3217/terapeut#overview", { waitUntil: "load", timeout: 120000 });
    await page.waitForSelector("[data-ref=kineto-overview]", { timeout: 60000 });
  }
  await page.evaluate((html) => {
    const stage = document.querySelector("[data-lobby]");
    stage.querySelectorAll("[data-ref^=kineto-]").forEach((el) => (el.style.display = "none"));
    document.querySelectorAll("nextjs-portal").forEach((el) => el.remove());
    const layer = document.createElement("div");
    layer.setAttribute("data-mock", "");
    layer.style.cssText = "position:absolute;left:0;top:68px;width:2043px;height:885px;transform:scale(0.94);transform-origin:0 0;color:#15191c";
    layer.innerHTML = html;
    stage.appendChild(layer);
  }, build());
  await page.waitForTimeout(700);
  // Report text that spills past its card, and text boxes that overlap each other inside a card.
  const check = await page.evaluate(() => {
    const out = [], overlap = [];
    document.querySelectorAll("[data-mock] section").forEach((s) => {
      const r = s.getBoundingClientRect();
      const texts = [...s.querySelectorAll("*")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
      texts.forEach((e) => {
        const b = e.getBoundingClientRect();
        if (b.right > r.right + 1 || b.bottom > r.bottom + 1 || b.left < r.left - 1) out.push(e.textContent.trim().slice(0, 40));
      });
      for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
        if (texts[i].contains(texts[j]) || texts[j].contains(texts[i])) continue;
        const a = texts[i].getBoundingClientRect(), b = texts[j].getBoundingClientRect();
        const rng = (el) => { const x = document.createRange(); x.selectNodeContents(el); return x.getBoundingClientRect(); };
        const ra = rng(texts[i]), rb = rng(texts[j]);
        if (ra.width && rb.width && ra.left < rb.right - 1 && rb.left < ra.right - 1 && ra.top < rb.bottom - 1 && rb.top < ra.bottom - 1) overlap.push(`${texts[i].textContent.trim().slice(0, 20)} / ${texts[j].textContent.trim().slice(0, 20)}`);
      }
    });
    const st = document.querySelector("[data-mock]").getBoundingClientRect();
    return { out: [...new Set(out)].slice(0, 12), overlap: overlap.slice(0, 12), stageBottom: Math.round(st.bottom), vh: innerHeight };
  });
  console.log(id, JSON.stringify(check));
  await page.screenshot({ path: `${OUT}/${id}.jpg`, type: "jpeg", quality: 90 });
  if (CHECK) await page.screenshot({ path: `${CHECK}/${id}.jpg`, type: "jpeg", quality: 62 });
  // EXPORT_DIR=<dir>: also write the injected layer as a standalone HTML file (for `impeccable detect`).
  if (process.env.EXPORT_DIR) {
    mkdirSync(process.env.EXPORT_DIR, { recursive: true });
    writeFileSync(`${process.env.EXPORT_DIR}/${id}.html`, `<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>${id}</title></head><body style="margin:0;background:#f9f7f8;font-family:'Instrument Sans',sans-serif"><main data-mock style="position:relative;width:2043px;height:885px;color:#15191c">${build()}</main></body></html>`);
  }
  console.log("wrote", id);
}
await browser.close();
