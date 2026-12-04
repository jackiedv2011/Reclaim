// Founder notes 2026-12-04: search comes from the top and leaves properly; the page shifts gracefully when Ask docks.
// node notes.mjs <base> <outDir>: samples widths/positions per frame and records notes.webm.
import { createRequire } from 'node:module';
import { readdirSync, renameSync, mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B, out] = process.argv;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1512, height: 945 }, recordVideo: { dir: `${out}/raw2`, size: { width: 1512, height: 945 } } });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const sample = (sel, prop, ms) => p.evaluate(async ([sel, prop, ms]) => {
  const seen = []; const t0 = performance.now();
  while (performance.now() - t0 < ms) {
    await new Promise(requestAnimationFrame);
    const el = document.querySelector(sel);
    if (!el) { seen.push('gone'); continue; }
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    seen.push(prop === 'w' ? Math.round(r.width) : `${Math.round(r.left)},${Math.round(r.top)} o${(+cs.opacity).toFixed(2)}`);
  }
  return seen;
}, [sel, prop, ms]);
const pick = (a, n = 8) => a.filter((_, i) => i % Math.ceil(a.length / n) === 0).concat(a.at(-1));

await p.goto(B + '#/findings'); await p.waitForTimeout(1500);
const opening = sample('.main', 'w', 800); await p.click('.band .mm');
console.log('main width, Ask opening:', pick(await opening).join(' → '));
await p.waitForTimeout(600);
const closing = sample('.main', 'w', 800); await p.click('.v4-askp [aria-label="Close"]');
console.log('main width, Ask closing:', pick(await closing).join(' → '));
const panelGone = sample('.v4-askp', 'pos', 400);
console.log('panel while leaving:', pick(await panelGone, 6).join(' | '));
await p.waitForTimeout(800);

const palIn = sample('.palette', 'pos', 600); await p.keyboard.press('Control+k');
console.log('palette opening:', pick(await palIn, 6).join(' | '));
await p.waitForTimeout(500);
const palOut = sample('.palette', 'pos', 400); await p.keyboard.press('Escape');
console.log('palette closing:', pick(await palOut, 6).join(' | '));
await p.waitForTimeout(600);
// once more, slowly enough to watch, on Home
await p.goto(B + '#/home'); await p.waitForTimeout(2000);
await p.keyboard.press('Control+k'); await p.waitForTimeout(1200); await p.keyboard.press('Escape'); await p.waitForTimeout(900);
await p.click('.band .mm'); await p.waitForTimeout(1500);
await p.click('.v4-askp [aria-label="Close"]'); await p.waitForTimeout(1500);
console.log('errors:', errs.length, errs.slice(0, 4));
await ctx.close(); await b.close();
const f = readdirSync(`${out}/raw2`).find((x) => x.endsWith('.webm')); renameSync(`${out}/raw2/${f}`, `${out}/notes.webm`);
