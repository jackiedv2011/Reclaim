// New screens (2026-12-04): bell, account and company menus, Profile, Security, Plan & billing, Plans. node shots.mjs <base> <outDir>
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B, out] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const errs = [];
const S = [
  ['notif', '#/findings', '.band [aria-label^="Notifications"]'],
  ['account', '#/findings', '.band [aria-label^="Account"]'],
  ['company', '#/findings', '.side .switch'],
  ['profile', '#/settings?tab=profile'], ['security', '#/settings?tab=security'],
  ['billing', '#/settings?tab=plan'], ['plans', '#/settings?tab=plans'], ['billing-free', '#/settings?tab=plan&plan=free'],
  ['dark-notif', '#/home', '.band [aria-label^="Notifications"]', 'dark'], ['dark-plans', '#/settings?tab=plans', null, 'dark'],
];
for (const [name, route, click, scheme] of S) {
  const p = await b.newPage({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1.2698, colorScheme: scheme ?? 'light', reducedMotion: 'reduce' });
  p.on('pageerror', (e) => errs.push(`${name}: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(`${name} console: ${m.text()}`); });
  await p.goto(B + route); await p.waitForTimeout(700);
  if (click) { await p.click(click); await p.waitForTimeout(300); }
  await p.screenshot({ path: `${out}/${name}.png` }); await p.close();
}
console.log('errors:', errs.length, errs.slice(0, 6));
await b.close();
