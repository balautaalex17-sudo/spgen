// Scale check for the patient app (DESIGN.md "The system"). Run through the Playwright MCP:
//   browser_run_code_unsafe { filename: "work/polish/audit.js" }
// Edit TABS to pick the tabs. Prints, per tab, every value that is off the scale (empty = on the system),
// and saves a capture at Alex's window size to docs/reviews/polish-2026-12-05/<ROUND>/<tab>.jpg.
async (page) => {
  const TABS = ["overview"];
  const ROUND = "r5";
  const PORT = 3217;
  await page.setViewportSize({ width: 1528, height: 716 });
  const out = {};
  for (const tab of TABS) {
    const errs = [];
    const onErr = (e) => errs.push(String(e.message || e).slice(0, 140));
    page.on("pageerror", onErr);
    await page.goto("about:blank");
    await page.goto(`http://localhost:${PORT}/app#${tab}`, { waitUntil: "networkidle", timeout: 120000 });
    await page.waitForTimeout(1500);
    out[tab] = await page.evaluate(() => {
      const s = window.innerWidth / 1920;
      const FONT = [13, 14, 16, 20, 28, 40];
      const WEIGHT = ["400", "500", "600"];
      const RADIUS = [12, 16, 24];
      const SPACE = [0, 4, 8, 12, 16, 24, 32, 48];
      const COLOR = ["#15191c", "#1d2226", "#56595d", "#ffffff"];
      const BG = ["#ffffff", "#f9f7f8", "#ebeaea", "#e3e5e7", "#eeedee", "#15191c", "#1d2226", "#fcf23b", "#eadc1f", "#fcfbef", "#fcf9d2", "#e5f6e2"];
      const hex = (c) => {
        const m = c.match(/[\d.]+/g);
        if (!m) return c;
        if (m[3] !== undefined && +m[3] < 1) return "alpha";
        return "#" + m.slice(0, 3).map((v) => (+v).toString(16).padStart(2, "0")).join("");
      };
      const bad = { font: {}, weight: {}, color: {}, bg: {}, radius: {}, pad: {}, gap: {} };
      const bump = (o, k, el) => {
        o[k] = o[k] || { n: 0, eg: (el.textContent || el.tagName).trim().slice(0, 28) };
        o[k].n++;
      };
      const stage = document.querySelector("[data-lobby]") || document.body;
      const w = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        if (!n.textContent.trim()) continue;
        const el = n.parentElement;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || +cs.opacity === 0) continue;
        if (!FONT.includes(parseFloat(cs.fontSize))) bump(bad.font, cs.fontSize, el);
        if (!WEIGHT.includes(cs.fontWeight)) bump(bad.weight, cs.fontWeight, el);
        const c = hex(cs.color);
        if (c !== "alpha" && !COLOR.includes(c)) bump(bad.color, c, el);
      }
      const small = [];
      let clipped = 0;
      for (const el of stage.querySelectorAll("*")) {
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 8) continue;
        const cs = getComputedStyle(el);
        const b = cs.backgroundColor;
        if (b && b !== "rgba(0, 0, 0, 0)") {
          const h = hex(b);
          if (h !== "alpha" && !BG.includes(h)) bump(bad.bg, h, el);
        }
        const rad = parseFloat(cs.borderTopLeftRadius);
        if (rad && rad < 400 && !RADIUS.includes(rad)) bump(bad.radius, rad, el);
        for (const p of ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"]) {
          const v = parseFloat(cs[p]);
          if (!SPACE.includes(v)) bump(bad.pad, v, el);
        }
        if (cs.display.includes("flex") || cs.display.includes("grid")) {
          for (const p of ["rowGap", "columnGap"]) {
            const v = parseFloat(cs[p]);
            if (!Number.isNaN(v) && !SPACE.includes(v)) bump(bad.gap, v, el);
          }
        }
        if (el.matches("a,button,[role=button],[role=tab]")) {
          const h = Math.round(r.height / s);
          const ww = Math.round(r.width / s);
          if (h < 36 || ww < 36) small.push(`${ww}x${h} ${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 20)}`);
        }
        if (r.bottom > window.innerHeight + 1 && el.children.length === 0) clipped++;
      }
      const fmt = (o) => Object.entries(o).map(([k, v]) => `${k} x${v.n} ("${v.eg}")`).join(" | ");
      const res = {};
      for (const k of Object.keys(bad)) if (Object.keys(bad[k]).length) res[k] = fmt(bad[k]);
      if (small.length) res.smallTargets = small.slice(0, 10).join(" | ");
      if (clipped) res.belowFold = clipped + " leaf elements end below the 716 px window";
      res.absoluteBoxes = [...stage.querySelectorAll("*")].filter((e) => getComputedStyle(e).position === "absolute" && e.getBoundingClientRect().width > 100).length;
      res.scrolls = document.documentElement.scrollHeight > window.innerHeight + 1;
      return res;
    });
    if (errs.length) out[tab].errors = errs.slice(0, 5);
    page.off("pageerror", onErr);
    await page.screenshot({ path: `docs/reviews/polish-2026-12-05/${ROUND}/${tab}.jpg`, type: "jpeg", quality: 72 });
  }
  return out;
}
