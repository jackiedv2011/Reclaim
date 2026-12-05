// Regressions: J/K/I/D with auto-advance and undo (toast and ⌘Z, m16), drawer -> full page -> Esc, ⌘K, `/`, Ask's Apply filter.
import { chromium, open, go, txt, tabs, toast, nav, check, done, EV } from './lib.mjs';
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const hash = (p) => p.evaluate(() => location.hash);
const sel = (p) => p.evaluate(() => document.querySelector('.tbl .tr.cur')?.getAttribute('aria-label') ?? 'none');
let p = await open(b, '#/findings');
const t0 = await tabs(p);
await p.keyboard.press('j'); await p.waitForTimeout(200);
check('J selects the first row and opens the drawer', /open=f-pp-dup/.test(await hash(p)), await hash(p));
await p.keyboard.press('j'); await p.waitForTimeout(200);
check('J moves to the next row', /open=f-nl-dup/.test(await hash(p)), await hash(p));
await p.keyboard.press('k'); await p.waitForTimeout(200);
check('K moves back', /open=f-pp-dup/.test(await hash(p)), await hash(p));
// I: needs info, stays in the queue, advances
await p.keyboard.press('i'); await p.waitForTimeout(300);
check('I marks needs info and advances', /open=f-nl-dup/.test(await hash(p)) && /marked needs info/.test(await toast(p)), `${await hash(p)} | ${await toast(p)} | ${await tabs(p)}`);
const rowsAfterI = await p.evaluate(() => document.querySelectorAll('.tbl .tr').length);
check('rows do not jump during the session (8 rows still shown)', rowsAfterI === 8, rowsAfterI);
// Toast Undo undoes exactly that decision
await p.click('.toast button:has-text("Undo")'); await p.waitForTimeout(300);
check('toast Undo restores Pacific and selects it', (await tabs(p)) === t0 && /open=f-pp-dup/.test(await hash(p)), `${await tabs(p)} | ${await hash(p)}`);
// D: reason menu, 2 picks a reason, advances
await p.keyboard.press('d'); await p.waitForTimeout(200);
const menu = await p.evaluate(() => !!document.querySelector('.menu[role=menu]') && document.activeElement?.getAttribute('role'));
await p.keyboard.press('2'); await p.waitForTimeout(300);
check('D opens reasons (focus in menu), 2 dismisses and advances', menu === 'menuitem' && /dismissed/.test(await toast(p)) && /open=f-nl-dup/.test(await hash(p)), `${menu} | ${await toast(p)} | ${await hash(p)}`);
// m16: another toast replaces the decision toast, then ⌘Z says what it undid
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
await p.click('button:has-text("Run checks")').catch(() => {}); await p.waitForTimeout(250);
const other = await toast(p);
await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
const tz = await toast(p);
check('m16 ⌘Z after the toast was replaced says what it undid', /Undid/i.test(tz) && /Pacific/.test(tz) && (await tabs(p)) === t0, `${other} -> ${tz} | ${await tabs(p)}`);
await p.close();

// Drawer -> full page -> Esc -> Esc
p = await open(b, '#/findings?open=f-nl-dup');
await p.click('[aria-label="Open as page"]'); await p.waitForTimeout(300);
const fp = await hash(p); const pos = await txt(p, '.page');
check('expand keeps the position "2 of 8 · To review"', /#\/findings\/f-nl-dup/.test(fp) && /2 of 8/.test(pos), `${fp} | ${pos.slice(0, 80)}`);
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
check('Esc from the full page returns to the drawer', /open=f-nl-dup/.test(await hash(p)), await hash(p));
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
check('Esc again closes the drawer', !/open=/.test(await hash(p)), await hash(p));
// ⌘K and /
await p.keyboard.press('Control+k'); await p.waitForTimeout(250);
const pal = await p.evaluate(() => !!document.querySelector('.palette') && document.activeElement?.tagName);
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
check('⌘K opens with focus in the input; Esc closes', pal === 'INPUT' && !(await p.evaluate(() => !!document.querySelector('.palette'))), pal);
await p.keyboard.press('/'); await p.waitForTimeout(300);
const ask = await p.evaluate(() => !!document.querySelector('.panel') && document.activeElement?.tagName);
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
check('/ opens the docked Ask with focus in the input; Esc closes', /INPUT|TEXTAREA/.test(ask) && !(await p.evaluate(() => !!document.querySelector('.panel'))), ask);
// Ask's Apply filter -> Payments
await go(p, '#/ask');
await p.click('button:has-text("Apply filter")'); await p.waitForTimeout(400);
const pay = { h: await hash(p), rows: await p.evaluate(() => document.querySelectorAll('.tbl .tr, [role=row].tr').length), chips: await p.evaluate(() => [...document.querySelectorAll('.fchip, .chip')].map((c) => c.textContent.trim()).join(' | ')), foot: await txt(p, '.lfoot') };
check('Apply filter lands on Payments filtered to Sierra over $5,000 (3 rows)', /payments\?vendor=sierra&min=5000/.test(pay.h) && pay.rows === 3, pay);
await p.screenshot({ path: EV + 'regress-apply-filter-payments.png' });
// C after ticking, from the full page (same focus issue as the drawer?)
await go(p, '#/findings/f-pp-dup');
await (await p.$$('.qcheck label'))[2].click(); await p.waitForTimeout(150);
await p.keyboard.press('c'); await p.waitForTimeout(300);
check('full page: C right after ticking the last box confirms', /confirmed/.test(await toast(p)), await toast(p));
await p.close(); await b.close(); done();
