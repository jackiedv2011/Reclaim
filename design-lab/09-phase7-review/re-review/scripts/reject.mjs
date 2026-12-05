// Reject path on Harbor: counts, lists, recovery page and what Dana can do next.
import { chromium, open, go, txt, tabs, nav, homeMoney, check, done, EV } from './lib.mjs';
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const p = await open(b, '#/approve/a-harbor', 390, 844);
await p.click('button:has-text("Reject")'); await p.waitForTimeout(200);
await p.click('.mp-menu button >> nth=0'); await p.waitForTimeout(300);
console.log('phone foot', await txt(p, '.mp-foot'));
await p.setViewportSize({ width: 1440, height: 900 });
await go(p, '#/approvals'); const aw = await tabs(p); const n = await nav(p);
await go(p, '#/approvals?tab=decided'); const dec = await txt(p, '.ap-list');
check('reject: leaves Waiting, nav Approvals 0, listed as Rejected', !/Waiting [1-9]/.test(aw) && n.Approvals === '0' && /Rejected by Marco/.test(dec), `${aw} | nav ${n.Approvals} | ${dec.slice(0, 120)}`);
await go(p, '#/recoveries/r-harbor'); const rp = await txt(p, '.rc-main');
const btns = await p.evaluate(() => [...document.querySelectorAll('.rc-main button')].map((x) => x.textContent.trim()).join(','));
console.log('harbor page:', rp.slice(0, 300), '| buttons:', btns || 'none');
check('reject: Dana has a next step on the recovery (redraft / ask again)', btns.length > 0, btns || 'none');
await p.screenshot({ path: EV + 'reject-harbor-dead-end.png' });
await go(p, '#/home'); console.log('home', (await homeMoney(p)).slice(0, 200));
await go(p, '#/recoveries'); console.log('recoveries', await tabs(p), '|', await txt(p, '.rc-tbl'));
await p.close(); await b.close(); done();
