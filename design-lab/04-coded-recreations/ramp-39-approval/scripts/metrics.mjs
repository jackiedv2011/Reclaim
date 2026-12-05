// Prints x-height and cap height (em) of Google fonts via canvas, for comparing against measured reference ratios.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const FONTS = process.env.FONTS.split(',');
const fam = FONTS.map(f => 'family=' + f.trim().replace(/ /g, '+') + ':wght@300..700').join('&');
const b = await chromium.launch(); const p = await b.newPage();
await p.setContent(`<link rel=stylesheet href="https://fonts.googleapis.com/css2?${fam}&display=block">` + FONTS.map(f => `<span style="font-family:'${f}'">Ag</span>`).join(''));
await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready);
console.log(await p.evaluate(F => { const c = document.createElement('canvas').getContext('2d'); return F.map(f => { c.font = `400 100px '${f}'`; const x = c.measureText('x').actualBoundingBoxAscent, H = c.measureText('H').actualBoundingBoxAscent, d = c.measureText('d').actualBoundingBoxAscent; return `${f.padEnd(18)} x ${(x/100).toFixed(3)} H ${(H/100).toFixed(3)} asc ${(d/100).toFixed(3)} x/asc ${(x/d).toFixed(3)}`; }).join('\n'); }, FONTS));
await b.close();
