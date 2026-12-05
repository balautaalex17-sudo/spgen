// Creative takes on the Marketplace body, injected into the live page (the app is unchanged) and captured.
// Run through the Playwright MCP: browser_run_code_unsafe { filename: "work/polish/market-ideas.js" }
// Coordinates are the body column's own (stage px of the picture; the column wrapper moves them on screen).
async (shared) => {
  const page = await shared.context().newPage();
  await page.setViewportSize({ width: 1534, height: 716 });
  const out = [];
  for (const idea of ["1301-zones", "1302-wired", "1303-products"]) {
    await page.goto("about:blank");
    await page.goto("http://localhost:3217/app#marketplace", { waitUntil: "networkidle", timeout: 120000 });
    await page.waitForSelector('[data-ref="market-area"]');
    await page.waitForTimeout(1500);
    await page.evaluate(async (idea) => {
      const img = document.querySelector('[data-ref="market-area"] img[src*="body-01"]');
      const col = img.parentElement;
      await img.decode().catch(() => {});
      const H = 804, W = Math.round((H * img.naturalWidth) / img.naturalHeight), L = 694, T0 = 103;
      const add = (html) => col.insertAdjacentHTML("beforeend", html);
      const css = document.createElement("style");
      css.textContent = `
        @keyframes m-pulse { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
        @keyframes m-ring { 0% { transform: scale(.6); opacity: .9 } 100% { transform: scale(1.8); opacity: 0 } }
        @keyframes m-dash { to { stroke-dashoffset: -24 } }
        @keyframes m-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }`;
      document.head.append(css);
      const mask = (m, extra) =>
        `<div style="position:absolute;left:${L}px;top:${T0}px;width:${W}px;height:${H}px;pointer-events:none;-webkit-mask-image:url(/renders/body-turn/mask-${m}-01.webp);mask-image:url(/renders/body-turn/mask-${m}-01.webp);-webkit-mask-size:100% 100%;mask-size:100% 100%;${extra}"></div>`;
      const colourOnly = (m, extra) =>
        `<img src="${img.src}" style="position:absolute;left:${L}px;top:${T0}px;width:${W}px;height:${H}px;pointer-events:none;-webkit-mask-image:url(/renders/body-turn/mask-${m}-01.webp);mask-image:url(/renders/body-turn/mask-${m}-01.webp);-webkit-mask-size:100% 100%;mask-size:100% 100%;filter:saturate(1.45) contrast(1.12) brightness(.9);${extra}">`;
      const greyBody = () => (img.style.filter = "grayscale(1) brightness(1.3) contrast(0.92)");
      const hideSpot = () => document.querySelector('[data-ref="spot"]').style.setProperty("display", "none");
      // Items: [name, spot, at, owned, picked]
      const ITEMS = [
        ["Rolă de masaj", "Coapsa din față", [838, 571], false, true, "roller"],
        ["Pernă de echilibru", "Glezna", [836, 790], false, false, "cushion"],
        ["Bandă elastică", "Genunchiul", [838, 660], true, false, "band5"],
        ["Saltea", "Sub tine", [842, 828], true, false, "mat"],
      ];
      const YEL = "#fcf23b", GRN = "#4caf6a", INK = "#15191c";
      const colourOf = (it) => (it[4] ? YEL : it[3] ? GRN : INK);

      if (idea === "1301-zones") {
        // Grey body; the picked item's muscles in their real colour, owned items' zones washed green, the
        // missing one outlined in a soft yellow; a small key under the feet.
        greyBody();
        add(colourOnly("quadriceps_r", ""));
        add(mask("knee", `background:${GRN};opacity:.55;mix-blend-mode:multiply`));
        add(mask("calf_r", `background:${YEL};opacity:.55;mix-blend-mode:multiply;animation:m-pulse 2.4s ease-in-out infinite`));
        add(`<div style="position:absolute;left:${L + W / 2}px;top:${T0 + H - 44}px;transform:translateX(-50%);display:flex;gap:18px;white-space:nowrap;font-size:15px;color:#3a3c40">
          <span style="display:flex;align-items:center;gap:7px"><i style="width:12px;height:12px;border-radius:50%;background:#c0392b"></i>lucrează rola</span>
          <span style="display:flex;align-items:center;gap:7px"><i style="width:12px;height:12px;border-radius:50%;background:${YEL};box-shadow:inset 0 0 0 1.5px ${INK}"></i>îți lipsește</span>
          <span style="display:flex;align-items:center;gap:7px"><i style="width:12px;height:12px;border-radius:50%;background:${GRN}"></i>ai deja</span></div>`);
      }

      if (idea === "1302-wired") {
        // Every list card wired to its place on the body: a curved line from the card's edge to a dot, the picked
        // one in yellow and moving, owned ones green, missing ones ink. The body keeps its colours.
        hideSpot();
        const cardY = [343, 472, 601, 729];
        let svg = `<svg width="2000" height="1000" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="none">`;
        ITEMS.forEach((it, i) => {
          const x0 = 585 - 53 - 44 + 6, y0 = cardY[i] + 54, [x1, y1] = it[2];
          const c = colourOf(it);
          const mx = (x0 + x1) / 2;
          svg += `<path d="M${x0} ${y0} C ${mx} ${y0}, ${mx} ${y1}, ${x1 - 14} ${y1}" stroke="${it[4] ? "#e9d70a" : c}" stroke-opacity="${it[4] ? 1 : 0.35}" stroke-width="${it[4] ? 3 : 2}" stroke-linecap="round" ${it[4] ? 'stroke-dasharray="6 6" style="animation:m-dash .8s linear infinite"' : ""}/>`;
        });
        svg += `</svg>`;
        add(svg);
        ITEMS.forEach((it) => {
          const [x, y] = it[2], c = colourOf(it);
          add(`<span style="position:absolute;left:${x - 11}px;top:${y - 11}px;width:22px;height:22px;border-radius:50%;background:${c};box-shadow:0 0 0 4px #fff, 0 2px 6px rgb(0 0 0 / .25)"></span>`);
          if (it[4]) add(`<span style="position:absolute;left:${x - 11}px;top:${y - 11}px;width:22px;height:22px;border-radius:50%;border:3px solid ${YEL};animation:m-ring 1.8s ease-out infinite"></span>`);
        });
      }

      if (idea === "1303-products") {
        // Grey body with the picked item's muscles in colour; each item's product floats beside its place in a
        // white bubble (picked: big, yellow ring; owned: green tick), tied to the body with a short line.
        greyBody();
        hideSpot();
        add(colourOnly("quadriceps_r", ""));
        const side = [-1, 1, 1, -1];
        ITEMS.forEach((it, i) => {
          const [x, y] = it[2];
          const big = it[4];
          const r = big ? 62 : 44;
          const bx = x + side[i] * (big ? 220 : 190), by = y - (big ? 20 : 10) - (i === 3 ? 30 : 0);
          add(`<svg width="2000" height="1000" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none" fill="none"><path d="M${x} ${y} L ${bx - side[i] * r} ${by}" stroke="${big ? "#e9d70a" : "rgb(21 25 28 / .25)"}" stroke-width="${big ? 2.5 : 1.5}" stroke-dasharray="${big ? "0" : "3 5"}"/><circle cx="${x}" cy="${y}" r="6" fill="${colourOf(it)}" stroke="#fff" stroke-width="3"/></svg>`);
          add(`<div style="position:absolute;left:${bx - r}px;top:${by - r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:${big ? `0 0 0 4px ${YEL}, 0 10px 24px -8px rgb(160 140 0 / .45)` : "0 6px 16px -6px rgb(0 0 0 / .25), inset 0 0 0 1px #eeedee"};animation:m-float ${3 + i * 0.4}s ease-in-out infinite">
            <img src="/products/${it[5]}.png" style="width:${r * 1.35}px;height:${r * 1.35}px;object-fit:contain">
            ${it[3] ? `<span style="position:absolute;right:-2px;top:-2px;width:24px;height:24px;border-radius:50%;background:${GRN};color:#fff;display:grid;place-items:center;font-size:14px;font-weight:700;box-shadow:0 0 0 3px #fff">✓</span>` : ""}
          </div>`);
        });
      }
    }, idea);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `docs/reviews/polish-2026-12-05/market-ideas/${idea}.jpg`, type: "jpeg", quality: 82 });
    out.push(idea);
  }
  await page.close();
  return out;
}
