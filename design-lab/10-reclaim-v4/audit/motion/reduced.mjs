// Reduced motion: figures are final at once, no element is mid-blur, no view transition. node reduced.mjs <base>
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const b = await chromium.launch();
const p = await b.newPage({ reducedMotion: 'reduce' });
await p.goto(process.argv[2] + '#/home'); await p.waitForSelector('.h-bal-fig'); await p.waitForTimeout(50);
const r = await p.evaluate(async () => {
  const fig = document.querySelector('.h-bal-fig').textContent;
  const blurred = [...document.querySelectorAll('.main *')].filter((e) => getComputedStyle(e).filter.includes('blur')).length;
  location.hash = '#/findings'; await new Promise((r) => setTimeout(r, 30));
  const vt = document.getAnimations().some((a) => a.effect?.pseudoElement?.includes('view-transition'));
  return { fig, blurred, vt };
});
const ok = r.fig !== '$0.00' && r.blurred === 0 && !r.vt;
console.log(ok ? 'ok  ' : 'FAIL', JSON.stringify(r));
await b.close();
process.exit(ok ? 0 : 1);
