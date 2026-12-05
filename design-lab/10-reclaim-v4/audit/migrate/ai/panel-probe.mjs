// Type combos and text colours inside the docked Ask panel (empty and with an answer), and per-route main-area combos.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const B = (process.argv[2] ?? 'http://localhost:5574/').replace(/\/?$/, '/');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1512, height: 945 } });
const probe = (sel) => p.evaluate((sel) => {
  const o = {};
  for (const e of document.querySelectorAll(`${sel} *`)) {
    const c = getComputedStyle(e); if (!e.getBoundingClientRect().width) continue;
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (e.closest('.cents')) continue;
    const k = `${c.fontSize}/${c.lineHeight}/${c.fontWeight} ${c.fontFamily.split(',')[0]}`; (o[k] ??= []).push((e.className?.baseVal ?? e.className) || e.tagName);
  }
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [...new Set(v)].slice(0, 5).join(' | ')]));
}, sel);
await p.goto(B + '#/findings'); await p.waitForTimeout(600); await p.keyboard.press('/'); await p.waitForTimeout(300);
console.log('panel, empty', await probe('.v4-askp'));
await p.keyboard.type('What was unusual about Sierra in November?'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
console.log('panel, answered', await probe('.v4-askp'));
for (const r of process.argv.slice(3)) { await p.goto(B + r); await p.waitForTimeout(600); console.log(r, await probe('main, .v4-ins, .v4-ask, .v4-set')); }
await b.close();
