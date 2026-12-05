// B2 + M2 + M3: Harbor, Bayview and a finding confirmed in the session, each approved end to end on the phone page.
// After each step: nav counts, Approvals lists, Recoveries tabs, Home figures, the recovery page, ⌘K, the phone page.
import { chromium, open, go, txt, nav, tabs, homeMoney, check, done, EV } from './lib.mjs';
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const p = await open(b, '#/findings?open=f-pp-dup');
const L = (...a) => console.log('   ', ...a);
const snap = async (tag) => {
  const n = await nav(p);
  await go(p, '#/approvals'); const aw = await tabs(p); const al = await txt(p, '.ap-list');
  await go(p, '#/approvals?tab=decided'); const ad = await txt(p, '.ap-list');
  await go(p, '#/recoveries'); const rt = await tabs(p);
  const sub = await txt(p, '.page .sub');
  await go(p, '#/home'); const hm = await homeMoney(p);
  L(`[${tag}] nav Rec ${n.Recoveries} Appr ${n.Approvals} Find ${n.Findings} | Approvals ${aw} | waiting: ${al} | decided: ${ad}`);
  L(`[${tag}] Recoveries tabs: ${rt} | ${sub}`);
  L(`[${tag}] Home: ${hm}`);
  return { n, aw, al, ad, rt, hm };
};
const phone = async (aid) => {
  await p.setViewportSize({ width: 390, height: 844 }); await go(p, `#/approve/${aid}`);
  return { text: await txt(p, '.mp'), btns: await p.evaluate(() => [...document.querySelectorAll('.mp button')].map((x) => x.textContent.trim()).join(',')) };
};
const desk = () => p.setViewportSize({ width: 1440, height: 900 });
const recPage = async (rid) => {
  await go(p, `#/recoveries/${rid}`);
  return { st: await txt(p, '.rc-status'), act: await p.evaluate(() => document.querySelector('.rc-rail li')?.innerText.replace(/\s+/g, ' ')), thread: await p.evaluate(() => document.querySelectorAll('.thread > li').length) };
};
const palette = async (q) => {
  await p.keyboard.press('Control+k'); await p.waitForTimeout(200); await p.keyboard.type(q); await p.waitForTimeout(200);
  const t = await txt(p, '.palette-list'); await p.keyboard.press('Escape'); await p.waitForTimeout(150); return t;
};

// 0. confirm Pacific with its proof complete
await (await p.$$('.drawer .qcheck label'))[2].click(); await p.waitForTimeout(150);
await p.click('.drawer .decide button:has-text("Confirm")'); await p.waitForTimeout(300);
const s0 = await snap('after confirm Pacific');
check('M2a Home Ready to request includes Pacific ($6,240.00)', s0.hm.includes('Ready to request $6,240.00'), s0.hm.slice(0, 160));
check('M2a Recoveries Ready tab has 3', /Ready to request 3/.test(s0.rt), s0.rt);
const pk = await palette('Pacific');
check('M2a ⌘K lists Pacific duplicate under Recoveries, not Findings', /Recoveries Pacific Produce Co\. · INV-88213/.test(pk) && !/Findings[^R]*Duplicate payment/.test(pk), pk);

// 1. Draft + ask Marco for Bayview and Pacific
for (const rid of ['r-bayview', 'r-f-pp-dup']) {
  await go(p, `#/recoveries/${rid}`);
  await p.click('button:has-text("Draft the request")'); await p.waitForTimeout(250);
  if (rid === 'r-f-pp-dup') await p.screenshot({ path: EV + 'b2-pacific-draft.png' });
  await p.click('button:has-text("Ask Marco to approve")'); await p.waitForTimeout(300);
}
const s1 = await snap('asked Marco x2');
check('Approvals Waiting 3, nav 3', /Waiting 3/.test(s1.aw) && s1.n.Approvals === '3', `${s1.aw} nav ${s1.n.Approvals}`);

