// Fits free Google fonts to reference ink widths (img px) by canvas measureText in Chromium; prints best size and spread per font.
// Usage: node fontfit.mjs  (edit FONTS / SAMPLES below)
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const SCALE = Number(process.env.SCALE || 1.6);
const FONTS = (process.env.FONTS || 'Inter,Geist,Hanken Grotesk,Schibsted Grotesk,Host Grotesk,Instrument Sans,Figtree,Onest,Work Sans,Albert Sans,Familjen Grotesk,Public Sans,Funnel Sans,Golos Text,Archivo,Rethink Sans,Manrope,DM Sans,Bricolage Grotesque,Wix Madefor Text,Be Vietnam Pro,Plus Jakarta Sans').split(',');
const W = Number(process.env.W || 400);
const SAMPLES = JSON.parse(process.env.SAMPLES || JSON.stringify([
  ['Not smoking \u2014 smoking remains the leading cause of preventable death and harms nearly every', 882],
  ['lifespan, compressed illness (more healthy years), and lower risk of heart disease, stroke, cancer,', 881],
  ['Behaviors: healthy diet, physical activity, avoiding nicotine, healthy sleep', 663],
  ['Health factors: healthy weight, blood lipids, blood glucose, blood pressure', 678],
  ['Want me to turn this into a personalized action plan? Since you have a health connector and', 834],
  ['calendar linked, I could look at your own activity, sleep, or heart-rate data and suggest concrete,', 876],
  ['reasonably expect to reach 95 in good health. Their rough ranking of impact: strong relationships', 885],
  ['scheduled habits to focus on.', 269],
]));
const fam = FONTS.map(f => 'family=' + f.trim().replace(/ /g, '+') + ':wght@400..700').join('&');
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<link rel=stylesheet href="https://fonts.googleapis.com/css2?${fam}&display=block">` + FONTS.map(f => `<span style="font-family:'${f.trim()}';font-weight:${W}">Ag</span>`).join(''));
await page.waitForLoadState('networkidle'); await page.evaluate(() => document.fonts.ready);
const res = await page.evaluate(({ FONTS, SAMPLES, SCALE, W }) => {
  const c = document.createElement('canvas').getContext('2d');
  return FONTS.map(f => {
    c.font = `${W} 100px '${f.trim()}'`;
    const ok = document.fonts.check(`${W} 16px '${f.trim()}'`);
    const sizes = SAMPLES.map(([t, w]) => { const m = c.measureText(t); const ink = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; return (w / SCALE) / ink * 100; });
    const mean = sizes.reduce((a, b) => a + b) / sizes.length;
    const sd = Math.sqrt(sizes.reduce((a, b) => a + (b - mean) ** 2, 0) / sizes.length);
    // error in css px of each sample at size 16 (most likely design size)
    const at16 = SAMPLES.map(([t, w]) => { c.font = `${W} 16px '${f.trim()}'`; const m = c.measureText(t); return ((m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * SCALE - w).toFixed(0); });
    c.font = `${W} 100px '${f.trim()}'`;
    return { f, ok, mean: mean.toFixed(2), sdPct: (sd / mean * 100).toFixed(2), at16: at16.join(' ') };
  });
}, { FONTS, SAMPLES, SCALE, W });
res.sort((a, b) => a.sdPct - b.sdPct);
for (const r of res) console.log(r.f.padEnd(22), r.ok ? '' : 'NOT LOADED', 'size', r.mean, 'spread%', r.sdPct, ' dW@16(img):', r.at16);
await browser.close();
