// Phase 7 review: drive V3 interactions, log state after each step. Usage: node interact.mjs <base> <outDir>
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B = 'http://localhost:5546/', out = '.'] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const errs = [];
const newPage = async (w = 1440, h = 900, s = 1) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: s });
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push('pageerror ' + e.message));
  return p;
};
const go = async (p, h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(300); };
const nav = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.side .nav-item')].map((a) => [a.textContent.replace(/\d+$/, ''), a.querySelector('.ct')?.textContent ?? '0'])));
const toast = (p) => p.evaluate(() => document.querySelector('.toast')?.innerText.replace(/\s+/g, ' ') ?? '(none)');
const tabs = (p) => p.evaluate(() => document.querySelector('.tabs')?.innerText.replace(/\s+/g, ' '));
const L = (...a) => console.log(...a);

// 1. Triage on the list
let p = await newPage();
await p.goto(B + '#/findings', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
L('T0 hash', await p.evaluate(() => location.hash), 'nav', JSON.stringify(await nav(p)), 'tabs', await tabs(p));
await p.keyboard.press('j'); await p.waitForTimeout(200);
L('T1 after J hash', await p.evaluate(() => location.hash));
await p.keyboard.press('c'); await p.waitForTimeout(300);
L('T2 after C hash', await p.evaluate(() => location.hash), 'toast', await toast(p), 'nav', JSON.stringify(await nav(p)), 'tabs', await tabs(p));
await p.keyboard.press('c'); await p.waitForTimeout(300);
L('T3 after 2nd C hash', await p.evaluate(() => location.hash), 'toast', await toast(p));
await p.keyboard.press('k'); await p.waitForTimeout(200);
L('T4 after K hash', await p.evaluate(() => location.hash));
// Click Undo on the visible toast (belongs to Northwind)
await p.click('.toast button:has-text("Undo")'); await p.waitForTimeout(300);
L('T5 after Undo click hash', await p.evaluate(() => location.hash), 'statuses', await p.evaluate(() => [...document.querySelectorAll('.ftable tbody tr, table tr')].slice(0, 6).map((r) => r.innerText.replace(/\s+/g, ' ')).join(' | ')));
L('T5 nav', JSON.stringify(await nav(p)), 'tabs', await tabs(p));
await p.keyboard.press('i'); await p.waitForTimeout(300);
L('T6 after I hash', await p.evaluate(() => location.hash), 'toast', await toast(p), 'tabs', await tabs(p));
await p.keyboard.press('d'); await p.waitForTimeout(200);
L('T7 after D menu', await p.evaluate(() => !!document.querySelector('.menu[role=menu]')), 'focused', await p.evaluate(() => document.activeElement?.textContent));
await p.keyboard.press('1'); await p.waitForTimeout(300);
L('T8 after 1 hash', await p.evaluate(() => location.hash), 'toast', await toast(p), 'tabs', await tabs(p));
// Undo scenario: decision toast replaced by a non-decision toast, then Cmd/Ctrl+Z
await p.keyboard.press("Escape"); await p.waitForTimeout(200); await p.click("button:has-text(\"Run checks\")"); await p.waitForTimeout(200);
L('T9 toast now', await toast(p));
await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
L('T10 after Ctrl+Z tabs', await tabs(p), 'toast', await toast(p));
// figures and recoveries after confirming Pacific
await go(p, '#/home');
L('T11 home figures', await p.evaluate(() => document.querySelector('.main').innerText.match(/Ready to request\s*\$[\d,.]+|Outstanding\s*\$[\d,.]+|Flagged for review\s*\$[\d,.]+[^\n]*/g)?.join(' / ')), 'nav', JSON.stringify(await nav(p)));
await go(p, '#/recoveries');
L('T12 recoveries rows', await p.evaluate(() => document.querySelector('.main').innerText.replace(/\s+/g, ' ').slice(0, 400)));
await p.screenshot({ path: out + '/flow-recoveries-after-confirm.png' });
await p.close();

// 2. Drawer, expand, Esc, Cmd+K, slash
p = await newPage();
await p.goto(B + '#/findings?open=f-pp-dup', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
const btn = await p.evaluate(() => { const b = [...document.querySelectorAll('.drawer button')].find((x) => x.textContent.startsWith('Confirm')); const r = b?.getBoundingClientRect(); return r && [r.top, r.bottom]; });
L('D0 drawer Confirm rect', btn);
await p.click('[aria-label*="xpand"], [aria-label*="full page"]').catch(async () => L('D1 no expand label'));
await p.waitForTimeout(300);
L('D1 after expand', await p.evaluate(() => location.hash));
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
L('D2 after Esc', await p.evaluate(() => location.hash));
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
L('D3 after Esc', await p.evaluate(() => location.hash));
await p.keyboard.press('Control+k'); await p.waitForTimeout(300);
L('D4 palette open', await p.evaluate(() => !!document.querySelector('.palette, [role=dialog]')), 'focus', await p.evaluate(() => document.activeElement?.tagName + ' ' + (document.activeElement?.getAttribute('placeholder') ?? '')));
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
L('D5 palette after Esc', await p.evaluate(() => !!document.querySelector('.palette')));
await p.keyboard.press('/'); await p.waitForTimeout(300);
L('D6 ask panel', await p.evaluate(() => !!document.querySelector('.panel')), 'focus', await p.evaluate(() => document.activeElement?.tagName));
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
L('D7 ask after Esc', await p.evaluate(() => !!document.querySelector('.panel')));
// keyboard reach: tab through first 12 stops on findings
await go(p, '#/findings');
const stops = [];
for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); stops.push(await p.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return `${e.tagName}:${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 18)}[${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}]`; })); }
L('K tab stops', stops.join(' > '));
await p.close();

// 3. Send with undo on Coastline; check sidebar during window
p = await newPage();
await p.goto(B + '#/recoveries/r-coastline', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
L('S0 nav', JSON.stringify(await nav(p)));
await p.click('.email button:has-text("Send")'); await p.waitForTimeout(1200);
L('S1 toast', await toast(p), 'nav', JSON.stringify(await nav(p)), 'activity', await p.evaluate(() => document.querySelector('.main').innerText.includes('sent by Dana')));
await p.waitForTimeout(30500);
L('S2 after 31s toast', await toast(p));
await p.close();

// 4. Approve on phone then look at Home figures
p = await newPage(390, 844, 1);
await p.goto(B + '#/approve/a-harbor', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
const ab = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.startsWith('Approve')); const r = b.getBoundingClientRect(); return [r.top, r.bottom, r.height]; });
L('P0 approve rect', ab);
await p.click('button:has-text("Approve and send")'); await p.waitForTimeout(500);
await p.setViewportSize({ width: 1440, height: 900 });
await go(p, '#/home');
L('P1 home after approval', await p.evaluate(() => document.querySelector('.main').innerText.replace(/\s+/g, ' ').match(/Money coming back.*?Found in November/)?.[0]), 'nav', JSON.stringify(await nav(p)));
await go(p, '#/recoveries/r-harbor');
L('P2 harbor', await p.evaluate(() => document.querySelector('.main').innerText.replace(/\s+/g, ' ').slice(0, 300)));
await p.close();

L('console errors:', errs.length ? errs.join(' | ') : 'none');
await b.close();
