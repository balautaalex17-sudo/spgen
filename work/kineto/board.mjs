// Kineto reference board (1601+): writes docs/reviews/kineto-2026-12-05/index.html, serves it over local http,
// and captures it in parts (1100 CSS px wide) into docs/reviews/kineto-2026-12-05/board/.
// Captions were written from the images themselves (checked 2026-12-05), not from the scouts' notes.
// Usage: node work/kineto/board.mjs
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { extname, join, resolve } from "node:path";
const require = createRequire(new URL("../meeting-check/package.json", import.meta.url));
const { chromium } = require("playwright");

const DIR = resolve("docs/reviews/kineto-2026-12-05");
const refs = Object.fromEntries(
  ["a.json", "b.json"].flatMap((f) => JSON.parse(readFileSync(join(DIR, "refs", f), "utf8")).map((r) => [r.id, r])),
);

const DRIB = "concept on Dribbble";
const PIN = "Pinterest, designer unknown";
const REAL = "real product, from its help center";
const OVERVIEW = [
  [1601, "a-04", DRIB, "Lumen clinic overview. Pill tabs at the top, big numbers with small lime marks, today's appointments table and a \"Needs attention\" list of patients. Closest colours to Lobby (near-white, one lime-yellow). Its AI assistant card would go."],
  [1602, "a-02", DRIB, "Kinetra \"Recovery Overview\". Pill top bar like Lobby's, a row of patient groups (knee, shoulder, spine) with counts, average pain score line, today's sessions with times and status. Mint; the AI chat column would go."],
  [1603, "a-05", DRIB, "HealthyPenguin, built as statistics on one therapist's patients: four numbers (patients, weekly sessions, session length, a percentage), a progress line chart, weekly sessions bars, upcoming appointments, recent patients marked improving / stable / concerning."],
  [1604, "a-06", DRIB, "Lably. Greeting, four numbers, then a \"Requiring review\" row of patient cards (name, the value that flagged them), recent activity on the right, results chart below. Light green, calm."],
  [1605, "a-01", DRIB, "Movra physio dashboard: four numbers (active patients, reporting lower pain, for review, sessions done), one patient card with a body figure and pain 7/10, a month schedule, patients list. Same product your Overview pick 604 copied."],
  [1606, "a-07", DRIB, "Kinroot, one patient on one screen: plan phase, each exercise with adherence blocks, pain 3/10 line, knee angle +40°, a flare-up alert, upcoming sessions. Better as the patient page than as the overview of everyone."],
  [1607, "b-01", REAL, "Everfit Check-in Dashboard (shipped). Seven counts (at risk, needs attention, on track, program ending...), then clients grouped under \"Need review\", each with one plain sentence: \"was on track ... but is now at risk\", \"Draft a reach out\"."],
  [1608, "b-12", REAL, "Healthie provider home (shipped). \"Good afternoon, Melanie\", today's appointments as time blocks with Confirm, tasks beside them. Navy rail and blue; the useful part is the day's sessions as the home."],
];
const PATIENTS = [
  [1611, "a-12", DRIB, "RxFlow patient directory: four numbers, filter tabs (requires review, new this month, follow-up due, high risk), the list (name, age, conditions, risk) and the picked patient's detail open on the right in the same screen."],
  [1612, "a-11", DRIB, "Mediva patient list: tabs with counts, a plain table (name, ID, status, last visit, phone, gender, age), filters, export and one \"New patient\" button. The cleanest table."],
  [1613, "a-14", DRIB, "Clients list in a Linear-like shell: dense rows with a sub-line, a status chip, a progress bar with %, due date. Shows how a long list stays calm."],
  [1614, "a-15", PIN, "Relay customers: four numbers above the table, tabs (all, VIP, new, at risk), rows with initials, last contact, satisfaction as a dot plus a word, status."],
  [1615, "a-13", DRIB, "WellNest patients: rows with a score, status (active care, monitoring, completed), next session, risk, last journal entry. A presentation collage with floating alert cards: copy only the table."],
  [1616, "a-17", DRIB, "Followthru coach clients (dark, cropped): \"sorted by who needs you first\", one stacked bar (on track, needs attention, at risk, waiting), each client's goal with progress, health word, next session."],
  [1617, "b-03", REAL, "Everfit All Clients (shipped): left list with counts (connected, pending, waiting activation, need programming), filters, columns for last activity and training share. The orange ring is the help article's mark."],
  [1618, "b-09", REAL, "Healthie Clients (shipped): tabs (active, archived, groups), table with provider, contact and a Next appointment column (\"Book an appointment\" when empty)."],
  [1619, "b-08", REAL, "TrueCoach clients (shipped, dated look): compliance % columns, and a new client \"Invitation pending\" with a popover: Copy invite link, Resend invitation. The closest real pattern to giving a patient your code."],
  [1620, "a-19", PIN, "Invite panel (cropped): copy a link or scan a QR to open the app, invite by email, and each invite's state (sent, accepted). A model for the PIN card on Pacienți."],
  [1621, "b-10", REAL, "Healthie Add Client (shipped): two tabs, Create client account or Share invite link, and \"What's going to happen\" in numbered steps. The red box is the help article's mark."],
];
const MOCKS = [
  [1501, "1501-calendar-week", "Calendar by week and hour, the Plan tab's twin: today's session dark, the next one on the right with \"Trimite linkul participanților\"."],
  [1502, "1502-calendar-month", "Calendar by month: every session with its hour and seats; the right card lists the six booked patients above the send-link button."],
  [1503, "1503-meet-list", "Meet as the patient Meet tab's twin: the month's sessions, today's with \"Pornește ședința\", the others with \"Trimite linkul\"; the one fixed link at the top."],
  [1504, "1504-meet-started", "After \"Pornește ședința\": who joined (camera skeleton), who is checking the camera, who only got the invite; the invite as patients see it."],
  [1505, "1505-chat", "Chat, the other side of the patient's Help: inbox with unread marks, the thread (your replies yellow), the patient's facts on the right."],
  [1506, "1506-patient-pin", "Patient side: Meet before linking asks for the therapist's 6-digit code."],
  [1507, "1507-patient-invite", "Patient side: when Irina starts, an invite floats over Meet and the booked row turns into \"Intră acum\"."],
];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const refCard = ([n, id, kind, text]) => {
  const r = refs[id];
  return `<figure class="c"><a href="refs/${encodeURI(r.file)}"><img src="refs/${encodeURI(r.file)}" alt=""></a>
    <figcaption><b>${n}</b> ${esc(text)}<span class="src">${kind} · <a href="${esc(r.page_url)}">${esc(new URL(r.page_url).host)}</a></span></figcaption></figure>`;
};
const parts = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));
const section = (title, sub, list, key) =>
  parts(list, 4).map((p, i) => `<section class="part" data-part="${key}-${i + 1}"><h2>${title}${i ? ` (${i + 1})` : ""}</h2>${i ? "" : `<p class="sub">${sub}</p>`}<div class="g">${p.map(refCard).join("")}</div></section>`).join("");
