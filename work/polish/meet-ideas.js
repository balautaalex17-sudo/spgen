// Meet tab and meeting-room mocks, injected into the live /app page under the real top bar (the app is unchanged).
// Run through the Playwright MCP: browser_run_code_unsafe { filename: "work/polish/meet-ideas.js" }
// Layout = the Plan tab's approved skeleton: area 2043 x 885 at 0.94 under the 68 bar, 44 edges, title at top 20,
// calendar x 392 w 1130, right column x 1570 w 429. Sample data from src/lib/data/sample.ts (LIVE_SESSIONS, PLAN).
async (shared) => {
  const page = await shared.context().newPage();
  await page.setViewportSize({ width: 1528, height: 716 });
  const T = { page: "#f9f7f8", ink: "#15191c", dark: "#1d2226", mute: "#56595d", soft: "#68676e", well: "#ebeaea", hair: "#eeedee", y: "#fcf23b", yWash: "#fcfbef", navOn: "#fcf9d2", red: "#e5483b", green: "#4caf6a" };
  const SH = {
    card: "0 1px 3px rgb(20 24 28 / 0.025), 0 4px 10px -3px rgb(20 24 28 / 0.05), 0 12px 24px -10px rgb(20 24 28 / 0.10)",
    control: "0 1px 2px rgb(20 24 28 / 0.08), 0 3px 8px -3px rgb(20 24 28 / 0.10)",
    cta: "inset 0 1px 0 rgb(255 255 255 / 0.55), 0 2px 4px rgb(140 125 0 / 0.18), 0 14px 28px -10px rgb(190 170 0 / 0.55)",
    sel: "0 0 0 2px #e6dc78, 0 1px 2px rgb(120 110 0 / 0.08), 0 16px 34px -16px rgb(170 150 0 / 0.32)",
  };
  const S = [
    { d: 2, wd: "mi", time: "18:00", title: "Genunchi după operația de ligament", zone: "Genunchi", taken: 8, code: "GEN-0212", state: "past" },
    { d: 5, wd: "sâ", time: "18:00", title: "Genunchi după operația de ligament", zone: "Genunchi", taken: 6, code: "GEN-0512", state: "mine" },
    { d: 8, wd: "ma", time: "19:00", title: "Umăr: mobilitate", zone: "Umăr", taken: 5, code: "UMR-0812", state: "open" },
    { d: 12, wd: "sâ", time: "10:00", title: "Genunchi după operația de ligament", zone: "Genunchi", taken: 3, code: "GEN-1212", state: "open" },
    { d: 16, wd: "mi", time: "18:00", title: "Gleznă: echilibru", zone: "Gleznă", taken: 2, code: "GLZ-1612", state: "open" },
    { d: 19, wd: "sâ", time: "18:00", title: "Genunchi după operația de ligament", zone: "Genunchi", taken: 1, code: "GEN-1912", state: "open" },
  ];
  const ico = {
    video: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m16 13 5.2 3.1a.5.5 0 0 0 .8-.4V8.3a.5.5 0 0 0-.8-.4L16 11"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>`,
    cam: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
    mic: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>`,
    check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    back: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    phone: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.7 13.3a16 16 0 0 0 3.4 2.6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.6.5 2.5.6a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.2 4.4 2 2 0 0 1 4.2 2.2h3a2 2 0 0 1 2 1.7c.1.9.3 1.7.6 2.5a2 2 0 0 1-.5 2.1L8 9.7"/><path d="m22 2-20 20"/></svg>`,
    flag: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.3 2.7a6 6 0 0 0 4.3-.4 1 1 0 0 1 1.4.9v9.6a1 1 0 0 1-.6.9 6 6 0 0 1-5.1.3C12.9 15.4 11 14 8 14a6 6 0 0 0-4 1.5"/></svg>`,
    users: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></svg>`,
  };
  const card = (x, y, w, h, inner, extra = "") => `<section style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#fff;border-radius:28px;box-shadow:${SH.card};${extra}">${inner}</section>`;
  const title = (h, sub) => `<div style="position:absolute;left:44px;top:20px"><h1 style="margin:0;font-size:52px;line-height:58px;font-weight:700;letter-spacing:-0.005em;white-space:nowrap;color:${T.ink}">${h}</h1><p style="margin:10px 0 0;font-size:18px;white-space:nowrap;color:${T.mute}">${sub}</p></div>`;
  const dot = `<span style="display:inline-block;width:4px;height:4px;border-radius:50%;background:${T.mute};margin:0 10px;vertical-align:middle"></span>`;
  const yBtn = (label, w = 0, icon = ico.video) => `<span style="display:inline-flex;align-items:center;justify-content:center;gap:10px;height:60px;${w ? `width:${w}px;` : "padding:0 30px;"}border-radius:30px;background:${T.y};box-shadow:${SH.cta};font-size:18px;font-weight:600;color:${T.ink}">${icon}${label}</span>`;
  const ghost = (label, icon = "") => `<span style="display:inline-flex;align-items:center;justify-content:center;gap:8px;height:52px;padding:0 24px;border-radius:26px;background:#fff;box-shadow:${SH.control};font-size:16px;font-weight:500;color:${T.ink}">${icon}${label}</span>`;
  const avatar = (n, s = 44, bg = T.well) => `<span style="display:inline-grid;place-items:center;width:${s}px;height:${s}px;border-radius:50%;background:${bg};font-size:${Math.round(s * 0.36)}px;font-weight:600;color:${T.ink};flex:none">${n}</span>`;
  const label = (t) => `<div style="font-size:14px;font-weight:600;letter-spacing:.02em;color:${T.mute}">${t}</div>`;
  const seats = (taken, mine = -1, size = 18, gap = 8) => `<div style="display:flex;gap:${gap}px">${Array.from({ length: 8 }, (_, i) => `<span style="width:${size}px;height:${size}px;border-radius:50%;${i === mine ? `background:${T.y};box-shadow:0 0 0 2px ${T.ink} inset` : i < taken ? `background:${T.ink}` : `box-shadow:inset 0 0 0 1.5px #c9c8c9`}"></span>`).join("")}</div>`;
  const hours = () => `<div style="display:flex;gap:8px">${[["folosită", 1], ["05.12", 2], ["liberă", 0], ["liberă", 0]].map(([t, k]) => `<span style="flex:1;height:10px;border-radius:5px;background:${k === 1 ? T.ink : k === 2 ? T.y : T.well}"></span>`).join("")}</div>`;
  const grid = (cx, cy) => `<div aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px),linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px),linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px);background-size:96px 96px,96px 96px,24px 24px,24px 24px;-webkit-mask-image:radial-gradient(ellipse 1100px 640px at ${cx}px ${cy}px,#000 0%,rgb(0 0 0 / .55) 45%,transparent 100%)"></div>`;
  const BODY = (x, y, h) => `<img src="/renders/body-turn/body-01.webp" style="position:absolute;left:${x}px;top:${y}px;height:${h}px;width:${Math.round((h * 537) / 1269)}px;filter:grayscale(1) brightness(1.3) contrast(.92)">`;
  const corners = (x0, y0, x1, y1, c = "rgb(21 25 28 / .45)") => {
    const L = 34, p = (x, y, dx, dy) => `<path d="M${x} ${y + dy * L} V${y} H${x + dx * L}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<svg style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" width="10" height="10">${p(x0, y0, 1, 1)}${p(x1, y0, -1, 1)}${p(x0, y1, 1, -1)}${p(x1, y1, -1, -1)}</svg>`;
  };
  // Pose points as fractions of the grey body image box (turntable frame 01), measured from a capture.
  const skel = (bx, by, bh, col = T.y, bad = -1) => {
    const bw = (bh * 537) / 1269, cx = bx + bw / 2;
    const F = [[0, .114], [-.16, .245], [.16, .245], [-.235, .386], [.235, .386], [-.27, .52], [.27, .52], [-.09, .5], [.09, .5], [-.08, .71], [.08, .71], [-.07, .87], [.07, .87]];
    const E = [[0, 1], [0, 2], [1, 2], [1, 3], [3, 5], [2, 4], [4, 6], [1, 7], [2, 8], [7, 8], [7, 9], [9, 11], [8, 10], [10, 12]];
    const q = ([fx, fy]) => [cx + fx * bw, by + fy * bh];
    const r = Math.max(3, bh / 90);
    return `<svg style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" width="10" height="10">${E.map(([a, b]) => { const [x1, y1] = q(F[a]), [x2, y2] = q(F[b]); const red = a === bad || b === bad; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${red ? T.red : col}" stroke-width="${r * 0.55}" stroke-linecap="round"/>`; }).join("")}${F.map((p, i) => { const [x, y] = q(p); return `<circle cx="${x}" cy="${y}" r="${r}" fill="${i === bad ? T.red : col}" stroke="#15191c" stroke-width="1.5"/>`; }).join("")}</svg>`;
  };

  // ---------- Month calendar (Plan's look) ----------
  const cal = (x, y, w, h, sel = 5) => {
    const cw = (w - 64) / 7, top = 112, rh = (h - top - 70) / 5;
    const days = ["lu", "ma", "mi", "jo", "vi", "sâ", "du"];
    let cells = days.map((d, i) => `<div style="position:absolute;left:${32 + i * cw}px;top:${top - 42}px;width:${cw}px;text-align:center;font-size:15px;color:${T.mute}">${d}</div>`).join("");
    for (let d = 1; d <= 31; d++) {
      const i = d, col = i % 7, row = Math.floor(i / 7); // 1 Dec 2026 is a Tuesday
      const s = S.find((q) => q.d === d);
      const isSel = d === sel, past = d < 5;
      const cx = 32 + col * cw, cy = top + row * rh;
      const pill = isSel ? `background:${T.y};box-shadow:${SH.cta};` : s ? `background:#fff;box-shadow:${SH.control};` : "";
      cells += `<div style="position:absolute;left:${cx + 8}px;top:${cy + 6}px;width:${cw - 16}px;height:${rh - 12}px;border-radius:18px;${pill}">
        <div style="position:absolute;left:14px;top:10px;font-size:20px;font-weight:${s ? 600 : 400};color:${past && !s ? "#a7a6a9" : s?.state === "past" ? T.mute : T.ink}">${d}</div>
        ${s ? `<div style="position:absolute;left:14px;bottom:10px;right:10px;font-size:13px;line-height:16px;color:${isSel ? T.ink : T.mute};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${s.time} · ${s.zone}</div>` : ""}
        ${s?.state === "mine" && !isSel ? `<span style="position:absolute;right:12px;top:14px;width:10px;height:10px;border-radius:50%;background:${T.y};box-shadow:0 0 0 1.5px ${T.ink}"></span>` : ""}
        ${s?.state === "past" ? `<span style="position:absolute;right:12px;top:12px;color:${T.mute}">${ico.check}</span>` : ""}
      </div>`;
    }
    return card(x, y, w, h, `<div style="position:absolute;left:32px;top:26px;font-size:20px;font-weight:600">Decembrie 2026</div>
      <div style="position:absolute;right:32px;top:28px;display:flex;gap:18px;font-size:14px;color:${T.mute}"><span>■ ședință live</span><span style="color:${T.ink}">● locul tău</span><span>✓ ai fost</span></div>${cells}`);
  };

  // ---------- 1401: Plan's calendar + the chosen session on the right ----------
  const m1401 = () => {
    const next = card(1570, 76, 429, 380, `
      <div style="padding:30px 32px">
        ${label("URMĂTOAREA TA ȘEDINȚĂ")}
        <div style="margin-top:14px;font-size:36px;line-height:42px;font-weight:700">Mâine, 18:00</div>
        <div style="margin-top:8px;font-size:18px;line-height:26px">Genunchi după operația de ligament</div>
        <div style="margin-top:18px;display:flex;align-items:center;gap:12px">${avatar("IP", 40)}<div style="font-size:16px">Irina Pavel<div style="font-size:14px;color:${T.mute}">kinetoterapeut · 6 din 8 locuri</div></div></div>
        <div style="margin-top:26px">${yBtn("Intră în ședință", 365)}</div>
        <div style="margin-top:12px;font-size:14px;color:${T.mute};text-align:center">Se deschide cu 10 minute înainte</div>
      </div>`, `box-shadow:${SH.sel}`);
    const ready = card(1570, 480, 429, 330, `
      <div style="padding:28px 32px">
        <div style="font-size:20px;font-weight:600">Pregătește-te</div>
        ${[["Camera în față, cu tot corpul în cadru", 1], ["2 metri liberi în jurul tău", 1], ["Banda elastică lângă tine", 0]].map(([t, ok]) => `<div style="margin-top:18px;display:flex;gap:12px;align-items:center;font-size:16px"><span style="display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:${ok ? T.ink : T.well};color:${ok ? "#fff" : T.mute}">${ico.check}</span>${t}</div>`).join("")}
        <div style="margin-top:28px">${ghost("Verifică camera", ico.cam)}</div>
      </div>`);
    const left = card(44, 544, 300, 266, `
      <div style="padding:28px 28px">
        <div style="font-size:20px;font-weight:600">Orele tale</div>
        <div style="margin-top:14px;font-size:52px;line-height:56px;font-weight:700">3<span style="font-size:20px;font-weight:500;color:${T.mute}"> din 4 rămase</span></div>
        <div style="margin-top:18px">${hours()}</div>
        <div style="margin-top:16px;font-size:14px;line-height:20px;color:${T.mute}">O oră se folosește când intri. Abonamentul Pro.</div>
      </div>`);
    const who = card(44, 184, 300, 336, `
      <div style="padding:28px">
        ${avatar("IP", 64, T.navOn)}
        <div style="margin-top:16px;font-size:24px;font-weight:700">Irina Pavel</div>
        <div style="margin-top:4px;font-size:16px;color:${T.mute}">Ține ședințele de genunchi</div>
        <div style="margin-top:22px;font-size:16px;line-height:24px">În ședință te vede pe cameră și primește semnal când un genunchi iese din linie.</div>
        <div style="margin-top:22px">${ghost("Scrie-i")}</div>
      </div>`);
    return grid(957, 440) + title("Ședințe live", `Cu Irina Pavel${dot}4 ore pe lună${dot}date demonstrative`) + who + left + cal(392, 184, 1130, 626) + next + ready;
  };

  // ---------- 1402: one list of the month's sessions + the chosen one on the right ----------
  const m1402 = () => {
    const row = (s, i) => {
      const sel = s.state === "mine";
      const tag = s.state === "past" ? `<span style="color:${T.mute};display:flex;gap:6px;align-items:center">${ico.check} Ai fost</span>` : sel ? `<span style="padding:8px 16px;border-radius:18px;background:${T.ink};color:#fff;font-weight:600">Locul tău</span>` : `<span style="padding:8px 16px;border-radius:18px;background:#fff;box-shadow:${SH.control};font-weight:500">Rezervă</span>`;
      return `<div style="position:absolute;left:24px;right:24px;top:${84 + i * 118}px;height:104px;border-radius:22px;${sel ? `background:${T.yWash};box-shadow:${SH.sel}` : ""};display:flex;align-items:center;gap:26px;padding:0 26px;opacity:${s.state === "past" ? 0.75 : 1}">
        <div style="width:72px;height:72px;border-radius:20px;background:${sel ? T.y : T.well};display:grid;place-items:center;text-align:center;flex:none"><div><div style="font-size:28px;line-height:28px;font-weight:700">${s.d}</div><div style="font-size:13px;color:${T.mute};margin-top:2px">${s.wd}</div></div></div>
        <div style="flex:1;min-width:0"><div style="font-size:20px;font-weight:600">${s.title}</div><div style="margin-top:6px;font-size:16px;color:${T.mute}">${s.time}${dot}Irina Pavel${dot}${s.zone}</div></div>
        <div style="width:200px">${seats(s.taken, sel ? 5 : -1, 14, 6)}<div style="margin-top:8px;font-size:14px;color:${T.mute}">${8 - s.taken ? `${8 - s.taken} locuri libere` : "plin"}</div></div>
        <div style="width:130px;display:flex;justify-content:flex-end;font-size:15px">${tag}</div>
      </div>`;
    };
    const list = card(392, 76, 1130, 734, `<div style="position:absolute;left:32px;top:28px;font-size:20px;font-weight:600">Decembrie</div><div style="position:absolute;right:32px;top:30px;font-size:15px;color:${T.mute}">6 ședințe${dot}una e a ta</div>${S.map(row).join("")}`);
    const join = card(1570, 76, 429, 734, `
      <div style="position:absolute;inset:18px 18px auto 18px;height:330px;border-radius:20px;background:#eceaeb;overflow:hidden">
        ${grid(196, 170)}${BODY(134, 22, 300)}${corners(96, 18, 300, 312)}
        <div style="position:absolute;left:16px;bottom:14px;padding:6px 12px;border-radius:14px;background:#fff;font-size:13px;box-shadow:${SH.control}">Camera ta · previzualizare</div>
      </div>
      <div style="position:absolute;left:32px;right:32px;top:372px">
        ${label("MÂINE · SÂMBĂTĂ 5 DECEMBRIE")}
        <div style="margin-top:10px;font-size:32px;line-height:38px;font-weight:700">18:00, cu Irina Pavel</div>
        <div style="margin-top:8px;font-size:16px;color:${T.mute}">Genunchi după operația de ligament${dot}8 pacienți</div>
        <div style="margin-top:22px;display:flex;gap:10px">${ghost("", ico.mic)}${ghost("", ico.cam)}<span style="flex:1"></span></div>
        <div style="margin-top:18px">${yBtn("Intră în ședință", 365)}</div>
        <div style="margin-top:12px;font-size:14px;color:${T.mute}">Folosește a 2-a oră din 4. Se deschide la 17:50.</div>
      </div>`, `box-shadow:${SH.sel}`);
    const hrs = card(44, 384, 300, 210, `<div style="padding:26px 28px"><div style="font-size:20px;font-weight:600">Orele tale</div><div style="margin-top:10px;font-size:44px;font-weight:700">3<span style="font-size:18px;font-weight:500;color:${T.mute}"> din 4 rămase</span></div><div style="margin-top:14px">${hours()}</div></div>`);
    const who = card(44, 618, 300, 192, `<div style="padding:26px 28px;display:flex;gap:14px;align-items:center">${avatar("IP", 52, T.navOn)}<div><div style="font-size:20px;font-weight:600">Irina Pavel</div><div style="font-size:15px;color:${T.mute}">kinetoterapeut</div></div></div><div style="padding:0 28px">${ghost("Scrie-i")}</div>`);
    return grid(957, 440) + `<div style="position:absolute;left:44px;top:20px;width:300px"><h1 style="margin:0;font-size:52px;line-height:58px;font-weight:700">Ședințe<br>live</h1><p style="margin:14px 0 0;font-size:18px;line-height:26px;color:${T.mute}">Exersezi în grup, Irina te corectează pe loc.<br>Date demonstrative.</p></div>` + hrs + who + list + join;
  };

  // ---------- 1403: the next session as the page, camera check in the middle ----------
  const m1403 = () => {
    const hero = card(44, 184, 760, 626, `
      <div style="padding:40px 44px">
        ${label("URMĂTOAREA TA ȘEDINȚĂ")}
        <div style="margin-top:16px;font-size:64px;line-height:68px;font-weight:700">Mâine<br>la 18:00</div>
        <div style="margin-top:18px;font-size:22px;line-height:30px">Genunchi după operația de ligament</div>
        <div style="margin-top:26px;display:flex;gap:14px;align-items:center">${avatar("IP", 52, T.navOn)}<div style="font-size:18px">Irina Pavel<div style="font-size:15px;color:${T.mute}">kinetoterapeut · îți vede camera și te corectează</div></div></div>
        <div style="margin-top:34px;display:flex;align-items:center;gap:24px"><div>${label("LOCURI")}<div style="margin-top:10px">${seats(6, 5)}</div></div><div style="width:1px;height:46px;background:${T.hair}"></div><div>${label("ORELE TALE")}<div style="margin-top:8px;font-size:18px"><b>3</b> din 4 rămase</div></div></div>
        <div style="position:absolute;left:44px;bottom:40px;display:flex;gap:14px;align-items:center">${yBtn("Intră în ședință")}${ghost("Vezi exercițiul")}</div>
      </div>`, `box-shadow:${SH.sel}`);
    const camera = card(852, 76, 670, 734, `
      <div style="position:absolute;inset:18px;border-radius:20px;background:#eceaeb;overflow:hidden">
        ${grid(317, 330)}${BODY(206, 60, 540)}${corners(150, 40, 484, 640)}${skel(206, 60, 540)}
      </div>
      <div style="position:absolute;left:40px;top:40px;padding:8px 14px;border-radius:16px;background:#fff;box-shadow:${SH.control};font-size:15px;display:flex;gap:8px;align-items:center">${ico.cam} Probă de cameră</div>
      <div style="position:absolute;left:40px;right:40px;bottom:40px;padding:18px 22px;border-radius:20px;background:#fff;box-shadow:${SH.card};display:flex;align-items:center;gap:14px"><span style="display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:${T.ink};color:#fff">${ico.check}</span><div style="font-size:16px;flex:1"><b>Tot corpul e în cadru.</b> Așa te va vedea Irina mâine.</div>${ghost("", ico.mic)}</div>`);
    const later = card(1570, 76, 429, 734, `
      <div style="padding:28px 30px 0"><div style="font-size:20px;font-weight:600">Mai târziu în decembrie</div><div style="margin-top:4px;font-size:15px;color:${T.mute}">Rezervi cu o oră din abonament</div></div>
      ${S.filter((s) => s.state === "open").map((s, i) => `<div style="position:absolute;left:18px;right:18px;top:${104 + i * 124}px;height:110px;border-radius:20px;background:${T.page};padding:18px 18px;display:flex;gap:16px">
        <div style="width:60px;height:60px;border-radius:18px;background:#fff;box-shadow:${SH.control};display:grid;place-items:center;text-align:center;flex:none"><div><div style="font-size:22px;line-height:22px;font-weight:700">${s.d}</div><div style="font-size:12px;color:${T.mute}">${s.wd}</div></div></div>
        <div style="flex:1;min-width:0"><div style="font-size:17px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${s.title}</div><div style="margin-top:4px;font-size:14px;color:${T.mute}">${s.time}${dot}${8 - s.taken} locuri libere</div><div style="margin-top:10px;font-size:14px;font-weight:600">Rezervă →</div></div></div>`).join("")}
      <div style="position:absolute;left:30px;bottom:26px;font-size:14px;color:${T.mute}">Ai fost: 2 decembrie ✓</div>`);
    return grid(828, 440) + title("Ședința de mâine", `Sâmbătă, 5 decembrie${dot}cu Irina Pavel${dot}date demonstrative`) + hero + camera + later;
  };

  // ---------- 1404 + 1411-1413: the meeting's pre-join, inside Lobby (bar stays, Meet open) ----------
  // Alex on 1404: "square lines inside square lines" looked weird (grid + viewfinder corners inside the rounded card).
  // 1411-1413 keep the layout and try a preview with no boxes inside the box.
  const m1404 = (kind = "grid") => {
    const back = `<div style="position:absolute;left:44px;top:24px;display:flex;align-items:center;gap:6px;font-size:16px;color:${T.mute}">${ico.back} Înapoi la ședințe</div>`;
    const IW = 1144, IH = 698, BH = 600, BW = Math.round((BH * 537) / 1269), BX = Math.round(IW / 2 - BW / 2), BY = 34, FY = BY + Math.round(BH * 0.885);
    const dark = kind === "dark";
    const floor = (c1, c2) => `<div style="position:absolute;left:${IW / 2 - 190}px;top:${FY - 34}px;width:380px;height:68px;border-radius:50%;background:radial-gradient(closest-side,${c1},transparent)"></div>
      <div style="position:absolute;left:${IW / 2 - 240}px;top:${FY - 44}px;width:480px;height:88px;border-radius:50%;border:1.5px solid ${c2}"></div>`;
    const round = (icon, on = true) => `<span style="display:grid;place-items:center;width:52px;height:52px;border-radius:50%;${dark ? `background:rgb(255 255 255 / .14);color:#fff` : `background:#fff;box-shadow:${SH.control};color:${T.ink}`}">${icon}</span>`;
    const pill = (html, extra = "") => `<div style="position:absolute;display:flex;align-items:center;gap:10px;padding:10px 16px;border-radius:20px;font-size:15px;${dark ? "background:rgb(255 255 255 / .14);color:#fff" : `background:#fff;box-shadow:${SH.control};color:${T.ink}`};${extra}">${html}</div>`;
    const ok = `<span style="display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:${T.green};color:#fff">${ico.check}</span>`;
    let stageBg = "#eceaeb", inside = "";
    if (kind === "grid") inside = `${grid(572, 350)}${BODY(462, 50, 600)}${corners(380, 30, 764, 676)}${skel(462, 50, 600)}`;
    if (kind === "studio") {
      stageBg = `radial-gradient(ellipse 620px 520px at 50% 46%, #ffffff 0%, #f6f4f5 55%, #ebe9ea 100%)`;
      inside = floor("rgb(21 25 28 / .16)", "rgb(21 25 28 / .12)") + BODY(BX, BY, BH) + skel(BX, BY, BH);
    }
    if (kind === "dark") {
      stageBg = `radial-gradient(ellipse 640px 540px at 50% 44%, #343a3f 0%, #22272b 55%, #171b1e 100%)`;
      inside = floor("rgb(0 0 0 / .45)", "rgb(255 255 255 / .14)") + BODY(BX, BY, BH).replace("brightness(1.3) contrast(.92)", "brightness(1.05) contrast(1.05)") + skel(BX, BY, BH);
    }
    if (kind === "marks") {
      stageBg = `radial-gradient(ellipse 560px 520px at 50% 48%, #ffffff 0%, #f3f1f2 70%, #eeeced 100%)`;
      const headY = BY + Math.round(BH * 0.06), line = (y, t) => `<div style="position:absolute;left:0;right:0;top:${y}px;border-top:2px dashed rgb(21 25 28 / .22)"></div><div style="position:absolute;right:28px;top:${y - 15}px;padding:5px 12px;border-radius:14px;background:#fff;box-shadow:${SH.control};font-size:14px;display:flex;gap:8px;align-items:center">${ok}${t}</div>`;
      inside = floor("rgb(21 25 28 / .14)", "transparent") + line(headY, "Capul sub linie") + line(FY + 6, "Picioarele deasupra") + BODY(BX, BY, BH) + skel(BX, BY, BH);
    }
    const stage = kind === "grid"
      ? `${pill("Tu, Andrei · așa te vede Irina", "left:40px;top:40px;padding:8px 14px")}<div style="position:absolute;left:50%;bottom:40px;transform:translateX(-50%);display:flex;gap:12px">${ghost("Microfon", ico.mic)}${ghost("Cameră", ico.cam)}</div>`
      : `${pill(`${avatar("A", 28, T.y)}Tu, Andrei · așa te vede Irina`, "left:40px;top:40px;padding:6px 16px 6px 6px")}
         ${kind === "marks" ? "" : pill(`${ok}<b>Tot corpul e în cadru</b>`, "left:40px;bottom:40px")}
         <div style="position:absolute;right:40px;bottom:38px;display:flex;gap:10px">${round(ico.mic)}${round(ico.cam)}</div>`;
    const preview = card(44, 76, 1180, 734, `<div style="position:absolute;inset:18px;border-radius:20px;background:${stageBg};overflow:hidden">${inside}</div>${stage}`);
    const people = kind === "grid"
      ? `<span style="margin-left:auto;display:flex">${["IP", "MC", "RS", "DT"].map((n, i) => `<span style="margin-left:${i ? -10 : 0}px;box-shadow:0 0 0 3px #fff;border-radius:50%">${avatar(n, 40, i ? T.well : T.navOn)}</span>`).join("")}</span>`
      : `<span style="margin-left:auto;display:flex;align-items:center;gap:12px;font-size:15px;color:${T.mute}"><span style="display:flex">${["MC", "RS", "DT"].map((n, i) => `<span style="margin-left:${i ? 6 : 0}px">${avatar(n, 38)}</span>`).join("")}</span></span>`;
    const exercise = kind === "grid" ? "" : `<div style="margin-top:30px;height:1px;background:${T.hair}"></div>
        <div style="margin-top:24px;display:flex;gap:16px;align-items:center"><span style="display:grid;place-items:center;width:52px;height:52px;border-radius:16px;background:${T.navOn};flex:none">${ico.video}</span><div style="font-size:17px"><b>Azi: genuflexiune pe un picior</b><div style="margin-top:2px;font-size:15px;color:${T.mute}">Irina îți vede camera și te corectează pe loc</div></div></div>`;
    const info = card(1272, 76, 727, 734, `
      <div style="padding:40px 44px">
        ${label("SÂMBĂTĂ 5 DECEMBRIE · 18:00")}
        <div style="margin-top:14px;font-size:40px;line-height:46px;font-weight:700">Genunchi după operația de ligament</div>
        <div style="margin-top:26px;display:flex;gap:14px;align-items:center">${avatar("IP", 52, T.navOn)}<div style="font-size:18px">Irina Pavel<div style="font-size:15px;color:${T.mute}">deja în ședință</div></div>${people}</div>
        <div style="margin-top:30px;height:1px;background:${T.hair}"></div>
        <div style="margin-top:26px;font-size:20px;font-weight:600">Înainte să intri</div>
        ${[["Tot corpul în cadru, cu picioarele", 1], ["Microfon pornit", 1], ["2 metri liberi în jurul tău", 0]].map(([t, ok]) => `<div style="margin-top:16px;display:flex;gap:12px;align-items:center;font-size:17px"><span style="display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:${ok ? T.ink : T.well};color:${ok ? "#fff" : T.mute}">${ico.check}</span>${t}</div>`).join("")}
        ${exercise}
        <div style="position:absolute;left:44px;right:44px;bottom:40px">${yBtn("Intră în ședință", 639)}<div style="margin-top:12px;text-align:center;font-size:14px;color:${T.mute}">Folosește a 2-a oră din 4 a abonamentului</div></div>
      </div>`, `box-shadow:${SH.sel}`);
    return (kind === "grid" ? grid(634, 440) : "") + back + preview + info;
  };

  // ---------- 1405: in the call, trainer's view, inside Lobby ----------
  const m1405 = () => {
    const head = `<div style="position:absolute;left:44px;right:44px;top:8px;height:56px;display:flex;align-items:center;gap:16px">
      <span style="display:flex;align-items:center;gap:6px;font-size:16px;color:${T.mute}">${ico.back}</span>
      <div><div style="font-size:22px;font-weight:700">Genunchi după operația de ligament</div><div style="font-size:15px;color:${T.mute}">18:00 · <span style="color:${T.green}">●</span> live 12:40 · 4 în ședință</div></div>
      <span style="flex:1"></span>
      <div style="display:flex;height:48px;padding:4px;border-radius:24px;background:${T.well};box-shadow:inset 0 1px 2px rgb(20 24 28 / .07);font-size:16px">${["Fără supraveghere", "Genuflexiune pe un picior", "Atingeri de umăr"].map((t, i) => `<span style="display:grid;place-items:center;padding:0 20px;border-radius:20px;${i === 1 ? `background:#fff;box-shadow:${SH.control};font-weight:600` : `color:${T.mute}`}">${t}</span>`).join("")}</div>
      <span style="display:flex;align-items:center;gap:8px;height:48px;padding:0 20px;border-radius:24px;background:${T.red};color:#fff;font-size:16px;font-weight:600">${ico.flag} 1 de corectat</span>
    </div>`;
    const tile = (x, y, w, h, name, bad, body = true, role = "") => card(x, y, w, h, `
      <div style="position:absolute;inset:10px;border-radius:20px;background:#eceaeb;overflow:hidden">${grid(w / 2, h / 2)}${body ? BODY(w / 2 - ((h - 56) * 537) / 1269 / 2, 18, h - 56) + skel(w / 2 - ((h - 56) * 537) / 1269 / 2, 18, h - 56, T.y, bad ? 9 : -1) : ""}</div>
      ${bad ? `<div style="position:absolute;left:22px;right:22px;top:22px;padding:12px 16px;border-radius:16px;background:${T.red};color:#fff;font-size:15px"><b>Genunchiul a ieșit în lateral</b><br>piciorul stâng, de 2 ori</div>` : ""}
      <div style="position:absolute;left:22px;bottom:20px;display:flex;gap:8px;align-items:center"><span style="padding:7px 14px;border-radius:16px;background:${bad ? T.red : "#fff"};color:${bad ? "#fff" : T.ink};font-size:15px;font-weight:600;box-shadow:${SH.control}">${name}</span>${role ? `<span style="padding:7px 14px;border-radius:16px;background:${T.y};font-size:14px;font-weight:600">${role}</span>` : `<span style="padding:7px 12px;border-radius:16px;background:rgb(255 255 255 / .85);font-size:14px">${bad ? "0 corecte · 2 greșite" : "3 corecte"}</span>`}</div>
      ${bad ? `<span style="position:absolute;right:22px;bottom:18px;display:flex;gap:8px;align-items:center;height:44px;padding:0 18px;border-radius:22px;background:${T.ink};color:#fff;font-size:15px;font-weight:600">${ico.check} Corectat</span>` : ""}`,
      bad ? `box-shadow:0 0 0 3px ${T.red}, ${SH.card}` : "");
    const W = 646, H = 340;
    const tiles = tile(44, 76, W, H, "Andrei Popa", true) + tile(44 + W + 24, 76, W, H, "Maria Cojocaru", false) + tile(44, 76 + H + 24, W, H, "Radu Stan", false) + tile(44 + W + 24, 76 + H + 24, W, H, "Irina Pavel (tu)", false, true, "Kinetoterapeut");
    const side = card(1408, 76, 591, 704, `
      <div style="padding:26px 28px"><div style="display:flex;align-items:center;gap:10px;font-size:20px;font-weight:600">${ico.users} În ședință (4)</div>
      ${[["Andrei Popa", "Genunchiul a ieșit în lateral", 1], ["Maria Cojocaru", "3 corecte", 0], ["Radu Stan", "3 corecte", 0], ["Irina Pavel (tu)", "Kinetoterapeut", 0]].map(([n, s, bad], i) => `<div style="margin-top:${i ? 10 : 20}px;display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:18px;${bad ? `background:#fff3f1;box-shadow:0 0 0 1.5px ${T.red}` : ""}">${avatar(n.split(" ").map((w) => w[0]).join("").slice(0, 2), 44, bad ? T.red : i === 3 ? T.navOn : T.well)}<div style="flex:1;font-size:17px;${bad ? `color:${T.red}` : ""}">${n}<div style="font-size:14px;color:${bad ? T.red : T.mute}">${s}</div></div>${bad ? `<span style="height:38px;padding:0 14px;border-radius:19px;background:${T.ink};color:#fff;font-size:14px;font-weight:600;display:grid;place-items:center">Corectat</span>` : ""}</div>`).join("")}
      <div style="margin-top:26px;height:1px;background:${T.hair}"></div>
      <div style="margin-top:22px;font-size:16px;font-weight:600">Exercițiul acum</div><div style="margin-top:6px;font-size:16px;line-height:24px;color:${T.mute}">Genuflexiune pe un picior. Pacienții văd unde să pună camera și propriul schelet, nu corecturile.</div></div>`);
    const ctrl = `<div style="position:absolute;left:0;width:1360px;top:812px;display:flex;justify-content:center;gap:14px">${`<span style="display:grid;place-items:center;width:60px;height:60px;border-radius:50%;background:#fff;box-shadow:${SH.control}">${ico.mic}</span><span style="display:grid;place-items:center;width:60px;height:60px;border-radius:50%;background:#fff;box-shadow:${SH.control}">${ico.cam}</span><span style="display:flex;align-items:center;gap:10px;height:60px;padding:0 28px;border-radius:30px;background:${T.dark};color:#fff;font-size:17px;font-weight:600">${ico.phone} Ieși</span>`}</div>`;
    return grid(700, 420) + head + tiles + side + ctrl;
  };

  const ALL = { "1401-calendar": m1401, "1402-list": m1402, "1403-next": m1403, "1404-prejoin": () => m1404("grid"), "1405-incall": m1405,
    "1411-prejoin-studio": () => m1404("studio"), "1412-prejoin-dark": () => m1404("dark"), "1413-prejoin-marks": () => m1404("marks") };
  // Which mocks to render this run.
  const ONLY = ["1411-prejoin-studio", "1412-prejoin-dark", "1413-prejoin-marks"];
  const ideas = Object.fromEntries(ONLY.map((k) => [k, ALL[k]]));
  const out = [];
  for (const [name, build] of Object.entries(ideas)) {
    await page.goto("about:blank");
    await page.goto("http://localhost:3217/app#meet", { waitUntil: "networkidle", timeout: 180000 });
    await page.waitForSelector("[data-lobby]");
    await page.waitForTimeout(3000);
    out.push(await page.evaluate(({ html, T }) => {
      const stage = document.querySelector("[data-lobby]");
      for (const c of stage.children) if (!/Marketplace/.test(c.textContent || "")) c.style.visibility = "hidden";
      const layer = document.createElement("div");
      layer.style.cssText = `position:absolute;left:0;top:68px;width:2043px;height:885px;transform:scale(0.94);transform-origin:0 0;background:${T.page};color:${T.ink};font-family:inherit;overflow:hidden;z-index:5`;
      layer.innerHTML = html;
      stage.append(layer);
      return stage.getBoundingClientRect().width;
    }, { html: build(), T }));
    await page.waitForTimeout(900);
    await page.screenshot({ path: `docs/reviews/polish-2026-12-05/meet-ideas/${name}.jpg`, type: "jpeg", quality: 86 });
  }
  await page.close();
  return out;
}
