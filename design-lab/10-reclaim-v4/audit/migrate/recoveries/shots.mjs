// Screenshots for M3's routes. Usage: node shots.mjs <prefix> [baseUrl]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const pre = process.argv[2] ?? 'after';
const B = (process.argv[3] ?? 'http://localhost:5573/').replace(/\/?$/, '/');
const out = new URL('.', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const desk = [['recoveries', '#/recoveries'], ['recoveries-all-ungrouped', '#/recoveries?tab=vendor'], ['recovery-coastline', '#/recoveries/r-coastline'],
  ['recovery-sierra', '#/recoveries/r-sierra'], ['approvals', '#/approvals'], ['approvals-decided', '#/approvals?tab=decided'], ['approvals-harbor', '#/approvals?id=a-harbor']];
const b = await chromium.launch();
const d = await b.newPage({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1.2698 });
for (const [n, r] of desk) { await d.goto(B + r); await d.waitForTimeout(600); await d.screenshot({ path: `${out}${pre}-${n}.png` }); }
const ph = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ph.goto(B + '#/approve/a-harbor'); await ph.waitForTimeout(600);
await ph.screenshot({ path: `${out}${pre}-approve-phone.png` });
await ph.screenshot({ path: `${out}${pre}-approve-phone-full.png`, fullPage: true });
const rej = ph.getByRole('button', { name: /Reject/ });
if (await rej.count()) {
  await rej.first().click(); await ph.waitForTimeout(300);
  const box = await ph.locator('.menu').first().boundingBox();
  console.log('reject menu box', JSON.stringify(box), 'viewport 390x844', box && box.x >= 0 && box.x + box.width <= 390 && box.y >= 0 ? 'ON SCREEN' : 'OFF SCREEN');
  await ph.screenshot({ path: `${out}${pre}-approve-phone-reject.png` });
}
await b.close();
