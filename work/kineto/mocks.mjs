// Kineto account mocks 1501-1507, injected into the live /app page under the real top bar (the app is unchanged).
// Kineto mocks relabel the bar: Plan -> Pacienți, Marketplace -> Calendar, Help -> Chat, account -> Irina Pavel.
// Usage (PowerShell or Bash, dev server on 3217): node work/kineto/mocks.mjs [id ...]
// Layout = the Plan tab's skeleton: area 2043 x 885 at 0.94 under the 68 bar, 44 edges, title at top 20,
// left column x 44 w 300, centre x 392 w 1130, right column x 1570 w 429. All data is sample.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire(new URL("../meeting-check/package.json", import.meta.url));
const { chromium } = require("playwright");

const OUT = "docs/reviews/kineto-2026-12-05/mocks";
const CHECK = process.env.CHECK_DIR; // optional low-quality copies for reading
mkdirSync(OUT, { recursive: true });

const T = { page: "#f9f7f8", ink: "#15191c", dark: "#1d2226", mute: "#56595d", well: "#ebeaea", cell: "#f4f3f4", hair: "#eeedee", y: "#fcf23b", yWash: "#fcfbef", navOn: "#fcf9d2", own: "#fdf6c3", red: "#e5483b", green: "#34c759" };
const SH = {
  card: "0 1px 3px rgb(20 24 28 / 0.025), 0 4px 10px -3px rgb(20 24 28 / 0.05), 0 12px 24px -10px rgb(20 24 28 / 0.10)",
  control: "0 1px 2px rgb(20 24 28 / 0.08), 0 3px 8px -3px rgb(20 24 28 / 0.10)",
  cta: "inset 0 1px 0 rgb(255 255 255 / 0.55), 0 2px 4px rgb(140 125 0 / 0.18), 0 14px 28px -10px rgb(190 170 0 / 0.55)",
  sel: "0 0 0 2px #e6dc78, 0 1px 2px rgb(120 110 0 / 0.08), 0 16px 34px -16px rgb(170 150 0 / 0.32)",
  float: "0 2px 6px rgb(20 24 28 / 0.08), 0 24px 48px -16px rgb(20 24 28 / 0.28)",
};
const svg = (d, s = 20, w = 1.75) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ico = {
  video: svg(`<path d="m16 13 5.2 3.1a.5.5 0 0 0 .8-.4V8.3a.5.5 0 0 0-.8-.4L16 11"/><rect x="2" y="6" width="14" height="12" rx="2"/>`),
  mail: svg(`<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>`),
  plus: svg(`<path d="M5 12h14"/><path d="M12 5v14"/>`, 20, 2),
  check: svg(`<path d="M20 6 9 17l-5-5"/>`, 16, 2.2),
  back: svg(`<path d="m15 18-6-6 6-6"/>`, 18, 1.8),
  left: svg(`<path d="m15 18-6-6 6-6"/>`, 18, 1.8),
  right: svg(`<path d="m9 18 6-6-6-6"/>`, 18, 1.8),
  mic: svg(`<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>`, 18, 1.7),
  cam: svg(`<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>`, 18, 1.7),
  phone: svg(`<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>`, 20, 1.8),
  send: svg(`<path d="M14.5 21.7a.5.5 0 0 0 .9 0l6.5-19a.5.5 0 0 0-.6-.6l-19 6.5a.5.5 0 0 0 0 .9l7.9 3.2a2 2 0 0 1 1.1 1.1z"/><path d="m21.9 2.1-10.9 10.9"/>`, 22, 1.9),
  search: svg(`<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>`, 18, 1.8),
  link: svg(`<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>`, 18, 1.8),
  copy: svg(`<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>`, 18, 1.8),
  play: `<svg width="14" height="14" viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>`,
  dumbbell: svg(`<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>`, 18, 1.8),
};
// Icons swapped into the real top bar (lucide users / calendar-days / message-circle at size-5, stroke 1.75).
const barIcon = {
  users: `<svg class="size-5" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  calendar: `<svg class="size-5" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>`,
  chat: `<svg class="size-5" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
};

