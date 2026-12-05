// Prints getBoundingClientRect (CSS and device px) for selectors. Usage: node boxes.mjs <html> <w> <h> <dpr> <sel1> [sel2...]
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , f, w, h, d, ...sels] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +d });
await p.goto(pathToFileURL(path.resolve(f)).href, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
for (const s of sels) console.log(s, JSON.stringify(await p.evaluate(([s, d]) => [...document.querySelectorAll(s)].slice(0, 3).map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(v => `${+v.toFixed(3)}(${+(v * d).toFixed(2)})`).join(' '); }), [s, +d])));
await b.close();
