// Dark-mode contrast of every primary button (and its hover) on the routes that show one. Usage: node contrast.mjs [baseUrl]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const B = (process.argv[2] ?? 'http://localhost:5581/').replace(/\/?$/, '/');
const routes = ['#/home', '#/recoveries/r-coastline', '#/recoveries/r-bayview', '#/vendors/sierra', '#/approvals?id=a-harbor', '#/ask?t=q-sierra-november',
  '#/ask?t=q-returned&state=plan', '#/findings?open=f-nl-dup', '#/approve/a-harbor', '#/system'];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1512, height: 945 } });
const lum = (c) => { const [r, g, bl] = c.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
const ratio = (a, c) => { const [x, y] = [lum(a), lum(c)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
let worst = 99, n = 0;
for (const r of routes) {
  await p.goto(B + r); await p.evaluate(() => (document.documentElement.dataset.theme = 'dark')); await p.waitForTimeout(500);
  const btns = await p.locator('.btn.primary:not(:disabled)').all();
  for (const el of btns) {
    if (!(await el.isVisible())) continue;
    const s = await el.evaluate((e) => { const c = getComputedStyle(e); return [c.backgroundColor, c.color, e.textContent.trim()]; });
    await el.hover(); await p.waitForTimeout(120);
    const h = await el.evaluate((e) => getComputedStyle(e).backgroundColor);
    const a = ratio(s[0], s[1]), hv = ratio(h, s[1]); worst = Math.min(worst, a, hv); n++;
    console.log(`${r}  "${s[2]}"  ${s[0]} on ${s[1]}: ${a.toFixed(2)}:1, hover ${h}: ${hv.toFixed(2)}:1`);
    await p.mouse.move(0, 0);
  }
}
console.log(`${n} dark primaries, worst ${worst.toFixed(2)}:1 ${worst >= 4.5 ? 'PASS' : 'FAIL'}`);
await b.close();
