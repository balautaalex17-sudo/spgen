import { createRequire } from "node:module";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const b = await chromium.launch({ channel: "msedge" });
const p = await (await b.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1.5, colorScheme: "light" })).newPage();
await p.goto("https://full-calendar-steel.vercel.app", { waitUntil: "domcontentloaded", timeout: 60000 });
await p.waitForTimeout(4000);
const btn = p.getByRole("button", { name: /month|week|day|agenda/i });
console.log(await btn.allInnerTexts());
await p.getByRole("button",{name:/Month/}).click(); await p.waitForTimeout(800); await p.getByText("Agenda",{exact:false}).first().click(); await p.waitForTimeout(2500); await p.screenshot({ path: "c-21-eventcalendar-agenda.jpg", type: "jpeg", quality: 85 });
await b.close();

