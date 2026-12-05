// For one font, prints the CSS size that matches each reference ink width (img px) at each weight. Usage: node sizefit.mjs "Font" [weights]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const SCALE = 1920 / 1512;
const font = process.argv[2] || 'Geist'; const weights = (process.argv[3] || '400,500,600').split(',').map(Number);
const S = [
  ['body: Not smoking \u2014 smoking remains the leading cause of preventable death and harms nearly every', 882],
  ['h3: The American Heart Association\u2019s framework: Life\u2019s Essential 8', 552],
  ['h3: Additional habits with growing support', 343],
  ['h3: Bottom line', 99],
  ['title: Habits Linked to Longer Healthier Life', 306],
  ['badge: Health & Wellness', 128],
  ['nav: Computer', 80], ['nav: Spaces', 59], ['nav: Artifacts', 69], ['nav: Customize', 85], ['nav: History', 56], ['nav: New', 34],
  ['side: Add your team', 117],
  ['rail: Sources', 65], ['rail: Usage', 50], ['rail: 35s', 29], ['rail: 20', 19],
  ['foot: 20 sources', 135],
  ['comp: Type a command...', 172], ['comp: Computer', 126 - 0],
  ['share: Share', 0],
];
const b = await chromium.launch(); const p = await b.newPage();
await p.setContent(`<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=${font.replace(/ /g, '+')}:wght@300..700&display=block"><span style="font-family:'${font}'">x</span>`);
await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready);
const out = await p.evaluate(({ S, font, weights, SCALE }) => { const c = document.createElement('canvas').getContext('2d');
  return S.map(([t, w]) => { const s = t.slice(t.indexOf(': ') + 2); return t.slice(0, t.indexOf(':')).padEnd(6) + ' ' + s.slice(0, 28).padEnd(28) + weights.map(W => { c.font = `${W} 100px '${font}'`; const m = c.measureText(s); return ` w${W}:${(w / SCALE / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * 100).toFixed(2)}`; }).join(''); }).join('\n'); }, { S, font, weights, SCALE });
console.log(out); await b.close();