const card = (x, y, w, h, inner, extra = "") => `<section style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#fff;border-radius:28px;box-shadow:${SH.card};${extra}">${inner}</section>`;
const title = (h, sub) => `<div style="position:absolute;left:44px;top:20px"><h1 style="margin:0;font-size:52px;line-height:58px;font-weight:700;letter-spacing:-0.005em;white-space:nowrap;color:${T.ink}">${h}</h1><p style="margin:10px 0 0;font-size:18px;white-space:nowrap;color:${T.mute}">${sub}</p></div>`;
const dot = `<span style="display:inline-block;width:4px;height:4px;border-radius:50%;background:${T.mute};margin:0 10px;vertical-align:middle"></span>`;
const yBtn = (label, w = 0, icon = ico.video, h = 60) => `<span style="display:inline-flex;align-items:center;justify-content:center;gap:10px;height:${h}px;${w ? `width:${w}px;` : "padding:0 30px;"}border-radius:${h / 2}px;background:${T.y};box-shadow:${SH.cta};font-size:18px;font-weight:600;color:${T.ink}">${icon}${label}</span>`;
const ghost = (label, icon = "", h = 52, fs = 16) => `<span style="display:inline-flex;align-items:center;justify-content:center;gap:8px;height:${h}px;padding:0 ${label ? 22 : 0}px;${label ? "" : `width:${h}px;`}border-radius:${h / 2}px;background:#fff;box-shadow:${SH.control};font-size:${fs}px;font-weight:500;color:${T.ink};white-space:nowrap">${icon}${label}</span>`;
const avatar = (n, s = 44, bg = T.well, fg = T.ink) => `<span style="display:inline-grid;place-items:center;width:${s}px;height:${s}px;border-radius:50%;background:${bg};font-size:${Math.round(s * 0.36)}px;font-weight:600;color:${fg};flex:none">${n}</span>`;
const stack = (list, s = 40, max = 4, total = list.length) => {
  const shown = list.slice(0, max), more = total - shown.length;
  return `<span style="display:flex">${shown.map((n, i) => `<span style="margin-left:${i ? -6 : 0}px;border-radius:50%;box-shadow:0 0 0 3px #fff">${avatar(n, s)}</span>`).join("")}${more > 0 ? `<span style="margin-left:-6px;border-radius:50%;box-shadow:0 0 0 3px #fff">${avatar(`+${more}`, s, "#fff", T.mute).replace("background:#fff", `background:#fff;box-shadow:inset 0 0 0 1.5px ${T.well}`)}</span>` : ""}</span>`;
};
const label = (t) => `<div style="font-size:14px;font-weight:600;letter-spacing:.02em;color:${T.mute}">${t}</div>`;
const hr = (m = 22) => `<div style="margin:${m}px 0;height:1px;background:${T.hair}"></div>`;
const seats = (taken, size = 14, gap = 6) => `<div style="display:flex;gap:${gap}px">${Array.from({ length: 8 }, (_, i) => `<span style="width:${size}px;height:${size}px;border-radius:50%;${i < taken ? `background:${T.ink}` : `box-shadow:inset 0 0 0 1.5px #c9c8c9`}"></span>`).join("")}</div>`;
const grid = (cx, cy) => `<div aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px);background-size:96px 96px,96px 96px,24px 24px,24px 24px;-webkit-mask-image:radial-gradient(ellipse 1100px 640px at ${cx}px ${cy}px,#000 0%,rgb(0 0 0 / .55) 45%,transparent 100%)"></div>`;
const BODY = (x, y, h, f = "grayscale(1) brightness(1.3) contrast(.92)") => `<img src="/renders/body-turn/body-01.webp" style="position:absolute;left:${x}px;top:${y}px;height:${h}px;width:${Math.round((h * 537) / 1269)}px;filter:${f}">`;
const skel = (bx, by, bh, col = T.y) => {
  const bw = (bh * 537) / 1269, cx = bx + bw / 2;
  const F = [[0, .114], [-.16, .245], [.16, .245], [-.235, .386], [.235, .386], [-.27, .52], [.27, .52], [-.09, .5], [.09, .5], [-.08, .71], [.08, .71], [-.07, .87], [.07, .87]];
  const E = [[0, 1], [0, 2], [1, 2], [1, 3], [3, 5], [2, 4], [4, 6], [1, 7], [2, 8], [7, 8], [7, 9], [9, 11], [8, 10], [10, 12]];
  const q = ([fx, fy]) => [cx + fx * bw, by + fy * bh];
  const r = Math.max(2.5, bh / 90);
  return `<svg style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" width="10" height="10">${E.map(([a, b]) => { const [x1, y1] = q(F[a]), [x2, y2] = q(F[b]); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${r * 0.55}" stroke-linecap="round"/>`; }).join("")}${F.map((p) => { const [x, y] = q(p); return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="#15191c" stroke-width="1.2"/>`; }).join("")}</svg>`;
};

// ---------- Sample data (all demonstrative) ----------
const P = [
  { i: "AP", n: "Andrei Popa", age: 34, dx: "Ligament încrucișat anterior, operat", z: "Genunchi" },
  { i: "MC", n: "Maria Cojocaru", age: 41, dx: "Menisc, după artroscopie", z: "Genunchi" },
  { i: "RS", n: "Radu Stan", age: 27, dx: "Ligament încrucișat anterior, operat", z: "Genunchi" },
  { i: "ER", n: "Elena Radu", age: 58, dx: "Proteză de genunchi", z: "Genunchi" },
  { i: "MS", n: "Mihai Stan", age: 45, dx: "Tendinită rotuliană", z: "Genunchi" },
  { i: "AM", n: "Ana Matei", age: 36, dx: "Durere sub rotulă", z: "Genunchi" },
];
const S = [
  { d: 30, wd: "lu", time: "18:00", title: "Gleznă: echilibru", zone: "Gleznă", taken: 7, st: "past" },
  { d: 2, wd: "mi", time: "18:00", title: "Genunchi după operația de ligament", zone: "Genunchi", taken: 8, st: "past" },
  { d: 3, wd: "jo", time: "19:00", title: "Umăr: mobilitate", zone: "Umăr", taken: 6, st: "past" },
  { d: 5, wd: "sâ", time: "10:00", title: "Spate: zona lombară", zone: "Spate", taken: 4, st: "past" },
  { d: 5, wd: "sâ", time: "18:00", title: "Genunchi după operația de ligament", zone: "Genunchi", taken: 6, st: "next" },
  { d: 8, wd: "ma", time: "19:00", title: "Umăr: mobilitate", zone: "Umăr", taken: 5, st: "open" },
  { d: 10, wd: "jo", time: "18:00", title: "Gleznă: echilibru", zone: "Gleznă", taken: 3, st: "open" },
  { d: 12, wd: "sâ", time: "10:00", title: "Genunchi după operația de ligament", zone: "Genunchi", taken: 3, st: "open" },
  { d: 15, wd: "ma", time: "19:00", title: "Umăr: mobilitate", zone: "Umăr", taken: 2, st: "open" },
  { d: 16, wd: "mi", time: "18:00", title: "Gleznă: echilibru", zone: "Gleznă", taken: 2, st: "open" },
  { d: 19, wd: "sâ", time: "18:00", title: "Genunchi după operația de ligament", zone: "Genunchi", taken: 1, st: "open" },
  { d: 22, wd: "ma", time: "19:00", title: "Umăr: mobilitate", zone: "Umăr", taken: 0, st: "open" },
];
const NEXT = S.find((s) => s.st === "next");
const newBtn = (right) => `<div style="position:absolute;right:${right}px;top:104px">${ghost("Ședință nouă", ico.plus)}</div>`;

// The upcoming session with its "send link" action (right column, both calendars).
const nextCard = (h, withList) => card(1570, 76, 429, h, `
  <div style="padding:30px 32px">
    ${label("URMĂTOAREA · AZI LA 18:00")}
    <div style="margin-top:12px;font-size:30px;line-height:36px;font-weight:700">Genunchi după operația de ligament</div>
    <div style="margin-top:10px;font-size:16px;color:${T.mute}">6 din 8 locuri${dot}o oră${dot}grupa de genunchi</div>
    ${withList
      ? `${hr(24)}${P.map((p) => `<div style="display:flex;align-items:center;gap:14px;height:56px">${avatar(p.i, 40)}<div style="min-width:0;font-size:16px;font-weight:500">${p.n}<div style="font-size:14px;font-weight:400;color:${T.mute};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.dx}</div></div></div>`).join("")}`
      : `<div style="margin-top:22px;display:flex;align-items:center;gap:14px">${stack(P.map((p) => p.i))}<span style="font-size:15px;color:${T.mute}">Andrei, Maria<br>și încă 4</span></div>`}
    <div style="position:absolute;left:32px;right:32px;bottom:30px">
      ${yBtn("Trimite linkul participanților", 365, ico.mail)}
      <div style="margin-top:12px;font-size:14px;line-height:20px;color:${T.mute};text-align:center">Ajunge pe emailul celor 6 pacienți. Același link la fiecare ședință.</div>
    </div>
  </div>`, `box-shadow:${SH.sel}`);

// ---------- 1501: Calendar, week by hour (the Plan tab's twin) ----------
const m1501 = () => {
  const X = 392, Y = 184, W = 1130, H = 626, LC = 150, cw = (W - LC - 20) / 7, top = 128, rh = (H - top - 22) / 3;
  const days = [["Lu", 30], ["Ma", 1], ["Mi", 2], ["Jo", 3], ["Vi", 4], ["Sâ", 5], ["Du", 6]];
  const rows = [["10:00", "dimineața"], ["18:00", "seara"], ["19:00", "seara"]];
  let inner = `<div style="position:absolute;left:${LC + 5 * cw + 4}px;top:18px;width:${cw - 8}px;height:${H - 36}px;border-radius:20px;background:${T.navOn}"></div>`;
  days.forEach(([n, d], c) => {
    const x = LC + c * cw, today = d === 5;
    inner += `<div style="position:absolute;left:${x}px;top:36px;width:${cw}px;text-align:center;font-size:17px;color:${today ? T.ink : T.mute};font-weight:${today ? 600 : 400}">${n}</div>
      <div style="position:absolute;left:${x + cw / 2 - 20}px;top:66px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:20px;font-weight:600;${today ? `background:${T.ink};color:#fff` : ""}">${d}</div>`;
  });
  rows.forEach(([t, s], r) => {
    const y = top + r * rh;
    inner += `<div style="position:absolute;left:24px;top:${y + 34}px"><div style="font-size:24px;font-weight:700">${t}</div><div style="margin-top:2px;font-size:15px;color:${T.mute}">${s}</div></div>`;
    days.forEach(([, d], c) => {
      const ses = S.find((q) => q.d === d && q.time === t && !(d === 30 && false));
      const x = LC + c * cw + 6, cy = y + 6, w = cw - 12, h = rh - 12;
      const isNext = ses?.st === "next";
      const bg = isNext ? `background:${T.dark};color:#fff;box-shadow:0 8px 18px -8px rgb(20 24 28 / .5)` : `background:${T.cell}`;
      inner += `<div style="position:absolute;left:${x}px;top:${cy}px;width:${w}px;height:${h}px;border-radius:18px;${bg}">${ses ? `
        <div style="position:absolute;left:14px;top:14px;right:10px;font-size:17px;font-weight:600">${ses.zone}</div>
        <div style="position:absolute;left:14px;top:40px;font-size:15px;color:${isNext ? "rgb(255 255 255 / .75)" : T.mute}">${ses.taken} din 8 locuri</div>
        ${ses.st === "past" ? `<span style="position:absolute;left:14px;bottom:14px;color:${T.ink}">${ico.check}</span>` : ""}
        ${isNext ? `<span style="position:absolute;left:12px;bottom:12px;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:${T.y};color:${T.ink}">${ico.play}</span>` : ""}` : ""}</div>`;
    });
  });
  const cal = card(X, Y, W, H, inner);
  const month = card(44, 184, 300, 300, `<div style="padding:26px 28px">
    <div style="font-size:20px;font-weight:600">Decembrie</div>
    <div style="margin-top:16px;font-size:64px;line-height:64px;font-weight:700">12<span style="font-size:20px;font-weight:500;color:${T.mute}"> ședințe</span></div>
    <div style="margin-top:14px;font-size:16px;line-height:22px">47 de locuri rezervate din 96</div>
    <div style="margin-top:16px;height:10px;border-radius:5px;background:${T.well};overflow:hidden"><div style="width:49%;height:100%;background:${T.ink};border-radius:5px"></div></div>
    <div style="margin-top:14px;font-size:14px;color:${T.mute}">aproape jumătate din locuri</div></div>`);
  const groups = card(44, 508, 300, 302, `<div style="padding:26px 28px">
    <div style="font-size:20px;font-weight:600">Grupele tale</div>
    ${[["Genunchi", "4 ședințe", "18 pacienți"], ["Umăr", "4 ședințe", "13 pacienți"], ["Gleznă", "3 ședințe", "12 pacienți"], ["Spate", "1 ședință", "4 pacienți"]].map(([g, a, b], i) => `<div style="margin-top:${i ? 0 : 14}px;padding:11px 0;${i ? `border-top:1px solid ${T.hair}` : ""};display:flex;justify-content:space-between;font-size:16px"><span style="font-weight:500">${g}</span><span style="color:${T.mute}">${a}</span></div>`).join("")}</div>`);
  const later = card(1570, 520, 429, 290, `<div style="padding:26px 30px">
    <div style="font-size:20px;font-weight:600">Săptămâna viitoare</div>
    ${S.filter((s) => [8, 10, 12].includes(s.d)).map((s, i) => `<div style="margin-top:${i ? 12 : 18}px;display:flex;gap:14px;align-items:center">
      <div style="width:54px;height:54px;border-radius:16px;background:${T.well};display:grid;place-items:center;text-align:center;flex:none"><div><div style="font-size:20px;line-height:20px;font-weight:700">${s.d}</div><div style="font-size:12px;color:${T.mute}">${s.wd}</div></div></div>
      <div style="min-width:0;font-size:16px;font-weight:500">${s.time}${dot}${s.zone}<div style="font-size:14px;font-weight:400;color:${T.mute}">${s.taken} din 8 locuri, link netrimis</div></div></div>`).join("")}</div>`);
  return grid(957, 440) + title("Calendar", `Săptămâna 30 noiembrie – 6 decembrie${dot}5 ședințe${dot}date demonstrative`) + newBtn(2043 - 1522) + month + groups + cal + nextCard(420, false) + later;
};

// ---------- 1502: Calendar, the month ----------
const m1502 = () => {
  const X = 44, Y = 184, W = 1478, H = 626, cw = (W - 48) / 7, top = 118, rh = (H - top - 20) / 5;
  let inner = `<div style="position:absolute;left:28px;top:26px;font-size:22px;font-weight:600">Decembrie 2026</div>
    <div style="position:absolute;right:24px;top:16px;display:flex;gap:10px">${ghost("", ico.left, 44)}${ghost("Azi", "", 44, 15)}${ghost("", ico.right, 44)}</div>`;
  ["lu", "ma", "mi", "jo", "vi", "sâ", "du"].forEach((d, c) => { inner += `<div style="position:absolute;left:${24 + c * cw + 14}px;top:86px;font-size:15px;color:${T.mute}">${d}</div>`; });
  for (let k = 0; k < 35; k++) {
    const day = k === 0 ? 30 : k <= 31 ? k : k - 31, inMonth = k >= 1 && k <= 31, c = k % 7, r = Math.floor(k / 7);
    const x = 24 + c * cw + 4, y = top + r * rh + 4, w = cw - 8, h = rh - 8, today = inMonth && day === 5;
    // S holds 30 November (k 0) plus December; 30 December has no session.
    const list = k === 0 ? S.filter((s) => s.d === 30) : inMonth && day !== 30 ? S.filter((s) => s.d === day) : [];
    inner += `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:16px;background:${today ? T.navOn : T.cell}">
      <div style="position:absolute;left:12px;top:8px;font-size:16px;font-weight:${today ? 700 : 500};color:${inMonth ? (day < 5 ? "#8b8a8e" : T.ink) : "#a7a6a9"}">${day}</div>
      ${list.map((s, j) => { const nx = s.st === "next"; return `<div style="position:absolute;left:8px;right:8px;top:${34 + j * 30}px;height:26px;border-radius:13px;display:flex;align-items:center;gap:6px;padding:0 10px;font-size:13px;white-space:nowrap;overflow:hidden;${nx ? `background:${T.dark};color:#fff` : `background:#fff;box-shadow:${SH.control}`};${s.st === "past" ? "opacity:.7" : ""}"><b style="font-weight:600">${s.time}</b>${s.zone}<span style="margin-left:auto;${nx ? "" : `color:${T.mute}`}">${s.taken} din 8</span></div>`; }).join("")}
    </div>`;
  }
  return grid(780, 440) + title("Calendar", `Decembrie 2026${dot}12 ședințe, 47 de locuri rezervate${dot}date demonstrative`) + newBtn(2043 - 1522) + card(X, Y, W, H, inner) + nextCard(734, true);
};

// ---------- 1503: Meet, the month's sessions as one list (the patient Meet tab's twin) ----------
const m1503 = () => {
  const rows = S.filter((s) => s.d >= 3 && s.d <= 12 && !(s.d === 30)).slice(0, 6);
  const row = (s, i) => {
    const nx = s.st === "next", past = s.st === "past";
    const who = P.slice(0, Math.min(s.taken, 6)).map((p) => p.i);
    const act = past
      ? `<span style="display:flex;gap:6px;align-items:center;font-size:16px;color:${T.mute}">${ico.check} Ținută, ${s.taken} au venit</span>`
      : nx
        ? `<span style="display:flex;gap:12px;align-items:center"><span style="font-size:14px;color:${T.mute};text-align:right;line-height:18px">Link trimis<br>azi la 17:32</span>${yBtn("Pornește ședința", 0, ico.video, 52)}</span>`
        : ghost("Trimite linkul", ico.mail, 46, 15);
    return `<div style="position:absolute;left:24px;right:24px;top:${92 + i * 114}px;height:102px;border-radius:22px;${nx ? `background:${T.yWash};box-shadow:${SH.sel}` : ""};display:flex;align-items:center;gap:26px;padding:0 26px;${past ? "opacity:.78" : ""}">
      <div style="width:70px;height:70px;border-radius:20px;background:${nx ? T.y : T.well};display:grid;place-items:center;text-align:center;flex:none"><div><div style="font-size:28px;line-height:28px;font-weight:700">${s.d}</div><div style="font-size:13px;color:${T.mute};margin-top:2px">${s.wd}</div></div></div>
      <div style="width:620px;min-width:0"><div style="font-size:21px;font-weight:600">${s.title}</div><div style="margin-top:6px;font-size:16px;color:${T.mute}">${s.time}${dot}${s.zone}${dot}o oră</div></div>
      <div style="flex:1;display:flex;align-items:center;gap:16px">${who.length ? stack(who, 36, 4, s.taken) : ""}<span style="font-size:16px">${s.taken} din 8<span style="color:${T.mute}"> rezervate</span></span></div>
      <div style="width:400px;display:flex;justify-content:flex-end">${act}</div>
    </div>`;
  };
  return grid(1000, 420) + card(44, 45, 1955, 790, `
    <div style="position:absolute;left:32px;top:30px;display:flex;align-items:baseline;gap:14px"><span style="font-size:22px;font-weight:600">Decembrie</span><span style="font-size:15px;color:${T.mute}">date demonstrative</span></div>
    <div style="position:absolute;right:28px;top:20px;display:flex;align-items:center;gap:14px"><span style="font-size:15px;color:${T.mute}">Același link pentru toate ședințele</span><span style="display:flex;align-items:center;gap:10px;height:46px;padding:0 8px 0 18px;border-radius:23px;background:${T.well};font-size:15px">${ico.link}lobby/meeting/rehab-test-01${ghost("", ico.copy, 34)}</span></div>
    ${rows.map(row).join("")}`);
};

// ---------- 1504: Meet, after "Pornește ședința": who got the invite and who is in ----------
const m1504 = () => {
  const st = [["in", "A intrat"], ["in", "A intrat"], ["cam", "Își verifică camera"], ["in", "A intrat"], ["inv", "Invitat la 17:58"], ["inv", "Invitat la 17:58"]];
  const W = 377, H = 355;
  const tiles = P.map((p, k) => {
    const x = 44 + (k % 3) * (W + 24), y = 76 + Math.floor(k / 3) * (H + 24), [s, txt] = st[k];
    const inCall = s === "in" || s === "cam";
    const stage = inCall
      ? `<div style="position:absolute;inset:10px 10px 74px 10px;border-radius:20px;background:radial-gradient(ellipse 220px 200px at 50% 45%, #343a3f 0%, #22272b 60%, #171b1e 100%);overflow:hidden">${BODY(W / 2 - 10 - 53, 14, 250, "grayscale(1) brightness(1.05) contrast(1.05)")}${skel(W / 2 - 10 - 53, 14, 250)}</div>`
      : `<div style="position:absolute;inset:10px 10px 74px 10px;border-radius:20px;background:${T.cell};display:grid;place-items:center">${avatar(p.i, 84, "#fff")}</div>`;
    const mark = s === "in" ? `<span style="display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:${T.ink};color:#fff">${svg(`<path d="M20 6 9 17l-5-5"/>`, 13, 2.6)}</span>` : s === "cam" ? `<span style="width:10px;height:10px;border-radius:50%;background:${T.y};box-shadow:0 0 0 1.5px ${T.ink}"></span>` : `<span style="width:10px;height:10px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #9a999c"></span>`;
    return card(x, y, W, H, `${stage}<div style="position:absolute;left:22px;right:22px;bottom:16px;display:flex;align-items:center;gap:10px"><div style="flex:1;min-width:0;font-size:17px;font-weight:600">${p.n}<div style="font-size:14px;font-weight:400;color:${T.mute};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.dx}</div></div><span style="display:flex;align-items:center;gap:8px;font-size:14px;color:${s === "inv" ? T.mute : T.ink};white-space:nowrap">${mark}${txt}</span></div>`);
  }).join("");
  const side = card(1272, 76, 727, 734, `<div style="padding:40px 44px">
    ${label("AZI · 18:00 · PORNITĂ LA 17:58")}
    <div style="margin-top:14px;font-size:40px;line-height:46px;font-weight:700">Genunchi după operația de ligament</div>
    <div style="margin-top:22px;font-size:20px;line-height:28px"><b>3 din 6</b> au intrat. Invitația a apărut pe ecranul fiecăruia, în Meet.</div>
    <div style="margin-top:18px;display:flex;gap:8px">${[1, 1, 1, 2, 0, 0].map((k) => `<span style="flex:1;height:10px;border-radius:5px;background:${k === 1 ? T.ink : k === 2 ? T.y : T.well}"></span>`).join("")}</div>
    <div style="margin-top:10px;display:flex;justify-content:space-between;font-size:14px;color:${T.mute}"><span>3 au intrat, 1 își verifică camera</span><span>2 încă nu</span></div>
    ${hr(30)}
    <div style="font-size:20px;font-weight:600">Exercițiul de azi</div>
    <div style="margin-top:14px;display:flex;gap:16px;align-items:center"><span style="display:grid;place-items:center;width:52px;height:52px;border-radius:16px;background:${T.navOn};flex:none">${ico.dumbbell}</span><div style="font-size:17px"><b>Genuflexiune pe un picior</b><div style="margin-top:2px;font-size:15px;color:${T.mute}">Le vezi scheletul pe cameră și primești semnal la fiecare greșeală</div></div></div>
    <div style="margin-top:28px">${label("CE VĂD MIHAI ȘI ANA ÎN MEET")}</div>
    <div style="margin-top:12px;display:flex;align-items:center;gap:16px;padding:16px 18px;border-radius:20px;background:${T.page};box-shadow:inset 0 0 0 1px ${T.hair}">
      <span style="display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:${T.ink};color:#fff;font-size:16px;font-weight:600;box-shadow:0 0 0 3px ${T.y};flex:none">IP</span>
      <div style="flex:1;font-size:16px"><b>Irina a pornit ședința</b><div style="font-size:14px;color:${T.mute}">Genunchi după operația de ligament${dot}18:00</div></div>
      <span style="display:inline-flex;align-items:center;height:40px;padding:0 18px;border-radius:20px;background:${T.y};font-size:15px;font-weight:600">Intră acum</span></div>
    <div style="position:absolute;left:44px;right:44px;bottom:40px;display:flex;gap:14px;align-items:center">${yBtn("Intră în ședință", 420)}${ghost("Invită din nou", ico.mail, 60)}</div>
  </div>`, `box-shadow:${SH.sel}`);
  return grid(634, 440) + tiles + side;
};

// ---------- 1505: Chat, the other side of the patient's Help tab ----------
const m1505 = () => {
  const threads = [
    ["AP", "Andrei Popa", "Am făcut așa, nu mai simt înțepătura. Mulțumesc!", "08:40", 0, 1],
    ["ER", "Elena Radu", "Pot să urc scările fără bastonul de azi?", "08:12", 1],
    ["MS", "Mihai Stan", "Video, 0:42", "ieri", 1],
    ["MC", "Maria Cojocaru", "Mă doare puțin după podul fesier, e normal?", "ieri", 1],
    ["RS", "Radu Stan", "Mulțumesc, ne vedem sâmbătă!", "joi", 0],
    ["AM", "Ana Matei", "Am mutat ora live pe 12.", "miercuri", 0],
  ];
  const inbox = card(44, 76, 420, 734, `
    <div style="position:absolute;left:28px;top:26px;display:flex;align-items:baseline;gap:12px"><span style="font-size:28px;font-weight:700">Mesaje</span><span style="font-size:15px;color:${T.mute}">3 necitite</span></div>
    <div style="position:absolute;left:20px;right:20px;top:84px;height:48px;border-radius:24px;background:${T.cell};display:flex;align-items:center;gap:10px;padding:0 18px;font-size:16px;color:${T.mute}">${ico.search}Caută un pacient</div>
    ${threads.map(([i, n, msg, t, unread, sel], k) => `<div style="position:absolute;left:12px;right:12px;top:${146 + k * 82}px;height:76px;border-radius:20px;${sel ? `background:${T.yWash};box-shadow:${SH.sel}` : ""};display:flex;align-items:center;gap:14px;padding:0 16px">
      ${avatar(i, 46, sel ? T.y : T.well)}
      <div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;font-size:17px;font-weight:${unread ? 700 : 600}"><span>${n}</span><span style="font-size:13px;font-weight:400;color:${T.mute}">${t}</span></div>
      <div style="margin-top:3px;display:flex;align-items:center;gap:8px;font-size:15px;color:${unread ? T.ink : T.mute}"><span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${msg}</span>${unread ? `<span style="width:10px;height:10px;border-radius:50%;background:${T.y};box-shadow:0 0 0 1.5px ${T.ink};flex:none"></span>` : ""}</div></div></div>`).join("")}
    <div style="position:absolute;left:28px;bottom:20px;font-size:14px;color:${T.mute}">Conversații cu date demonstrative</div>`);
  const chip = (t, y) => `<div style="position:absolute;left:0;right:0;top:${y}px;text-align:center"><span style="display:inline-block;padding:6px 16px;border-radius:16px;background:${T.cell};font-size:15px;color:${T.mute}">${t}</span></div>`;
  const thread = card(488, 76, 1000, 734, `
    <div style="position:absolute;left:28px;right:24px;top:20px;height:64px;display:flex;align-items:center;gap:14px">${avatar("AP", 52, T.navOn)}<div style="flex:1"><div style="font-size:20px;font-weight:600">Andrei Popa</div><div style="font-size:15px;color:${T.mute}">Genunchi, săptămâna 6 din 12${dot}în ședința de azi, 18:00</div></div>${ghost("", ico.phone, 50)}${ghost("", ico.video, 50)}</div>
    <div style="position:absolute;left:24px;right:24px;top:96px;height:1px;background:${T.hair}"></div>
    ${chip("Ieri", 108)}
    <div style="position:absolute;left:28px;top:150px;display:flex;gap:12px;align-items:flex-start">${avatar("AP", 40)}<div style="width:480px;padding:12px;border-radius:22px;background:#fff;box-shadow:inset 0 0 0 1px ${T.hair}, 0 4px 14px -6px rgb(20 24 28 / .14)">
      <div style="position:relative;height:132px;border-radius:14px;background:#22272b;overflow:hidden">${BODY(186, 6, 150, "grayscale(.2) brightness(.95)")}<span style="position:absolute;left:12px;bottom:12px;display:flex;align-items:center;gap:8px;height:30px;padding:0 12px;border-radius:15px;background:rgb(20 24 28 / .55);color:#fff;font-size:15px">${ico.play}0:58</span></div>
      <div style="margin-top:10px;font-size:17px;line-height:24px">La a treia repetare de genuflexiune simt o înțepătură sub rotulă. E normal?</div></div><span style="align-self:flex-end;font-size:14px;color:${T.mute}">09:05</span></div>
    <div style="position:absolute;right:28px;top:386px;width:560px;padding:16px 20px;border-radius:22px;background:${T.own};font-size:17px;line-height:25px">Am văzut videoclipul. Genunchiul îți fuge spre interior când cobori, de acolo vine înțepătura. Fă întâi podul fesier cu bandă, apoi genuflexiunea mai încet, în fața oglinzii.</div>
    <div style="position:absolute;right:30px;top:500px;font-size:14px;color:${T.mute}">18:20${dot}văzut de Andrei</div>
    ${chip("Azi", 532)}
    <div style="position:absolute;left:28px;top:582px;display:flex;gap:12px;align-items:center">${avatar("AP", 40)}<div style="padding:12px 18px;border-radius:20px;background:#fff;box-shadow:inset 0 0 0 1px ${T.hair};font-size:17px">Am făcut așa, nu mai simt înțepătura. Mulțumesc!</div><span style="font-size:14px;color:${T.mute}">08:40</span></div>
    <div style="position:absolute;left:24px;right:96px;bottom:20px;height:54px;border-radius:27px;background:#fff;box-shadow:inset 0 0 0 1px #d6d8db;display:flex;align-items:center;padding:0 4px 0 22px;font-size:18px;color:${T.mute}"><span style="flex:1">Scrie-i lui Andrei...</span>${ghost("Exercițiu", ico.dumbbell, 46, 16)}</div>
    <span style="position:absolute;right:24px;bottom:16px;display:grid;place-items:center;width:62px;height:62px;border-radius:50%;background:${T.y};box-shadow:${SH.cta};color:${T.ink}">${ico.send}</span>`);
  const fact = (k, v) => `<div style="padding:14px 0;border-top:1px solid ${T.hair}"><div style="font-size:14px;color:${T.mute}">${k}</div><div style="margin-top:4px;font-size:17px;line-height:24px">${v}</div></div>`;
  const side = card(1512, 76, 487, 734, `<div style="padding:30px 32px">
    <div style="display:flex;gap:16px;align-items:center">${avatar("AP", 64, T.navOn)}<div><div style="font-size:26px;font-weight:700">Andrei Popa</div><div style="font-size:16px;color:${T.mute}">34 de ani${dot}pacient din 12 octombrie</div></div></div>
    <div style="margin-top:22px">
      ${fact("Diagnostic, cum l-a scris medicul", "Ruptură de ligament încrucișat anterior, genunchiul drept, operat pe 23.10.2026")}
      ${fact("Abonament", "Pro, săptămâna 6 din 12")}
      ${fact("Următoarea ședință", "Azi, 18:00, genunchi după operația de ligament")}
      ${fact("Ultimul set cu camera", "Genuflexiune pe un picior: 8 repetări, 4 cu genunchiul spre interior")}
      ${fact("Ședințe live", "A venit la 5 din cele 6 rezervate")}
    </div>
    <div style="position:absolute;left:32px;right:32px;bottom:30px;display:flex;align-items:center;justify-content:space-between">${ghost("Deschide fișa pacientului")}<span style="font-size:14px;color:${T.mute}">set demonstrativ</span></div>
  </div>`);
  return inbox + thread + side;
};

// ---------- 1506 / 1507: the patient's Meet tab, before linking and when the session starts ----------
const m1506 = () => `<div style="position:absolute;inset:0;background:rgb(249 247 248 / .55);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px)"></div>
  ${card(591, 150, 860, 520, `<div style="padding:44px 52px;text-align:center">
    <div style="display:flex;justify-content:center">${avatar(svg(`<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`, 30, 1.7), 72, T.navOn)}</div>
    <div style="margin-top:20px;font-size:34px;line-height:40px;font-weight:700">Conectează-te cu kinetoterapeutul tău</div>
    <div style="margin-top:12px;font-size:18px;line-height:26px;color:${T.mute}">Cere-i codul de 6 cifre. După asta îi vezi ședințele live și îți rezervi un loc.</div>
    <div style="margin-top:30px;display:flex;justify-content:center;gap:12px">${["4", "8", "2", "", "", ""].map((c, i) => `<span style="display:grid;place-items:center;width:64px;height:76px;border-radius:18px;font-size:34px;font-weight:600;background:${c ? "#fff" : T.cell};box-shadow:${c ? `inset 0 0 0 1.5px ${T.ink}` : i === 3 ? `inset 0 0 0 2px #e6dc78, 0 0 0 4px ${T.navOn}` : SH.well || "none"}">${c}</span>`).join("")}</div>
    <div style="margin-top:32px">${yBtn("Conectează", 520, "")}</div>
    <div style="margin-top:16px;font-size:15px;color:${T.mute}">Kinetoterapeutul își găsește codul în pagina Pacienți.</div>
  </div>`, `box-shadow:${SH.float}`)}`;
// Floats over the empty middle of the list's header and first row, clear of every label.
const m1507 = () => `${card(600, 12, 860, 172, `<div style="position:absolute;left:28px;top:28px;display:flex;gap:20px;align-items:center">
    <span style="position:relative;display:grid;place-items:center;width:72px;height:72px;border-radius:50%;background:${T.ink};color:#fff;font-size:24px;font-weight:600;box-shadow:0 0 0 5px ${T.y}, 0 0 0 11px ${T.navOn}">IP</span>
    <div><div style="font-size:24px;font-weight:700">Irina a pornit ședința</div><div style="margin-top:4px;font-size:17px;color:${T.mute}">Genunchi după operația de ligament${dot}18:00${dot}3 colegi au intrat</div></div></div>
    <div style="position:absolute;left:120px;bottom:20px;display:flex;gap:12px;align-items:center">${yBtn("Intră acum", 260, ico.video, 54)}${ghost("Verifică întâi camera", ico.cam, 54)}</div>`, `box-shadow:${SH.float}`)}`;

const MOCKS = {
  "1501-calendar-week": { url: "/app#marketplace", kineto: true, build: m1501 },
  "1502-calendar-month": { url: "/app#marketplace", kineto: true, build: m1502 },
  "1503-meet-list": { url: "/app#meet", kineto: true, build: m1503 },
  "1504-meet-started": { url: "/app#meet", kineto: true, build: m1504 },
  "1505-chat": { url: "/app#help", kineto: true, build: m1505 },
  "1506-patient-pin": { url: "/app#meet", kineto: false, overlay: true, build: m1506 },
  "1507-patient-invite": { url: "/app#meet", kineto: false, overlay: true, invite: true, build: m1507 },
};

const only = process.argv.slice(2);
const browser = await chromium.launch({ channel: "msedge" });
const ctx = await browser.newContext({ viewport: { width: 1528, height: 716 }, deviceScaleFactor: 1.25 });
const page = await ctx.newPage();
for (const [name, m] of Object.entries(MOCKS)) {
  if (only.length && !only.some((o) => name.startsWith(o))) continue;
  await page.goto("about:blank");
  // The Meet tab never goes network-idle, so wait for load plus a fixed settle time.
  await page.goto("http://localhost:3217" + m.url, { waitUntil: "load", timeout: 120000 });
  await page.waitForSelector("[data-lobby]", { timeout: 60000 });
  await page.waitForTimeout(3500);
  await page.evaluate(({ html, T, m, barIcon }) => {
    const stage = document.querySelector("[data-lobby]");
    const bar = stage.querySelector('[data-ref="top-bar"]');
    if (!m.overlay) for (const c of stage.children) if (c !== bar && !c.contains(bar)) c.style.visibility = "hidden";
    if (m.kineto) {
      const map = { Plan: ["Pacienți", barIcon.users], Marketplace: ["Calendar", barIcon.calendar], Help: ["Chat", barIcon.chat] };
      bar.querySelectorAll("a").forEach((a) => {
        const t = a.textContent.trim();
        if (!map[t]) return;
        a.querySelector("svg").outerHTML = map[t][1];
        for (const n of a.childNodes) if (n.nodeType === 3 && n.textContent.trim() === t) n.textContent = map[t][0];
      });
      const walk = document.createTreeWalker(bar, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode()); ) {
        if (n.textContent.trim() === "Andrei Popa") n.textContent = "Irina Pavel";
        if (n.textContent.trim() === "AP") n.textContent = "IP";
      }
    }
    if (m.invite) {
      const own = [...stage.querySelectorAll("button, a, span")].find((e) => e.textContent.trim() === "Locul tău" && e.children.length === 0);
      if (own) { own.textContent = "Intră acum"; Object.assign(own.style, { background: T.y, color: T.ink }); }
    }
    const layer = document.createElement("div");
    layer.style.cssText = `position:absolute;left:0;top:68px;width:2043px;height:885px;transform:scale(0.94);transform-origin:0 0;${m.overlay ? "" : `background:${T.page};`}color:${T.ink};font-family:inherit;overflow:hidden;z-index:25`;
    layer.innerHTML = html;
    stage.append(layer);
  }, { html: m.build(), T, m: { kineto: !!m.kineto, overlay: !!m.overlay, invite: !!m.invite }, barIcon });
  await page.waitForTimeout(1200);
  // Edge sometimes answers "Unable to capture screenshot" once; a second try works.
  for (let t = 0; ; t++) {
    try { await page.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 88 }); break; }
    catch (e) { if (t > 2) throw e; await page.waitForTimeout(1500); }
  }
  if (CHECK) await page.screenshot({ path: `${CHECK}/${name}.jpg`, type: "jpeg", quality: 62 });
  console.log("saved", name);
}
await browser.close();
