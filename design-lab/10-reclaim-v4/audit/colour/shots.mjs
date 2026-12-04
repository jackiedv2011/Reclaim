// Home with the hue layer, light and dark, full page: node shots.mjs <base> <outDir>
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B, out] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const errs = [];
for (const [name, theme] of [['home', null], ['dark-home', 'dark']]) {
  const p = await b.newPage({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1.2698 });
  p.on('pageerror', e => errs.push(name + ': ' + e.message));
  await p.goto(B + '#/home'); if (theme) await p.evaluate(t => document.documentElement.dataset.theme = t, theme);
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}/${name}.png` });
  await p.evaluate(() => document.querySelector('.main').scrollTo(0, 99999)); await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/${name}-lower.png` }); await p.close();
}
console.log('page errors:', errs.length, errs);
await b.close();
