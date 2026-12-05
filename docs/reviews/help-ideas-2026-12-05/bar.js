// The patient top bar from today/top-bar.tsx (1920 stage px), Help open. Plus a tiny lucide icon helper for the mocks.
const ACTIVE = document.documentElement.dataset.tab || "Help";
const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  clip: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  bag: '<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.1 6.04h17.8"/><path d="M3.4 5.53A2 2 0 0 0 3 6.73V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.73a2 2 0 0 0-.4-1.2l-1.8-2.4A2 2 0 0 0 17.2 2H6.8a2 2 0 0 0-1.6.8z"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  video: '<path d="m16 13 5.22 3.48a.5.5 0 0 0 .78-.42V7.87a.5.5 0 0 0-.75-.43L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  person: '<circle cx="12" cy="5" r="1"/><path d="m9 20 3-6 3 6"/><path d="m6 8 6 2 6-2"/><path d="M12 10v4"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3" fill="currentColor" stroke="none"/>',
  msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
};
function ic(name, size = 20, sw = 1.7) {
  return `<svg class="i" viewBox="0 0 24 24" style="width:${size}px;height:${size}px;stroke-width:${sw}">${ICONS[name]}</svg>`;
}
(function bar() {
  const tabs = [["grid", "Overview", 612], ["clip", "Plan", 793], ["bag", "Marketplace", 970], ["help", "Help", 1143], ["video", "Meet", 1296]];
  const h = document.createElement("header");
  h.style.cssText = "position:absolute;left:0;top:0;width:1920px;height:87px;background:#fff;border-bottom:1px solid var(--hair);box-shadow:0 6px 18px -12px rgb(20 24 28 / 0.10);z-index:30";
  h.innerHTML =
    `<div class="abs" style="left:60px;top:21px;display:flex;align-items:center;gap:18px"><span style="display:grid;place-items:center;width:44px;height:44px;border-radius:999px;background:var(--yellow);box-shadow:var(--sh-control)">${ic("person", 24, 1.9)}</span><span style="font-size:27px;font-weight:600;letter-spacing:-0.02em">lobby</span></div>` +
    tabs.map(([i, l, cx]) => `<div class="abs" style="left:${cx}px;top:19px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;height:48px;padding:0 20px;border-radius:999px;font-size:18px;white-space:nowrap;color:${l === ACTIVE ? "var(--ink)" : "#4a4f53"};font-weight:${l === ACTIVE ? 500 : 400};background:${l === ACTIVE ? "var(--navOn)" : "transparent"}">${ic(i, 23, 1.6)}${l}</div>`).join("") +
    `<div class="abs" style="left:1632px;top:17px;width:236px;height:52px;display:flex;align-items:center;gap:14px"><span style="display:grid;place-items:center;width:52px;height:52px;border-radius:999px;background:var(--dark);color:#fff;font-weight:700;font-size:18px;box-shadow:var(--sh-dark)">AP</span><span><span style="display:block;font-size:15px;color:var(--mute)">Bună ziua,</span><span style="display:block;font-size:20px;font-weight:600">Andrei Popa</span></span><span style="margin-left:auto">${ic("chev", 24, 2.1)}</span></div>`;
  document.body.prepend(h);
})();
