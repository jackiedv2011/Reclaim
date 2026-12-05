// Fit check: every route at four widths. Reports horizontal overflow of the window and of the page, and screenshots each.
// node probe.mjs <base> <outDir> [widths]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B, out, ws = '1280,1024,768,390'] = process.argv;
const W = ws.split(',').map(Number);
const R = ['#/home', '#/findings', '#/findings?open=f-pp-dup', '#/findings/f-sc-unusual', '#/payments?pay=p-1', '#/vendors', '#/vendors/sierra',
  '#/recoveries', '#/recoveries/r-coastline', '#/approvals', '#/approvals?id=a-harbor', '#/insights', '#/ask', '#/ask?t=q-sierra-november', '#/settings', '#/settings?tab=plans'];
const b = await chromium.launch();
const errs = []; let bad = 0;
for (const w of W) {
  mkdirSync(`${out}/${w}`, { recursive: true });
  const p = await b.newPage({ viewport: { width: w, height: w < 500 ? 844 : 900 }, reducedMotion: 'reduce' });
  p.on('pageerror', (e) => errs.push(`${w}: ${e.message}`));
  for (const r of R) {
    await p.goto(B + r); await p.waitForTimeout(350);
    const m = await p.evaluate(() => {
      const doc = document.documentElement.scrollWidth - innerWidth;
      // anything visible whose right edge passes the window, ignoring what sits inside its own scroller
      const off = [...document.querySelectorAll('body *')].filter((e) => {
        const r = e.getBoundingClientRect(); if (!r.width || r.right <= innerWidth + 1) return false;
        for (let a = e.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return a === document.body || a === document.documentElement; }
        return true;
      }).slice(0, 3).map((e) => `${e.tagName.toLowerCase()}.${[...e.classList].join('.')}`);
      const main = document.querySelector('.main'); const mainOver = main ? main.scrollWidth - main.clientWidth : 0;
      return { doc, mainOver, off };
    });
    const ok = m.doc <= 0 && m.mainOver <= 1 && !m.off.length;
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'BAD '} ${w} ${r}${ok ? '' : `  window+${m.doc} page+${m.mainOver} ${m.off.join(' ')}`}`);
    await p.screenshot({ path: `${out}/${w}/${r.replace(/[#/?=&]+/g, '_').replace(/^_|_$/g, '') || 'root'}.png` });
  }
  await p.close();
}
console.log(`${bad} route-widths overflow; errors: ${errs.length}`, errs.slice(0, 4));
await b.close();
