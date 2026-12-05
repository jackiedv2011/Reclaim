// Measure advance widths of strings in Chromium with a given font file, for size/weight fitting against reference ink widths.
// Usage: node chromefit.mjs FONT.woff2 "text" sizes(13,14,15) weights(400,500) [letterSpacingEm=0]
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , font, text, sizes = '13,14,15', weights = '400,500', ls = '0'] = process.argv;
const b = await chromium.launch(); const p = await b.newPage();
const fu = 'data:font/woff2;base64,' + (await import('node:fs')).readFileSync(path.resolve(font)).toString('base64');
await p.setContent(`<style>@font-face{font-family:F;src:url(${fu});font-weight:100 900}body{font-family:F;font-optical-sizing:auto}</style><div id=c></div>`);
const out = await p.evaluate(async ({ text, sizes, weights, ls }) => {
  await document.fonts.load('400 14px F'); const c = document.getElementById('c'); const r = [];
  for (const s of sizes) for (const w of weights) {
    const e = document.createElement('span'); e.textContent = text;
    e.style.cssText = `font-size:${s}px;font-weight:${w};letter-spacing:${ls}em;white-space:nowrap`;
    c.appendChild(e); await document.fonts.ready; r.push(`${s}px w${w}: ${e.getBoundingClientRect().width.toFixed(1)}`); e.remove();
  }
  return r;
}, { text, sizes: sizes.split(',').map(Number), weights: weights.split(',').map(Number), ls: Number(ls) });
console.log(out.join('\n')); await b.close();
