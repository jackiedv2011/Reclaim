// Phase 7 review: render with OS dark (colorScheme) and with the tokens' data-theme="dark" forced on.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B = 'http://localhost:5546/', out = '.'] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: 'dark' });
for (const [name, r] of [['home', 'home'], ['findings-drawer', 'findings?open=f-gs-bank'], ['recovery', 'recoveries/r-sierra'], ['vendor', 'vendors/sierra'], ['settings', 'settings?tab=ai']]) {
  await p.goto(B + '#/' + r, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
  if (name === 'home') { console.log('OS dark: matchMedia', await p.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches), 'body bg', await p.evaluate(() => getComputedStyle(document.body).backgroundColor), 'data-theme', await p.evaluate(() => document.documentElement.dataset.theme ?? 'unset')); await p.screenshot({ path: `${out}/dark-os-home.png` }); }
  await p.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); await p.waitForTimeout(250);
  await p.screenshot({ path: `${out}/dark-forced-${name}.png` });
  // find elements whose background is still light in forced dark
  console.log(name, 'light-bg elements', await p.evaluate(() => { const bad = new Map(); document.querySelectorAll('body *').forEach((e) => { const c = getComputedStyle(e).backgroundColor; const m = c.match(/\d+/g); if (!m || (m[3] !== undefined && Number(m[3]) === 0)) return; const l = (Number(m[0]) + Number(m[1]) + Number(m[2])) / 3; if (l > 200) { const k = (e.className && String(e.className).split(' ')[0]) || e.tagName; bad.set(k + ' ' + c, (bad.get(k + ' ' + c) || 0) + 1); } }); return [...bad].slice(0, 12).map(([k, v]) => k + ' x' + v).join(' | ') || 'none'; }));
  console.log(name, 'dark-ink text', await p.evaluate(() => { const bad = new Map(); document.querySelectorAll('body *').forEach((e) => { if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; const c = getComputedStyle(e).color; const m = c.match(/\d+/g); const l = (Number(m[0]) + Number(m[1]) + Number(m[2])) / 3; if (l < 60) { const k = (e.className && String(e.className).split(' ')[0]) || e.tagName; bad.set(k + ' ' + c, (bad.get(k + ' ' + c) || 0) + 1); } }); return [...bad].slice(0, 10).map(([k, v]) => k + ' x' + v).join(' | ') || 'none'; }));
}
await b.close();
