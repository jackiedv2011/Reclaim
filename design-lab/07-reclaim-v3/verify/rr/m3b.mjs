// M3 follow-up: the draft stays open with a live Send, Edit and Discard during the send window.
// (a) Send twice; (b) Discard during the window; (c) Edit during the window. What leaves, and what the log says.
import { chromium, open, go, txt, toast, check, done, EV } from './lib.mjs';
// rr copy: during the window the draft is locked (N2 fix), so a button that is gone is reported, not clicked.
const tryClick = async (p, sel) => { const n = await p.$(sel); console.log(`  ${sel}: ${n ? 'present, clicked' : 'absent (locked)'}`); if (n) await n.click(); return !!n; };
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const page = async (p) => {
  await go(p, '#/recoveries/r-coastline');
  return { st: await txt(p, '.rc-status'), act: await p.evaluate(() => [...document.querySelectorAll('.rc-rail li')].map((l) => l.innerText.replace(/\s+/g, ' ')).join(' / ')), thread: await p.evaluate(() => [...document.querySelectorAll('.thread > li')].map((l) => l.innerText.replace(/\s+/g, ' ').slice(0, 90))), draft: await p.evaluate(() => !!document.querySelector('.email button')) };
};
// (a) Send twice
let p = await open(b, '#/recoveries/r-coastline');
await p.click('.email button:has-text("Send")'); await p.waitForTimeout(2000);
await tryClick(p, '.email button:has-text("Send")'); await p.waitForTimeout(500);
await go(p, '#/home'); await p.waitForTimeout(31500);
const a = await page(p);
console.log('A', JSON.stringify(a));
check('(a) Send pressed twice: one email leaves, log has no orphan "sending" line', a.thread.length === 2 && !/sending/.test(a.act), `thread ${a.thread.length} | ${a.act}`);
await p.screenshot({ path: EV + 'm3-double-send.png' });
await p.close();
// (b) Discard during the window
p = await open(b, '#/recoveries/r-coastline');
await p.click('.email button:has-text("Send")'); await p.waitForTimeout(2000);
await tryClick(p, '.email button:has-text("Discard")'); await p.waitForTimeout(400);
console.log('B toast', await toast(p));
await go(p, '#/home'); await p.waitForTimeout(31500);
const bb = await page(p);
console.log('B', JSON.stringify(bb));
check('(b) Discard during the window: nothing is sent', bb.thread.length === 1, `thread ${bb.thread.length} | ${bb.st} | ${bb.act}`);
await p.screenshot({ path: EV + 'm3-discard-then-sent.png' });
await p.close();
// (c) Edit during the window
p = await open(b, '#/recoveries/r-coastline');
await p.click('.email button:has-text("Send")'); await p.waitForTimeout(1500);
if (await tryClick(p, '.email button:has-text("Edit")')) { await p.waitForTimeout(200);
await p.keyboard.press('Control+End'); await p.keyboard.type(' EDITED-IN-WINDOW'); await p.click('.email button:has-text("Done")'); } await p.waitForTimeout(300);
await go(p, '#/home'); await p.waitForTimeout(31500);
await go(p, '#/recoveries/r-coastline');
const sentBody = await p.evaluate(() => [...document.querySelectorAll('.thread > li')].map((l) => l.innerText).join('\n'));
const draftOpen = await p.evaluate(() => document.querySelector('.email')?.innerText.includes('EDITED-IN-WINDOW') ?? false);
console.log('C sent contains edit:', sentBody.includes('EDITED-IN-WINDOW'), '| edit still open as a draft:', draftOpen);
check('(c) Edit during the window: what you see is what leaves (or editing is locked)', sentBody.includes('EDITED-IN-WINDOW') || !draftOpen, `sent has edit ${sentBody.includes('EDITED-IN-WINDOW')}, draft open ${draftOpen}`);
await p.close(); await b.close(); done();
