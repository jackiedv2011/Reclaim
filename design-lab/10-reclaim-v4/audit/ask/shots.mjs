// Claude-style Ask: node shots.mjs <base> <outDir>
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B, out] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const errs = [];
const R = [['new', '#/ask'], ['thread', '#/ask?t=q-sierra-november'], ['plan', '#/ask?t=q-returned'], ['input', '#/ask?t=q-sierra-note'],
  ['dark-new', '#/ask', 'dark'], ['dark-thread', '#/ask?t=q-sierra-november', 'dark']];
for (const [name, route, theme] of R) {
  const p = await b.newPage({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1.2698 });
  p.on('pageerror', e => errs.push(name + ': ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(name + ' console: ' + m.text()); });
  await p.goto(B + route); if (theme) await p.evaluate(t => document.documentElement.dataset.theme = t, theme);
  await p.waitForTimeout(1000); await p.screenshot({ path: `${out}/${name}.png` }); await p.close();
}
console.log('errors:', errs.length, errs.slice(0, 6));
await b.close();
