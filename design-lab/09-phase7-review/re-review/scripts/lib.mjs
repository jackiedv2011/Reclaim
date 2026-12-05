// Shared helpers for the re-review scripts. Each check prints PASS/FAIL with what it saw.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
export const B = process.env.BASE ?? 'http://localhost:5548/';
export const EV = 'C:/Users/g0dpl/Documents/Projects/AP-Leak-Finder/design-lab/09-phase7-review/re-review/evidence/';
export const errs = [];
let fails = 0;
export const check = (name, ok, seen) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} :: ${typeof seen === 'string' ? seen : JSON.stringify(seen)}`); };
export const done = () => { console.log(`console errors: ${errs.length ? errs.join(' | ') : 'none'}`); console.log(`FAILS: ${fails}`); };
export async function open(b, hash = '#/home', w = 1440, h = 900, opts = {}) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...opts });
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(`[${hash}] ${m.text()}`); });
  p.on('pageerror', (e) => errs.push(`[${hash}] pageerror ${e.message}`));
  await p.goto(B + hash, { waitUntil: 'networkidle' }); await p.waitForTimeout(350);
  return p;
}
// Same-page hash navigation keeps in-memory state.
export const go = async (p, h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(350); };
export const txt = (p, sel) => p.evaluate((s) => document.querySelector(s)?.innerText.replace(/\s+/g, ' ').trim() ?? '(none)', sel);
export const nav = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.side .nav-item')].map((a) => [a.textContent.replace(/\d+$/, '').trim(), a.querySelector('.ct')?.textContent ?? '0'])));
export const tabs = (p) => p.evaluate(() => document.querySelector('.tabs')?.innerText.replace(/\s+/g, ' ').trim());
export const toast = (p) => p.evaluate(() => document.querySelector('.toast')?.innerText.replace(/\s+/g, ' ').trim() ?? '(none)');
export const main = (p) => p.evaluate(() => document.querySelector('.main, main, #root')?.innerText.replace(/\s+/g, ' ').trim());
export const homeMoney = (p) => p.evaluate(() => {
  const t = document.querySelector('.main, #root').innerText.replace(/\s+/g, ' ');
  return t.match(/Money coming back.*?(?=Leaks to watch)/)?.[0] ?? t.slice(0, 600);
});
