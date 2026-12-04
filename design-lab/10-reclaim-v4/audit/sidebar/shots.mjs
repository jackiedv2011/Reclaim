// Sidebar pass screenshots: node shots.mjs <base> <outDir>
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B, out] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const errs = [];
const shot = async (name, route, vp, act, theme) => {
  const p = await b.newPage({ viewport: vp, deviceScaleFactor: vp.s ?? 1.2698 });
  p.on('pageerror', e => errs.push(name + ': ' + e.message));
  await p.goto(B + route); if (theme) await p.evaluate(t => document.documentElement.dataset.theme = t, theme);
  await p.waitForTimeout(1200); if (act) await act(p);
  await p.screenshot({ path: `${out}/${name}.png` }); await p.close();
};
const D = { width: 1512, height: 945 };
await shot('home', '#/home', D);
await shot('findings-drawer', '#/findings?open=f-pp-dup', D);
await shot('recovery', '#/recoveries/r-sierra', D);
await shot('approvals', '#/approvals?id=a-harbor', D);
await shot('insights', '#/insights', D);
await shot('phone', '#/approve/a-harbor', { width: 390, height: 844, s: 2 });
await shot('dark-findings', '#/findings?open=f-pp-dup', D, null, 'dark');
await shot('dark-home', '#/home', D, null, 'dark');
await shot('dark-recovery', '#/recoveries/r-sierra', D, null, 'dark');
await shot('hover', '#/findings', D, async p => { await p.locator('.nav-item').nth(3).hover(); await p.waitForTimeout(300); });
await shot('settings', '#/settings', D);
console.log('page errors:', errs.length, errs.slice(0, 5));
await b.close();
