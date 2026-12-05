// Phase 7 review: screenshot the command palette with a query.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B = 'http://localhost:5546/', out = '.'] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await p.goto(B + '#/home', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
await p.keyboard.press('Control+k'); await p.waitForTimeout(200); await p.keyboard.type('sierra'); await p.waitForTimeout(300);
await p.screenshot({ path: out + '/palette.png' });
console.log(await p.evaluate(() => document.querySelector('.palette, [role=dialog]')?.innerText.replace(/\s+/g, ' ').slice(0, 400)));
await b.close();
