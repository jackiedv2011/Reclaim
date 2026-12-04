// Mid-morph check: freeze the sidebar highlight's slide halfway (Home -> Recoveries, Findings drawer) in light and dark,
// and confirm the label under it stays readable. node morph.mjs <base> <outDir>
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B, out] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
for (const theme of ['light', 'dark']) {
  const p = await b.newPage({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1.2698, colorScheme: theme });
  await p.goto(B + '#/home'); await p.waitForTimeout(1500);
  await p.evaluate(() => { location.hash = '#/recoveries'; });
  await p.waitForFunction(() => document.getAnimations().some((a) => a.effect?.pseudoElement === '::view-transition-group(nav-hl)'));
  await p.evaluate(() => document.getAnimations().forEach((a) => { if (a.effect?.pseudoElement) { a.pause(); a.currentTime = 110; } }));
  await p.screenshot({ path: `${out}/morph-${theme}.png`, clip: { x: 0, y: 0, width: 240, height: 300 } });
  await p.close();
}
await b.close();
