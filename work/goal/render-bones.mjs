// Capture each zone's bone close-up from /dev/render-knee with a transparent background.
// Usage: node render-bones.mjs <outDir>   (writes <zone>-raw.png)
import { chromium } from 'playwright';
import path from 'node:path';
const out = process.argv[2];
const browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 900, height: 500 }, deviceScaleFactor: 2 });
await page.goto('http://localhost:3217/dev/render-knee', { waitUntil: 'load' });
await page.addStyleTag({ content: 'html,body{background:transparent!important} nextjs-portal{display:none!important}' });
await page.waitForTimeout(7000);
for (const z of ['genunchi', 'umar', 'spate']) {
  await page.locator(`[data-testid=${z}]`).screenshot({ path: path.join(out, `${z}-raw.png`), omitBackground: true });
  console.log('saved', z);
}
await browser.close();
