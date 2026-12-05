// M3: Dana's Send on the Coastline follow-up. During the 30 s window nothing reads as sent on any screen; after it the
// state commits although we navigated away; Undo inside the window leaves no trace.
import { chromium, open, go, txt, nav, tabs, toast, homeMoney, check, done, EV } from './lib.mjs';
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const state = async (p) => {
  const n = JSON.stringify(await nav(p));
  await go(p, '#/recoveries/r-coastline');
  const page = { st: await txt(p, '.rc-status'), steps: await txt(p, '.steps, .rc-steps, .rc-main ol'), act: await p.evaluate(() => [...document.querySelectorAll('.rc-rail li')].map((l) => l.innerText.replace(/\s+/g, ' ')).join(' / ')), thread: await p.evaluate(() => document.querySelectorAll('.thread > li').length), draft: await p.evaluate(() => !!document.querySelector('.email button')) };
  await go(p, '#/recoveries?tab=vendor');
  const row = await p.evaluate(() => [...document.querySelectorAll('.rc-tbl .tr')].map((r) => r.innerText.replace(/\s+/g, ' ')).find((t) => t.includes('Coastline')) ?? '(no row)');
  const rt = await tabs(p); const sub = await txt(p, '.page .sub');
  await go(p, '#/home'); const hm = await homeMoney(p); const waiting = await txt(p, '.work');
  return { n, page, row, rt, sub, hm, waiting };
};
// 1. Send, check during the window, leave, commit
let p = await open(b, '#/recoveries/r-coastline');
const base = await state(p);
console.log('BASE', JSON.stringify(base));
await go(p, '#/recoveries/r-coastline');
await p.click('.email button:has-text("Send")'); await p.waitForTimeout(1500);
console.log('toast', await toast(p));
await p.screenshot({ path: EV + 'm3-send-window.png' });
const w = await state(p);
console.log('WINDOW', JSON.stringify(w));
check('window: status not sent', !/sent today|Follow-up sent/i.test(w.page.st), w.page.st);
check('window: activity says sending, not sent', /sending/.test(w.page.act) && !/sent by Dana/.test(w.page.act), w.page.act.slice(0, 200));
check('window: thread unchanged', w.page.thread === base.page.thread, `${base.page.thread} -> ${w.page.thread}`);
check('window: Recoveries row does not read sent', !/sent today|Follow-up sent/i.test(w.row), w.row);
check('window: Home Waiting does not read sent', !/sent today/i.test(w.waiting), w.waiting.slice(0, 300));
await p.waitForTimeout(31000); // on Home, the page that started the send is gone
const c = await state(p);
console.log('COMMITTED', JSON.stringify(c));
check('commit after window although the page was left: thread +1, activity sent', c.page.thread === base.page.thread + 1 && /sent by Dana/.test(c.page.act), `${c.page.thread} | ${c.page.act.slice(0, 160)}`);
await p.close();
// 2. Send then Undo at ~5 s: no trace, even 31 s later
p = await open(b, '#/recoveries/r-coastline');
const base2 = await state(p);
await go(p, '#/recoveries/r-coastline');
await p.click('.email button:has-text("Send")'); await p.waitForTimeout(5000);
await p.click('.toast button:has-text("Undo")'); await p.waitForTimeout(300);
const u1 = await state(p);
await p.waitForTimeout(31000);
const u2 = await state(p);
const same = (a, x) => JSON.stringify(a) === JSON.stringify(x);
check('undo: state equals the state before Send (right away)', same(u1, base2), same(u1, base2) ? 'identical' : JSON.stringify(u1));
check('undo: still equal 31 s later (timer cancelled)', same(u2, base2), same(u2, base2) ? 'identical' : JSON.stringify(u2));
await go(p, '#/recoveries/r-coastline'); await p.screenshot({ path: EV + 'm3-after-undo.png' });
await p.close(); await b.close(); done();
