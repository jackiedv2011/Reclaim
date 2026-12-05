// Phase 7 fix verification: the reviewer's interact.mjs, adapted for B1 (tick the proof before C) and M3 (the send
// commits when its window ends, also after the page unmounts; Undo cancels). Usage: node interact.mjs <base> <outDir>
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B = 'http://localhost:5547/', out = '.'] = process.argv;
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
// B1: tick every unticked proof item in the open drawer.
const tickAll = (p) => p.evaluate(() => document.querySelectorAll('.drawer .qcheck input:not(:checked)').forEach((i) => i.click()));
const confirmBtn = (p) => p.evaluate(() => { const b = [...document.querySelectorAll('.drawer .decide button')].find((x) => x.textContent.startsWith('Confirm')); return b ? `${b.disabled ? 'disabled' : 'enabled'} ${b.className} | ${document.querySelector('.decide-left')?.textContent ?? ''}` : 'none'; });

// 1. Triage on the list
let p = await newPage();
await p.goto(B + '#/findings', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
L('T0 hash', await p.evaluate(() => location.hash), 'nav', JSON.stringify(await nav(p)), 'tabs', await tabs(p));
await p.keyboard.press('j'); await p.waitForTimeout(200);
L('T1 after J hash', await p.evaluate(() => location.hash));
L('T1b confirm button', await confirmBtn(p));
await p.keyboard.press('c'); await p.waitForTimeout(300);
L('T1c C with proof incomplete hash', await p.evaluate(() => location.hash), 'toast', await toast(p), 'tabs', await tabs(p));
await tickAll(p); await p.waitForTimeout(150);
L('T1d confirm button after ticking', await confirmBtn(p));
await p.keyboard.press('c'); await p.waitForTimeout(300);
L('T2 after C hash', await p.evaluate(() => location.hash), 'toast', await toast(p), 'nav', JSON.stringify(await nav(p)), 'tabs', await tabs(p));
await tickAll(p); await p.waitForTimeout(150);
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
L('T11 home figures', await p.evaluate(() => document.querySelector('.main').innerText.match(/Ready to request\s*\$[\d,.]+[^\n]*\n[^\n]*|Outstanding\s*\$[\d,.]+[^\n]*\n[^\n]*|(Flagged for review|Payments to verify|Prevention)\s*\$[\d,.]+[^\n]*\n[^\n]*/g)?.join(' / ').replace(/\n/g, ' ')), 'nav', JSON.stringify(await nav(p)));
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

// 3. Send with undo on Coastline; check status, list, activity and sidebar during the window; leave the page; commit
p = await newPage();
const rcRow = (p) => p.evaluate(() => [...document.querySelectorAll('.rc-tbl .tr')].map((r) => r.innerText.replace(/\s+/g, ' ')).find((t) => t.includes('Coastline')) ?? '(no row)');
await p.goto(B + '#/recoveries/r-coastline', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
L('S0 nav', JSON.stringify(await nav(p)));
await p.click('.email button:has-text("Send")'); await p.waitForTimeout(1200);
L('S1 toast', await toast(p), 'nav', JSON.stringify(await nav(p)), 'activity', await p.evaluate(() => [...document.querySelectorAll('.rc-rail li')].slice(0, 1).map((l) => l.innerText.replace(/\s+/g, ' ')).join()), 'status', await p.evaluate(() => document.querySelector('.rc-status')?.innerText.replace(/\s+/g, ' ')));
await go(p, '#/recoveries?tab=vendor');
L('S1b recoveries row during window (page left)', await rcRow(p));
await p.waitForTimeout(30500);
L('S2 after 31s, recoveries row', await rcRow(p), 'toast', await toast(p), 'nav', JSON.stringify(await nav(p)));
await go(p, '#/recoveries/r-coastline');
L('S2b coastline after commit', await p.evaluate(() => document.querySelector('.rc-status')?.innerText.replace(/\s+/g, ' ')), 'activity', await p.evaluate(() => document.querySelector('.rc-rail li')?.innerText.replace(/\s+/g, ' ')), 'thread', await p.evaluate(() => document.querySelectorAll('.thread > li').length));
await p.close();

// 3b. Send then Undo inside the window: nothing is sent
p = await newPage();
await p.goto(B + '#/recoveries/r-coastline', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
await p.click('.email button:has-text("Send")'); await p.waitForTimeout(2000);
await p.click('.toast button:has-text("Undo")'); await p.waitForTimeout(300);
L('U1 after Undo', await p.evaluate(() => document.querySelector('.rc-status')?.innerText.replace(/\s+/g, ' ')), 'draft open', await p.evaluate(() => !!document.querySelector('.email button')), 'nav', JSON.stringify(await nav(p)));
await p.waitForTimeout(30000);
L('U2 31s later', await p.evaluate(() => document.querySelector('.rc-status')?.innerText.replace(/\s+/g, ' ')), 'threads', await p.evaluate(() => document.querySelectorAll('.thread > li').length), 'activity', await p.evaluate(() => document.querySelector('.rc-rail li')?.innerText.replace(/\s+/g, ' ')));
await p.close();

// 4. Approve on phone then look at Home figures
p = await newPage(390, 844, 1);
await p.goto(B + '#/approve/a-harbor', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
const ab = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.startsWith('Approve')); const r = b.getBoundingClientRect(); return [r.top, r.bottom, r.height]; });
L('P0 approve rect', ab);
await p.click('button:has-text("Approve and send")'); await p.waitForTimeout(500);
L('P0b phone during window', await p.evaluate(() => document.querySelector('.mp')?.innerText.replace(/\s+/g, ' ').slice(0, 60)), '| foot', await p.evaluate(() => document.querySelector('.mp-foot')?.innerText.replace(/\s+/g, ' ')));
await p.setViewportSize({ width: 1440, height: 900 });
await go(p, '#/home');
L('P1 home after approval (window)', await p.evaluate(() => document.querySelector('.main').innerText.replace(/\s+/g, ' ').match(/Money coming back.*?Found in November/)?.[0]), 'nav', JSON.stringify(await nav(p)));
await go(p, '#/recoveries/r-harbor');
L('P2 harbor (window)', await p.evaluate(() => document.querySelector('.main').innerText.replace(/\s+/g, ' ').slice(0, 300)));
await go(p, '#/approvals?tab=decided');
L('P2b approvals decided (window)', await p.evaluate(() => document.querySelector('.ap-decided .vline')?.innerText));
await p.waitForTimeout(30500);
await go(p, '#/recoveries/r-harbor');
L('P3 harbor after window', await p.evaluate(() => document.querySelector('.main').innerText.replace(/\s+/g, ' ').slice(0, 300)));
await go(p, '#/home');
L('P4 home after window', await p.evaluate(() => document.querySelector('.main').innerText.replace(/\s+/g, ' ').match(/Money coming back.*?Found in November/)?.[0]));
await p.close();

L('console errors:', errs.length ? errs.join(' | ') : 'none');
await b.close();
