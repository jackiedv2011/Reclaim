// Print bounding boxes (CSS px) of elements matching selectors in a page. Usage: node boxes.mjs FILE W H "sel1" "sel2" ...
import { createRequire } from 'node:module'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , file, w, h, ...sels] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto(pathToFileURL(path.resolve(file)).href); await p.evaluate(() => document.fonts.ready);
for (const s of sels) {
  const r = await p.$$eval(s, els => els.slice(0, 6).map(e => { const r = e.getBoundingClientRect(); return `${r.x.toFixed(1)},${r.y.toFixed(1)} ${r.width.toFixed(1)}x${r.height.toFixed(1)}`; }));
  console.log(s.padEnd(22), r.join(' | '));
}
await b.close();
