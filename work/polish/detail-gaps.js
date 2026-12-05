// Right card of the Overview: for each exercise, the gaps between its groups (stage px) and a capture.
// Run through the Playwright MCP: browser_run_code_unsafe { filename: "work/polish/detail-gaps.js" }
async (page) => {
  await page.setViewportSize({ width: 1528, height: 716 });
  await page.goto("about:blank");
  await page.goto("http://localhost:3217/app#overview", { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(1200);
  const out = [];
  const rows = page.locator('[data-ref="plan"] [role="radio"]');
  const n = await rows.count();
  for (let i = 0; i < n; i++) {
    await rows.nth(i).click();
    await page.waitForTimeout(700);
    out.push(
      await page.evaluate(() => {
        const s = window.innerWidth / 1920;
        const pane = document.querySelector('[data-ref="detail-open"]');
        const card = document.querySelector('[data-ref="detail"]').getBoundingClientRect();
        const kids = [...pane.children].map((c) => c.getBoundingClientRect());
        const gaps = kids.slice(1).map((r, k) => Math.round((r.top - kids[k].bottom) / s));
        return { gaps, foot: Math.round((card.bottom - kids[kids.length - 1].bottom) / s), overflow: pane.scrollHeight > pane.clientHeight + 1 };
      }),
    );
    await page.screenshot({ path: `docs/reviews/polish-2026-12-05/r4/detail-${i + 1}.jpg`, type: "jpeg", quality: 72 });
  }
  return { n, out };
}
