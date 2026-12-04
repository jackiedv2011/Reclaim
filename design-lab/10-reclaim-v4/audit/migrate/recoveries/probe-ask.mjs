// Type combos on a route with the Ask panel docked (as census.mjs leaves it after #/findings).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1512, height: 945 } });
await p.goto('http://localhost:5573/#/findings'); await p.waitForTimeout(600); await p.keyboard.press('/'); await p.waitForTimeout(400);
await p.goto('http://localhost:5573/' + process.argv[2]); await p.waitForTimeout(700);
console.log(JSON.stringify(await p.evaluate(() => { const o = {}; for (const e of document.querySelectorAll('body *')) {
  if (e.closest('.side,.band,.fab,.cents')) continue; const c = getComputedStyle(e); const r = e.getBoundingClientRect();
  if (!r.width || c.display === 'none' || c.visibility === 'hidden') continue;
  if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
  const k = `${c.fontSize}/${c.lineHeight}/${c.fontWeight}`; (o[k] = o[k] || []).push(`${e.className}:${e.textContent.slice(0, 24)}`); }
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.slice(0, 3)])); }), null, 1));
await b.close();
