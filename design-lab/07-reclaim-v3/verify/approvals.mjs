// Phase 7 fix verification for B2 and M2: every approval leaves Waiting once decided, and its phone page offers no
// live Approve afterwards (Harbor, Bayview, and a finding confirmed in this session). Usage: node approvals.mjs <base> <outDir>
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B = 'http://localhost:5547/', out = '.'] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const errs = [];
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) || m.text().includes('Assertion')) errs.push(m.text()); });
p.on('pageerror', (e) => errs.push('pageerror ' + e.message));
const go = async (h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(350); };
const txt = (sel) => p.evaluate((s) => document.querySelector(s)?.innerText.replace(/\s+/g, ' ') ?? '(none)', sel);
const nav = () => p.evaluate(() => [...document.querySelectorAll('.side .nav-item')].slice(1, 4).map((a) => a.textContent).join(' '));
const L = (...a) => console.log(...a);

await p.goto(B + '#/findings?open=f-pp-dup', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
// M2: confirm Pacific Produce (proof completed first, B1) and find it in Recoveries as Ready to request.
await p.evaluate(() => document.querySelectorAll('.drawer .qcheck input:not(:checked)').forEach((i) => i.click()));
await p.keyboard.press('c'); await p.waitForTimeout(300);
await go('#/recoveries');
L('M2 recoveries after confirming Pacific', await txt('.rc-tbl'), '| nav', await nav());
await go('#/home');
L('M2 home', await p.evaluate(() => document.querySelector('.main').innerText.replace(/\s+/g, ' ').match(/Ready to request \$[\d,.]+ [^O]*/)?.[0]));

for (const [rid, aid] of [['r-bayview', 'a-bayview'], ['r-f-pp-dup', 'a-f-pp-dup']]) {
  await go(`#/recoveries/${rid}`);
  await p.click('button:has-text("Draft the request")'); await p.waitForTimeout(250);
  if (rid === 'r-f-pp-dup') { await p.screenshot({ path: `${out}/pacific-request-drafted.png` }); L('draft', await txt('.email')); }
  await p.click('button:has-text("Ask Marco to approve")'); await p.waitForTimeout(300);
}
await go('#/approvals');
L('A0 approvals waiting', await txt('.tabs'), '|', await txt('.ap-list'), '| nav', await nav());

for (const aid of ['a-harbor', 'a-bayview', 'a-f-pp-dup']) {
  await go(`#/approve/${aid}`);
  await p.click('button:has-text("Approve and send")'); await p.waitForTimeout(300);
  L(`A1 ${aid} phone during window`, await txt('.mp-foot'), '| status', await txt('.apsum .g, .apsum'));
}
await go('#/approvals');
L('A2 approvals during window', await txt('.tabs'), '|', await txt('.ap-list'), '| nav', await nav());
await go('#/approve/a-bayview');
L('A3 bayview phone revisit during window', await txt('.mp'), '| buttons', await p.evaluate(() => [...document.querySelectorAll('.mp button')].map((x) => x.textContent).join(',') || 'none'));
await p.waitForTimeout(31000);
for (const aid of ['a-harbor', 'a-bayview', 'a-f-pp-dup']) {
  await go(`#/approve/${aid}`);
  L(`A4 ${aid} phone revisit after send`, await txt('.mp-said'), '| buttons', await p.evaluate(() => [...document.querySelectorAll('.mp button')].map((x) => x.textContent).join(',') || 'none'));
}
await p.setViewportSize({ width: 390, height: 844 });
await go('#/approve/a-bayview'); await p.screenshot({ path: `${out}/bayview-phone-revisit.png` });
await p.setViewportSize({ width: 1440, height: 900 });
await go('#/recoveries?tab=vendor');
L('A5 recoveries With vendor', await txt('.rc-tbl'), '| nav', await nav());
await go('#/approvals?tab=decided');
L('A6 approvals decided', await txt('.tabs'), '|', await txt('.ap-list'));
await go('#/home');
L('A7 home', await p.evaluate(() => document.querySelector('.main').innerText.replace(/\s+/g, ' ').match(/Money coming back.*?Found in November/)?.[0]));
L('console errors:', errs.length ? errs.join(' | ') : 'none');
await b.close();
