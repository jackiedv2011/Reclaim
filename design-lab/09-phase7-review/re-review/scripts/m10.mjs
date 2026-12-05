// m10: with Google Fonts blocked, the QuickBooks id column renders in the self-hosted Geist Mono.
import { chromium, B, check, done, EV } from './lib.mjs';
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const blocked = [], fontReqs = [];
await ctx.route(/fonts\.(googleapis|gstatic)\.com/, (r) => { blocked.push(r.request().url()); r.abort(); });
const p = await ctx.newPage();
p.on('request', (r) => { if (/woff2?|font/.test(r.url())) fontReqs.push(r.url()); });
await p.goto(B + '#/payments', { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
const r = await p.evaluate(async () => {
  const cell = document.querySelector('.txn');
  const cs = cell ? getComputedStyle(cell) : null;
  const w = (fam) => { const c = document.createElement('canvas').getContext('2d'); c.font = `14px ${fam}`; return +c.measureText('0123456789').width.toFixed(2); };
  return {
    text: cell?.textContent, family: cs?.fontFamily, size: cs?.fontSize,
    check12: document.fonts.check('12px "Geist Mono"'),
    faces: [...document.fonts].map((f) => `${f.family} ${f.status}`).join(', '),
    // 10 digits at 14 px: Geist Mono advance 0.6 em -> 84.00; Consolas 0.55 em -> 77.00; Courier New 0.6 em -> 84.00 too, so also compare 'W' and '.'
    mono: w('"Geist Mono"'), consolas: w('Consolas'), courier: w('"Courier New"'), fallback: w('monospace'),
    glyph: (() => { const c = document.createElement('canvas').getContext('2d'); c.font = '40px "Geist Mono"'; const m = c.measureText('g'); const c2 = document.createElement('canvas').getContext('2d'); c2.font = '40px "Courier New"'; const m2 = c2.measureText('g'); return { geistDescent: +m.actualBoundingBoxDescent.toFixed(2), geistAscent: +m.actualBoundingBoxAscent.toFixed(2), courierDescent: +m2.actualBoundingBoxDescent.toFixed(2), courierAscent: +m2.actualBoundingBoxAscent.toFixed(2) }; })(),
    cellWidth: cell ? +cell.getBoundingClientRect().width.toFixed(2) : null,
  };
});
console.log(JSON.stringify(r, null, 1));
console.log('blocked requests:', blocked.length ? blocked.join(', ') : 'none attempted');
console.log('font requests:', fontReqs.join(', '));
check('m10 id column computed font is Geist Mono', /Geist Mono/.test(r.family ?? ''), `${r.text} -> ${r.family}`);
check('m10 document.fonts.check(12px "Geist Mono") true with Google blocked', r.check12 === true, r.check12);
check('m10 Geist Mono face loaded from the local file', /\/fonts\/geist-mono\.woff2/.test(fontReqs.join(' ')) && /Geist Mono loaded/.test(r.faces), r.faces);
check('m10 glyph metrics differ from the fallbacks (not Consolas/Courier)', r.mono !== r.consolas && JSON.stringify(r.glyph).length > 0 && r.glyph.geistAscent !== r.glyph.courierAscent, r);
// The rendered id itself: width with the page's font vs with the stack minus Geist Mono (what an offline fallback draws).
const adv = await p.evaluate(() => {
  const e = document.querySelector('.txn'); const rg = document.createRange(); rg.selectNodeContents(e);
  const a = +rg.getBoundingClientRect().width.toFixed(2);
  e.style.fontFamily = 'ui-monospace, monospace'; const b2 = +rg.getBoundingClientRect().width.toFixed(2); e.style.fontFamily = '';
  return { rendered: a, fallback: b2, expectedGeistMono: +(12 * 0.6 * e.textContent.length).toFixed(2) };
});
console.log('id advance', JSON.stringify(adv));
check('m10 rendered id width = Geist Mono advance (0.6 em x 12 chars at 12 px), not the fallback', Math.abs(adv.rendered - adv.expectedGeistMono) < 0.5 && Math.abs(adv.rendered - adv.fallback) > 3, adv);
const el = await p.$('.txn');
if (el) { const bb = await el.boundingBox(); await p.screenshot({ path: EV + 'm10-mono-offline.png', clip: { x: Math.max(0, bb.x - 300), y: Math.max(0, bb.y - 60), width: 900, height: 220 } }); }
await b.close(); done();
