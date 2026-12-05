// B1 follow-up: C after ticking with the mouse (focus left on the checkbox), and with the keyboard (Space on the box).
import { chromium, open, tabs, toast, check, done, EV } from './lib.mjs';
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
let p = await open(b, '#/findings?open=f-pp-dup');
const t0 = await tabs(p);
const lab = await p.$$('.drawer .qcheck label');
await lab[2].click(); await p.waitForTimeout(150);
const ae = await p.evaluate(() => `${document.activeElement.tagName} type=${document.activeElement.type}`);
await p.keyboard.press('c'); await p.waitForTimeout(350);
check('C right after ticking the last box with the mouse confirms', (await tabs(p)) !== t0, `focus ${ae} | ${await tabs(p)} | toast: ${await toast(p)}`);
await p.screenshot({ path: EV + 'b1-c-after-tick-ignored.png' });
await p.mouse.click(700, 120); await p.waitForTimeout(150);
await p.keyboard.press('c'); await p.waitForTimeout(350);
check('C after clicking away confirms', (await tabs(p)) !== t0, `${await tabs(p)} | toast: ${await toast(p)}`);
await p.close();
// keyboard-only: Tab to the unticked box, Space, then C
p = await open(b, '#/findings?open=f-sc-disc');
const t1 = await tabs(p);
await p.focus('.drawer .qcheck li:nth-child(3) input'); await p.keyboard.press('Space'); await p.waitForTimeout(150);
await p.keyboard.press('c'); await p.waitForTimeout(350);
check('keyboard: Space on the box then C confirms', (await tabs(p)) !== t1, `${await tabs(p)} | toast: ${await toast(p)}`);
// Stale toast after locked C then tick
await p.close();
p = await open(b, '#/findings?open=f-pp-disc');
await p.keyboard.press('c'); await p.waitForTimeout(200);
(await p.$$('.drawer .qcheck label'))[2].click(); await p.waitForTimeout(300);
check('the "Still to confirm" toast clears once the item is ticked', !/Still to confirm/.test(await toast(p)), await toast(p));
await p.screenshot({ path: EV + 'b1-stale-toast.png' });
await p.close();
await b.close(); done();