const html = `<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>Kineto refs 2026-12-05</title><style>
  body{margin:0;background:#f4f3f4;font:15px/1.45 "Instrument Sans",system-ui,sans-serif;color:#15191c}
  .part{width:1100px;box-sizing:border-box;padding:28px 28px 32px;background:#f9f7f8}
  h1{margin:0 0 6px;font-size:30px} h2{margin:0 0 4px;font-size:24px} .sub{margin:0 0 18px;color:#56595d}
  .g{display:grid;grid-template-columns:1fr 1fr;gap:20px} .c{margin:0;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 1px 3px rgb(20 24 28/.05),0 8px 20px -10px rgb(20 24 28/.15)}
  .c img{display:block;width:100%;height:330px;object-fit:contain;background:#eceaeb}
  figcaption{padding:12px 16px 16px} figcaption b{font-size:18px;margin-right:4px} .src{display:block;margin-top:6px;font-size:13px;color:#56595d}
  .src a{color:#56595d} .mock img{height:auto}
</style></head><body>
<section class="part"><h1>Kineto: Overview și Pacienți, referințe 1601-1621</h1><p class="sub">Alege câte una (sau două) pentru Overview și pentru Pacienți; din ele fac mock-urile 1701+. Machetele 1501-1507 (Calendar, Meet, Chat, partea pacientului) sunt trimise separat, ca ecrane întregi. Nicio referință nu arată un cod sau PIN de terapeut: 1619-1621 sunt cele mai apropiate (link de invitație). Lăsate deoparte după ce le-am văzut: Movexa (poze stock, portocaliu), un formular lung de pacient nou, ecrane de 1-2 rânduri din Physitrack și Cliniko, capturi adnotate din articole de ajutor.</p></section>
${section("Overview", "Pagina de start a kinetoterapeutului: toți pacienții dintr-o privire.", OVERVIEW, "overview")}
${section("Pacienți", "Lista pacienților (nume, prenume, vârstă, diagnostic) și cum dai codul tău unui pacient nou.", PATIENTS, "patients")}
<section class="part" data-part="mocks"><h2>Machete 1501-1507</h2><div class="g">${MOCKS.map(([n, f, t]) => `<figure class="c mock"><img src="mocks/${f}.jpg" alt=""><figcaption><b>${n}</b> ${esc(t)}</figcaption></figure>`).join("")}</div></section>
</body></html>`;
writeFileSync(join(DIR, "index.html"), html);

// Serve the folder over http (the browser pane opens local html as data: URLs, which breaks relative images).
const types = { ".html": "text/html; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
const server = createServer((req, res) => {
  const p = join(DIR, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!p.startsWith(DIR) || !existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(p)] ?? "application/octet-stream" }).end(readFileSync(p.endsWith("/") || p === DIR ? join(DIR, "index.html") : p));
}).listen(3291);

mkdirSync(join(DIR, "board"), { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 1.5 });
await page.goto("http://localhost:3291/index.html", { waitUntil: "load" });
await page.waitForTimeout(1500);
const keys = await page.$$eval("[data-part]", (els) => els.map((e) => e.dataset.part).filter((k) => k !== "mocks"));
let i = 0;
for (const k of keys) {
  i++;
  // Each part gets the board's heading on top so it reads alone.
  await page.locator(`[data-part="${k}"]`).screenshot({ path: join(DIR, "board", `part-${i}-${k}.jpg`), type: "jpeg", quality: 84 });
  console.log("part", i, k);
}
await browser.close();
server.close();
