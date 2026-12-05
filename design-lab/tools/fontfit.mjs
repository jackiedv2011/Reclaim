// Fits free Google Fonts to measured ink widths: for each font and string, the font-size whose canvas ink width matches the reference.
// A good stand-in gives the same implied size for every string of one style (low spread) and a matching cap height.
// Usage: node tools/fontfit.mjs spec.json   spec = {"weight":400,"fonts":["Inter",...],"samples":[{"text":"Home","ink_w_css":36.75,"cap_css":10.5,"group":"nav"}]}
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');

const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const fam = spec.fonts.map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500`).join('&');
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fam}&display=block">`, { waitUntil: 'networkidle' });
const res = await page.evaluate(async (spec) => {
  const out = {};
  for (const f of spec.fonts) {
    await document.fonts.load(`${spec.weight} 20px "${f}"`, 'Hag0');
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${spec.weight} 100px "${f}"`;
    const cap = ctx.measureText('H').actualBoundingBoxAscent / 100;
    const xh = ctx.measureText('x').actualBoundingBoxAscent / 100;
    out[f] = { loaded: document.fonts.check(`${spec.weight} 20px "${f}"`), cap, xh, rows: [] };
    for (const s of spec.samples) {
      const m = ctx.measureText(s.text);
      const w100 = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const size = (s.ink_w_css / w100) * 100;
      out[f].rows.push({ text: s.text, group: s.group, size, cap_pred: s.cap_css ? cap * size : null, cap_ref: s.cap_css || null });
    }
  }
  return out;
}, spec);
for (const [f, r] of Object.entries(res)) {
  const groups = {};
  for (const row of r.rows) (groups[row.group] ||= []).push(row);
  const parts = Object.entries(groups).map(([g, rows]) => {
    const s = rows.map((x) => x.size);
    const mean = s.reduce((a, b) => a + b, 0) / s.length;
    const spread = Math.max(...s) - Math.min(...s);
    const capErr = rows.filter((x) => x.cap_ref).map((x) => x.cap_pred - x.cap_ref);
    const ce = capErr.length ? (capErr.reduce((a, b) => a + b, 0) / capErr.length).toFixed(2) : '-';
    return `${g}: size ${mean.toFixed(2)} spread ${spread.toFixed(2)} capErr ${ce}`;
  });
  console.log(`${f.padEnd(20)} ${r.loaded ? '' : '(NOT LOADED) '}cap/em ${r.cap.toFixed(3)} x/cap ${(r.xh / r.cap).toFixed(3)} | ${parts.join(' | ')}`);
}
await browser.close();
