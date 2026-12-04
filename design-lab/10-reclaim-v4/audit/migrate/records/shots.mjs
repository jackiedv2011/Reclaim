// Screenshots of the record routes at 1512x945, DPR 1.2698. Usage: node shots.mjs <prefix> [baseUrl]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const pre = process.argv[2] ?? 'after';
const B = (process.argv[3] ?? 'http://localhost:5572/').replace(/\/?$/, '/');
const dir = new URL('.', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const shots = [
  ['payments', '#/payments'],
  ['payments-open', '#/payments?open=' ],
  ['payments-open-findings', '#/payments?open=', 'findings'],
  ['vendors', '#/vendors'],
  ['vendors-open', '#/vendors?open=sierra'],
  ['vendor-sierra', '#/vendors/sierra'],
  ['vendor-sierra-spend', '#/vendors/sierra?tab=spend'],
  ['vendor-sierra-pay', '#/vendors/sierra?pay='],
];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1.2698 });
for (const [name, r, tab] of shots) {
  let url = r;
  if (url.endsWith('open=') || url.endsWith('pay=')) {
    await p.goto(B + (url.startsWith('#/vendors') ? '#/vendors/sierra?tab=payments' : '#/payments')); await p.waitForTimeout(500);
    url += await p.evaluate(async () => {
      const m = await import('/src/data/vendors-extra.ts');
      return location.hash.includes('sierra') ? m.vendorPayments('sierra')[0].id : (m.ledger.find((x) => m.findingsForPayment(x.id).length > 1) ?? m.ledger[0]).id;
    });
  }
  await p.goto(B + url); await p.waitForTimeout(700);
  if (tab) { await p.getByRole('tab', { name: /Findings/ }).click(); await p.waitForTimeout(300); }
  await p.screenshot({ path: `${dir}${pre}-${name}.png` });
  console.log(name, url);
}
await b.close();
