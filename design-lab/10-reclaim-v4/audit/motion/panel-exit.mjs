import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1512, height: 945 } });
await p.goto(process.argv[2] + '#/findings'); await p.waitForTimeout(1200);
await p.click('.band .mm'); await p.waitForTimeout(900);
const seen = await p.evaluate(async () => {
  document.querySelector('.v4-askp [aria-label="Close"]').click();
  const out = []; const t0 = performance.now();
  while (performance.now() - t0 < 400) {
    await new Promise(requestAnimationFrame);
    const el = document.querySelector('.v4-askp');
    out.push(el ? `${Math.round(el.getBoundingClientRect().left)} o${(+getComputedStyle(el).opacity).toFixed(2)}` : 'gone');
  }
  return out;
});
console.log('panel leaving:', seen.filter((_, i) => i % 3 === 0).join(' | '));
await b.close();