// 2. approve each on the phone; check during the window
const expectedOutstanding = { 'a-harbor': '$7,715.00', 'a-bayview': '$8,175.00', 'a-f-pp-dup': '$10,355.00' };
for (const [aid, rid] of [['a-harbor', 'r-harbor'], ['a-bayview', 'r-bayview'], ['a-f-pp-dup', 'r-f-pp-dup']]) {
  const ph0 = await phone(aid);
  check(`${aid} phone offers Approve before decision`, ph0.btns.includes('Approve and send'), ph0.btns);
  await p.click('button:has-text("Approve and send")'); await p.waitForTimeout(600);
  const foot = await txt(p, '.mp-foot');
  check(`${aid} phone during window says sending, offers Undo`, /Sending in \d+ s/.test(foot) && /Undo/.test(foot), foot);
  if (aid === 'a-bayview') await p.screenshot({ path: EV + 'b2-bayview-phone-window.png' });
  await go(p, '#/home'); const ph1 = await phone(aid);
  check(`${aid} phone revisit in window: no Approve`, !ph1.btns.includes('Approve'), `${ph1.text.slice(0, 200)} | btns: ${ph1.btns || 'none'}`);
  await desk();
  const rp = await recPage(rid);
  check(`M3 ${rid} page in window reads Approved, not With vendor/sent`, /Approved/.test(rp.st) && !/With vendor/.test(rp.st) && !/ sent /.test(rp.act ?? ''), rp);
  const s = await snap(`approved ${aid} (window)`);
  check(`${aid} left Waiting`, !s.al.includes({ 'a-harbor': 'Harbor', 'a-bayview': 'Bayview', 'a-f-pp-dup': 'Pacific' }[aid]), s.al);
  check(`M2b Home Outstanding = ${expectedOutstanding[aid]}`, s.hm.includes(`Outstanding ${expectedOutstanding[aid]}`), s.hm.slice(0, 200));
}
await go(p, '#/recoveries?tab=approved');
check('M3 Recoveries Approved tab lists the three during the window', (await txt(p, '.rc-tbl')).split('Approved').length >= 4, await txt(p, '.rc-tbl'));
await p.screenshot({ path: EV + 'b2-recoveries-approved-window.png' });
await go(p, '#/approvals?tab=decided');
await p.screenshot({ path: EV + 'b2-approvals-decided-window.png' });
const dec = await txt(p, '.ap-decided');
check('M3 Decided detail says sending, not went out', /sending/.test(dec) && !/went out/.test(dec), dec.slice(0, 200));

// 3. leave the pages (Home), wait past the window, then check everything committed
await go(p, '#/home');
await p.waitForTimeout(31000);
const s3 = await snap('after window');
check('after window: Approvals Waiting 0 and nav shows no count', !/Waiting [1-9]/.test(s3.aw) && s3.n.Approvals === '0', `${s3.aw} nav ${s3.n.Approvals}`);
check('after window: Home Outstanding $10,355.00, Ready to request $0.00', s3.hm.includes('Outstanding $10,355.00') && s3.hm.includes('Ready to request $0.00'), s3.hm.slice(0, 220));
check('after window: Recoveries With vendor 5, Approved 0', /With vendor 5/.test(s3.rt) && !/Approved [1-9]/.test(s3.rt), s3.rt);
for (const [aid, rid] of [['a-harbor', 'r-harbor'], ['a-bayview', 'r-bayview'], ['a-f-pp-dup', 'r-f-pp-dup']]) {
  const rp = await recPage(rid);
  check(`${rid} committed With vendor, sent in activity, email in thread`, /With vendor/.test(rp.st) && /sent/.test(rp.act ?? '') && rp.thread >= 1, rp);
  const ph = await phone(aid);
  check(`${aid} phone revisit after send: no buttons`, !ph.btns, `${ph.text.slice(0, 220)} | btns: ${ph.btns || 'none'}`);
  if (aid === 'a-bayview') await p.screenshot({ path: EV + 'b2-bayview-phone-after.png' });
  await desk();
}
await go(p, '#/home'); await p.screenshot({ path: EV + 'm2-home-after-all.png' });
await p.close(); await b.close(); done();
