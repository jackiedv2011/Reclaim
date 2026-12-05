// Phase 7 review: list keyboard Tab stops on a route, and check Geist Mono by canvas width.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B = 'http://localhost:5546/', route = 'findings', n = '30'] = process.argv;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(B + '#/' + route, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
const stops = [];
for (let i = 0; i < Number(n); i++) { await p.keyboard.press('Tab'); stops.push(await p.evaluate(() => { const e = document.activeElement; return `${e.tagName}${e.className ? '.' + String(e.className).split(' ')[0] : ''}:${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 16)}`; })); }
console.log(route, '=>', stops.join(' > '));
console.log('mono canvas', await p.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); const m = (f) => { c.font = f; return c.measureText('18-4410-2291 iiiWWW').width.toFixed(2); }; return { geistMono: m('12px "Geist Mono"'), monospace: m('12px monospace'), consolas: m('12px Consolas'), txnRendered: (() => { const s = document.querySelector('.txn'); if (!s) return 'n/a'; const r = document.createRange(); r.selectNodeContents(s); return r.getBoundingClientRect().width.toFixed(2) + ' for ' + s.textContent; })(), geistMonoFor12: (() => { c.font = '12px "Geist Mono"'; return c.measureText('18-4410-2291').width.toFixed(2); })(), consolasFor12: (() => { c.font = '12px Consolas'; return c.measureText('18-4410-2291').width.toFixed(2); })() }; }));
await b.close();
