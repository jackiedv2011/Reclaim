import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const f = process.env.F || 'Archivo';
const b = await chromium.launch(); const p = await b.newPage();
await p.setContent(`<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=${f.replace(/ /g,'+')}:wght@400..700&display=block"><span style="font-family:'${f}'">Ag</span>`);
await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready);
console.log(await p.evaluate(f => { const c = document.createElement('canvas').getContext('2d'); c.font = `400 1000px '${f}'`; const m = c.measureText('Hxg'); return {A: m.fontBoundingBoxAscent/1000, D: m.fontBoundingBoxDescent/1000}; }, f));
await b.close();
