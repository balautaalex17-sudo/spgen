// Background ideas for the Overview, injected into the live page (nothing in the app changes) and captured.
// Run through the Playwright MCP: browser_run_code_unsafe { filename: "work/polish/bg-ideas.js" }
// Coordinates are in the Overview's area px (data-ref="today", 2043 x 885): body centre x 599, feet y 748.
async (shared) => {
  // Own tab: the shared test browser is also driven by other sessions.
  const page = await shared.context().newPage();
  const CX = 599;
  const ink = (a) => `rgb(21 25 28 / ${a})`;
  const css = `
    @keyframes i-pulse { 0%,100% { opacity: .35 } 50% { opacity: 1 } }
    @keyframes i-spin { to { transform: rotate(360deg) } }
    @keyframes i-breathe { 0%,100% { transform: scale(.92); opacity: .55 } 50% { transform: scale(1.06); opacity: 1 } }
    @keyframes i-sweep { from { transform: translateY(0) } to { transform: translateY(700px) } }
    @keyframes i-ghost { 0%,100% { opacity: .08 } 50% { opacity: .2 } }
    @keyframes i-needle { 0%,100% { transform: rotate(-2deg) } 50% { transform: rotate(2deg) } }
  `;
  // Angle on the arc: 0 deg at the left end, 180 at the right (a half dial over the body).
  const pt = (r, deg, cx, cy) => [cx - r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];

  const ideas = {
    // 1201: ghost turns: the same body at the turntable frames either side, faint and offset, fading in and out
    // like a slow turn trail. Filled in after load from the live frame (see GHOSTS below).
    "1201-ghosts": "GHOSTS",

    // 1202: the camera's view: viewfinder corners around the body and the 13 pose points it tracks, pulsing in turn.
    "1202-viewfinder": (() => {
      const x0 = 452, y0 = 66, x1 = 746, y1 = 780, L = 44;
      const c = (x, y, dx, dy) => `<path d="M${x} ${y + dy * L} V${y} H${x + dx * L}" stroke="${ink(0.45)}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      return `<svg width="2043" height="885" style="position:absolute;left:0;top:0">
        ${c(x0, y0, 1, 1)}${c(x1, y0, -1, 1)}${c(x0, y1, 1, -1)}${c(x1, y1, -1, -1)}
        <text x="${x0 + 4}" y="${y0 - 14}" font-size="14" fill="${ink(0.6)}">Camera te urmărește în cadru</text>
      </svg>
      <div style="position:absolute;left:${x0 + 12}px;top:${y0}px;width:${x1 - x0 - 24}px;height:${y1 - y0}px;overflow:hidden">
        <div style="position:absolute;inset-x:0;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,transparent,${ink(0.35)},transparent);animation:i-sweep 4s cubic-bezier(.45,0,.55,1) infinite alternate"></div>
      </div>`;
    })(),

    // 1203: a stage of wide floor rings around the body, with small markers orbiting slowly (the turntable, bigger).
    "1203-orbits": (() => {
      const cy = 748;
      const ring = (rx, ry, a, dash, dur, dot) => `
        <div style="position:absolute;left:${CX - rx}px;top:${cy - rx}px;width:${rx * 2}px;height:${rx * 2}px;transform:scaleY(${ry / rx})">
          <div style="width:100%;height:100%;border-radius:50%;border:1.5px ${dash ? "dashed" : "solid"} ${ink(a)};animation:i-spin ${dur}s linear infinite;position:relative">
            ${dot ? `<span style="position:absolute;left:50%;top:-6px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:${dot};box-shadow:0 0 0 2px #15191c"></span>` : ""}
          </div>
        </div>`;
      return ring(150, 20, 0.22, false, 60, "") + ring(190, 27, 0.18, true, 40, "#fcf23b") + ring(222, 33, 0.14, false, 70, "#fff");
    })(),

    // 1204: a soft glow behind the coloured muscles, breathing slowly (the body's own colour as light).
    "1204-glow": `<div style="position:absolute;left:${CX - 230}px;top:250px;width:420px;height:420px;border-radius:50%;background:radial-gradient(closest-side, rgb(214 70 60 / .22), rgb(214 70 60 / .08) 55%, transparent);animation:i-breathe 4.5s ease-in-out infinite"></div>
      <div style="position:absolute;left:${CX - 420}px;top:60px;width:840px;height:820px;border-radius:50%;background:radial-gradient(closest-side, rgb(252 242 59 / .16), transparent 70%)"></div>`,
  };

  await page.setViewportSize({ width: 1534, height: 716 });
  const out = [];
  for (const [name, html] of Object.entries(ideas)) {
    await page.goto("about:blank");
    await page.goto("http://localhost:3217/app#overview", { waitUntil: "networkidle", timeout: 120000 });
    await page.waitForTimeout(900);
    await page.locator('[data-ref="plan-2"]').click();
    await page.mouse.move(5, 700);
    await page.waitForTimeout(2600);
    await page.waitForSelector('[data-ref="today"]', { timeout: 60000 });
    out.push(name + ' @' + page.url().split('#')[1]);
    await page.evaluate(({ html, css }) => {
      const area = document.querySelector('[data-ref="today"]');
      for (const r of ["bg-scan"]) area.querySelector(`[data-ref="${r}"]`)?.remove();
      const st = document.createElement("style");
      st.textContent = css;
      document.head.append(st);
      const layer = document.createElement("div");
      layer.setAttribute("aria-hidden", "true");
      layer.style.cssText = "position:absolute;inset:0;pointer-events:none;font-family:inherit";
      if (html === "GHOSTS") {
        const img = document.querySelector('[data-ref="body"] img');
        const box = document.querySelector('[data-ref="body"]');
        const f = +img.src.match(/body-(\d+)/)[1];
        const src = (k) => img.src.replace(/body-\d+/, "body-" + String((f + k + 24) % 24).padStart(2, "0"));
        const st = box.getAttribute("style");
        html = [[-2, -70, 0], [2, 70, 1.6]].map(([k, dx, d]) =>
          `<img src="${src(k)}" style="${st};transform:translateX(${dx}px);filter:grayscale(1) brightness(1.3) contrast(.92);animation:i-ghost 3.2s ease-in-out ${d}s infinite">`).join("");
      }
      layer.innerHTML = html;
      // Behind the cards and the body: right after the dot grid.
      const grid = area.querySelector('[data-ref="bg-grid"]');
      grid.after(layer);
      // 1202's points sit over the body: move that one layer on top of the body.
      const top = layer.querySelector('svg[style*="z-index:5"]');
      if (top) {
        const over = document.createElement("div");
        over.style.cssText = "position:absolute;inset:0;pointer-events:none";
        over.append(top);
        area.append(over);
      }
    }, { html, css });
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `docs/reviews/polish-2026-12-05/bg-ideas/${name}.jpg`, type: "jpeg", quality: 82 });
  }
  await page.close();
  return out;
}
