import { chromium, open, go, txt, tabs, nav, done, EV } from './lib.mjs';
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const p = await open(b, '#/recoveries/r-bayview');
await p.click('button:has-text("Draft the request")'); await p.waitForTimeout(200);
await p.click('button:has-text("Ask Marco to approve")'); await p.waitForTimeout(200);
await p.click('a:has-text("Preview Marco")'); await p.waitForTimeout(300);
await p.click('button:has-text("Approve and send")'); await p.waitForTimeout(300);
await p.goBack(); await p.waitForTimeout(400);
await p.click('.toast button:has-text("Undo")'); await p.waitForTimeout(300);
// rr copy: after the n1 fix a late Undo does nothing, so there may be no "Ask Marco" button to press again.
const again = await p.$('button:has-text("Ask Marco to approve")');
console.log('after late Undo:', await txt(p, '.rc-status'), '| Ask Marco button', again ? 'present, clicked' : 'absent');
if (again) { await again.click(); await p.waitForTimeout(300); }
await p.waitForTimeout(31000);
await go(p, '#/approvals'); console.log('after commit, approvals:', await tabs(p), '|', await txt(p, '.ap-list'));
await p.screenshot({ path: EV + 'edge-reask-stuck-waiting.png' });
await go(p, '#/recoveries/r-bayview'); console.log('bayview:', await txt(p, '.rc-status'));
console.log('nav', JSON.stringify(await nav(p)));
await p.close(); await b.close(); done();
