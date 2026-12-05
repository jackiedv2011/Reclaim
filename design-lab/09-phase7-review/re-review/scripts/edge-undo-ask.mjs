// Edge: Dana's "Sent to Marco for approval · Undo" toast survives a visit to Marco's page (the phone page has no shell,
// so the toast remounts and its 7 s timer restarts). Undo after Marco approved: what state results?
import { chromium, open, go, txt, nav, tabs, toast, check, done, EV } from './lib.mjs';
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const p = await open(b, '#/recoveries/r-bayview');
await p.click('button:has-text("Draft the request")'); await p.waitForTimeout(200);
await p.click('button:has-text("Ask Marco to approve")'); await p.waitForTimeout(200);
console.log('toast after ask:', await toast(p));
await p.click('a:has-text("Preview Marco")'); await p.waitForTimeout(300);
await p.click('button:has-text("Approve and send")'); await p.waitForTimeout(300);
await p.goBack(); await p.waitForTimeout(400);
const t = await toast(p);
console.log('back on the recovery page, toast:', t, '| hash', await p.evaluate(() => location.hash));
if (/Undo/.test(t)) {
  await p.click('.toast button:has-text("Undo")'); await p.waitForTimeout(300);
  const st = await txt(p, '.rc-status'); const body = await txt(p, '.rc-main');
  console.log('after Undo on the ask toast:', st, '|', body.slice(0, 400));
  await go(p, '#/approvals?tab=decided'); console.log('approvals:', await tabs(p), '|', await txt(p, '.ap-list'));
  await p.waitForTimeout(31000);
  await go(p, '#/recoveries/r-bayview');
  const st2 = await txt(p, '.rc-status'); const body2 = await txt(p, '.rc-main');
  console.log('31 s later:', st2, '|', body2.slice(0, 500));
  await p.screenshot({ path: EV + 'edge-undo-ask-after-approve.png' });
  check('undoing the ask after Marco approved leaves a consistent state (no open draft beside a sent request)', !(/With vendor/.test(st2) && /Ask Marco to approve/.test(body2)), `${st2}`);
}
await p.close(); await b.close(); done();
