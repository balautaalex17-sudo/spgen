import { createRequire } from "node:module";
const require = createRequire("C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/meeting-check/package.json");
const { chromium } = require("playwright");
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage();
for (const u of process.argv.slice(2)) {
  try{await p.goto(u,{waitUntil:"load",timeout:30000});}catch(e){console.log("E",e.message.slice(0,80))}
  await p.waitForTimeout(3000);
  console.log(u, await p.title(), (await p.evaluate(()=>[...document.images].map(i=>i.naturalWidth+"x"+i.naturalHeight+" "+i.src.slice(0,110)))).join("\n"));
}
await b.close();
