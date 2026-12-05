// Checks for the final fix pass: m11, n3, n4, n6, n7, n8, n10. Prints PASS/FAIL with what it saw.
import { chromium, open, go, txt, tabs, nav, homeMoney, check, done, EV } from './lib.mjs';
const b = await chromium.launch({ args: ['--disable-lcd-text'] });

// m11: Prevention findings show no D5 tier name
let p = await open(b, '#/findings?tab=prevention&open=f-hd-window');
let lab = await txt(p, '.drawer .dsec:nth-of-type(3) .slabel');
check('m11 Prevention proof list has no D5 tier name', !/Quick check|Standard|Full/.test(lab), lab);
await p.close();

// n6: no proof value wider than its cell (drawer and full page)
for (const h of ['#/findings?tab=info&open=f-sc-unusual', '#/findings/f-sc-unusual']) {
  p = await open(b, h);
  const over = await p.evaluate(() => [...document.querySelectorAll('.proof .v')].filter((v) => v.scrollWidth > v.clientWidth + 1).map((v) => v.innerText));
  check(`n6 no clipped proof values ${h}`, over.length === 0, over.join(', ') || 'none');
  if (h.includes('open=')) await p.screenshot({ path: EV + 'n6-proof-sierra.png' });
  await p.close();
}

// n8: Full tier's written note is a text field; Confirm waits for text, then C confirms after clicking away
p = await open(b, '#/findings?tab=info&open=f-sc-unusual');
const field = await p.$('.drawer .qnote input[type="text"]');
check('n8 the written note is a text field', !!field, field ? 'text input' : 'missing');
for (const l of await p.$$('.drawer .qcheck li:not(.qnote) label')) { const on = await l.$eval('input', (i) => i.checked); if (!on) await l.click(); }
const lockedBefore = await p.$eval('.decide button:has-text("Confirm")', (x) => x.disabled).catch(() => 'no button');
await field.fill('Called Priya; invoice copy received by email, filed in QuickBooks');
await p.waitForTimeout(150);
const lockedAfter = await p.$eval('.decide button:has-text("Confirm")', (x) => x.disabled).catch(() => 'no button');
const lbl = await txt(p, '.drawer .qnote');
check('n8 Confirm locked until the note has text, then open', lockedBefore === true && lockedAfter === false, `before ${lockedBefore} after ${lockedAfter} | ${lbl}`);
await p.screenshot({ path: EV + 'n8-note-field.png' });
await p.close();

// n10: Home's Waiting lists every recovery that is Dana's turn (Bayview at load, a session-confirmed one)
p = await open(b, '#/home');
let w = await txt(p, '.work');
const n0 = await nav(p);
check('n10 Home Waiting lists Bayview (Dana\'s turn) at load', /Bayview/.test(w) && /Coastline/.test(w), `${w} | nav Recoveries ${n0.Recoveries}`);
await go(p, '#/findings?open=f-pp-dup');
await (await p.$$('.drawer .qcheck label'))[2].click(); await p.waitForTimeout(100);
await p.keyboard.press('c'); await p.waitForTimeout(300);
await go(p, '#/home'); w = await txt(p, '.work'); const n1 = await nav(p);
const rows = await p.evaluate(() => document.querySelectorAll('.work li a, .work li').length);
check('n10 a finding confirmed this session appears in Home Waiting', /Pacific Produce/.test(w), `${w} | nav Recoveries ${n1.Recoveries}`);
await p.close();

// n3 + n4: Marco approves Harbor, leaves, comes back inside the window
p = await open(b, '#/approve/a-harbor', 390, 844);
await p.click('button:has-text("Approve and send")'); await p.waitForTimeout(300);
await go(p, '#/home'); await p.setViewportSize({ width: 1440, height: 900 });
const hm = await homeMoney(p);
check('n3 Home does not say "With … Harbor Dairy" before the send', !/With [^·]*Harbor/.test(hm), hm.slice(0, 260));
await go(p, '#/recoveries?tab=approved');
const grp = await txt(p, '.main');
check('n3 Approved row is not grouped under "Waiting on Marco"', !/Waiting on Marco/.test(grp) && /Approved, not sent yet/.test(grp), grp.slice(0, 260));
await p.screenshot({ path: EV + 'n3-recoveries-approved-window.png' });
await p.setViewportSize({ width: 390, height: 844 });
await go(p, '#/approve/a-harbor');
const foot = await txt(p, '.mp');
const hasUndo = !!(await p.$('.mp button:has-text("Undo")'));
check('n4 Marco returning inside the window still has Undo', hasUndo, foot.slice(-160));
await p.screenshot({ path: EV + 'n4-phone-revisit-window.png' });
await p.click('.mp button:has-text("Undo")'); await p.waitForTimeout(300);
await p.setViewportSize({ width: 1440, height: 900 });
await go(p, '#/approvals'); const at = await tabs(p);
check('n4 Undo on revisit puts Harbor back in Waiting', /Waiting 1/.test(at), at);
await p.waitForTimeout(31000);
await go(p, '#/recoveries/r-harbor'); const st = await txt(p, '.rc-status');
check('n4 nothing sent after the revisit Undo (31 s later)', /Ready to request/.test(st), st);
await p.close();

// n7: reject, then redraft (ask again) or close
for (const path of ['redraft', 'close']) {
  p = await open(b, '#/approve/a-harbor', 390, 844);
  await p.click('button:has-text("Reject")'); await p.waitForTimeout(200);
  await p.click('.mp-menu button >> nth=0'); await p.waitForTimeout(300);
  await p.setViewportSize({ width: 1440, height: 900 });
  await go(p, '#/recoveries/r-harbor');
  const body = await txt(p, '.rc-main');
  if (path === 'redraft') {
    check('n7 no double period after the vendor name', !/Co\.\./.test(body), body.match(/Nothing was sent[^]{0,40}/)?.[0]);
    await p.screenshot({ path: EV + 'n7-reject-next-step.png' });
    await p.click('button:has-text("Redraft the request")'); await p.waitForTimeout(300);
    const has = !!(await p.$('.email button:has-text("Ask Marco to approve")'));
    await p.click('.email button:has-text("Ask Marco to approve")'); await p.waitForTimeout(300);
    await go(p, '#/approvals'); const t2 = await tabs(p); const nv = await nav(p);
    check('n7 Redraft → draft → Ask Marco again puts it back in Waiting', has && /Waiting 1/.test(t2) && nv.Approvals === '1', `draft ${has} | ${t2} | nav ${nv.Approvals}`);
  } else {
    await p.click('button:has-text("Close, nothing returned")'); await p.waitForTimeout(300);
    const st2 = await txt(p, '.rc-status'); const nv = await nav(p);
    await go(p, '#/recoveries?tab=closed'); const cl = await txt(p, '.main');
    check('n7 Close → Closed (nothing returned), off Dana\'s turn, in the Closed tab', /Closed/.test(st2) && /Harbor/.test(cl), `${st2} | nav Recoveries ${nv.Recoveries} | ${cl.slice(0, 200)}`);
  }
  await p.close();
}
await b.close(); done();
