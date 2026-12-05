// Phase 7 review: fonts, row heights, contrast inputs, focus ring screenshot, expand/Esc.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B = 'http://localhost:5546/', out = '.'] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const fails = []; p.on('requestfailed', (r) => fails.push(r.url() + ' ' + r.failure()?.errorText));
await p.goto(B + '#/payments', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
console.log('fonts', await p.evaluate(() => [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.status}`).join(' | ')));
console.log('mono check', await p.evaluate(() => ({ geistMono: document.fonts.check('12px "Geist Mono"'), geist: document.fonts.check('14px Geist'), txnFamily: getComputedStyle(document.querySelector('.txn')).fontFamily, bodyFamily: getComputedStyle(document.body).fontFamily })));
// width test: is the mono id actually rendered in Geist Mono? compare width with forced fallback
console.log('mono width', await p.evaluate(() => { const t = document.querySelector('.txn'); const w1 = t.getBoundingClientRect().width; t.style.fontFamily = 'ui-monospace, monospace'; const w2 = t.getBoundingClientRect().width; t.style.fontFamily = 'Courier New'; const w3 = t.getBoundingClientRect().width; t.style.fontFamily = ''; return { asStyled: w1, uiMonospace: w2, courier: w3, text: t.textContent }; }));
console.log('payments row heights', await p.evaluate(() => [...document.querySelectorAll('.main tbody tr, .main [role=row], .main .lrow')].slice(0, 6).map((r) => Math.round(r.getBoundingClientRect().height)).join(',')));
console.log('failed requests', fails.join(' | ') || 'none');
// Findings rows and type sizes
await p.evaluate(() => { location.hash = '#/findings'; }); await p.waitForTimeout(400);
console.log('findings rows', await p.evaluate(() => [...document.querySelectorAll('.main tbody tr, .main tr')].slice(0, 8).map((r) => Math.round(r.getBoundingClientRect().height)).join(',')));
console.log('font sizes in use (findings)', await p.evaluate(() => { const m = {}; document.querySelectorAll('body *').forEach((e) => { if (!e.childNodes.length || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; const cs = getComputedStyle(e); const k = cs.fontSize + '/' + cs.fontWeight; m[k] = (m[k] || 0) + 1; }); return JSON.stringify(m); }));
// sizes across all main routes
const sizes = {};
for (const r of ['home', 'findings?open=f-pp-dup', 'recoveries/r-sierra', 'approvals', 'payments', 'vendors', 'vendors/sierra', 'insights', 'ask', 'settings', 'settings?tab=ai']) {
  await p.evaluate((h) => { location.hash = '#/' + h; }, r); await p.waitForTimeout(350);
  const s = await p.evaluate(() => { const m = new Set(); document.querySelectorAll('body *').forEach((e) => { if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return; m.add(cs.fontSize + '/' + cs.fontWeight); }); return [...m].sort().join(' '); });
  sizes[r] = s;
}
console.log('sizes by route', JSON.stringify(sizes, null, 1));
// Focus ring screenshot: tab to the 3rd nav item and a row
await p.evaluate(() => { location.hash = '#/findings'; }); await p.waitForTimeout(300);
for (let i = 0; i < 3; i++) await p.keyboard.press('Tab');
await p.screenshot({ path: out + '/focus-nav.png', clip: { x: 0, y: 40, width: 240, height: 160 } });
for (let i = 0; i < 11; i++) await p.keyboard.press('Tab');
console.log('after 14 tabs focus', await p.evaluate(() => document.activeElement?.outerHTML.slice(0, 120)));
for (let i = 0; i < 4; i++) await p.keyboard.press('Tab');
console.log('after 18 tabs focus', await p.evaluate(() => document.activeElement?.outerHTML.slice(0, 160)));
await p.screenshot({ path: out + '/focus-row.png', clip: { x: 224, y: 160, width: 1216, height: 200 } });
// Expand drawer and Esc
await p.evaluate(() => { location.hash = '#/findings?open=f-sc-disc'; }); await p.waitForTimeout(300);
await p.click('[aria-label="Open as page"]'); await p.waitForTimeout(300);
console.log('expand ->', await p.evaluate(() => location.hash), 'pos', await p.evaluate(() => document.querySelector('.pos')?.textContent));
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
console.log('Esc ->', await p.evaluate(() => location.hash));
// dashed mark colour + contrast inputs
await p.evaluate(() => { location.hash = '#/findings?open=f-pp-dup'; }); await p.waitForTimeout(300);
console.log('dashed', await p.evaluate(() => { const e = [...document.querySelectorAll('.drawer *')].find((x) => getComputedStyle(x).textDecorationStyle === 'dashed' || getComputedStyle(x).borderBottomStyle === 'dashed'); if (!e) return 'none'; const c = getComputedStyle(e); return `${e.className} deco ${c.textDecorationColor} ${c.textDecorationStyle} border ${c.borderBottomColor} ${c.borderBottomStyle}`; }));
console.log('inks', await p.evaluate(() => { const r = getComputedStyle(document.documentElement); return ['--ink-1','--ink-2','--ink-3','--ink-4','--dash-unconfirmed','--returned','--surface-sidebar','--line-subtle','--focus-ring'].map((k) => k + '=' + r.getPropertyValue(k).trim()).join(' '); }));
await b.close();
