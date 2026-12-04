// Ledger inks across the app: node rollout.mjs <base> <outDir>
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B, out] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const errs = [];
const R = [['findings', '#/findings'], ['vendors', '#/vendors'], ['vendor-page', '#/vendors/sierra'], ['payments', '#/payments?pay=p-1'],
  ['recoveries', '#/recoveries'], ['recovery-page', '#/recoveries/r-sierra'], ['approvals', '#/approvals?id=a-harbor'], ['insights', '#/insights'],
  ['dark-findings', '#/findings', 'dark'], ['dark-insights', '#/insights', 'dark']];
for (const [name, route, theme] of R) {
  const p = await b.newPage({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1.2698 });
  p.on('pageerror', e => errs.push(name + ': ' + e.message));
  await p.goto(B + route); if (theme) await p.evaluate(t => document.documentElement.dataset.theme = t, theme);
  await p.waitForTimeout(1000); await p.screenshot({ path: `${out}/${name}.png` }); await p.close();
}
console.log('page errors:', errs.length, errs);
await b.close();
