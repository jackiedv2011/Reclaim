// Every route: console errors, page errors, banned words in rendered text, and a few minors (m1, m8, m9, m13, m14, m17, m18).
import { chromium, B, open, go, txt, check, done, errs, EV } from './lib.mjs';
const findings = ['f-pp-dup', 'f-nl-dup', 'f-pp-disc', 'f-sc-disc', 'f-gs-bank', 'f-sc-unusual', 'f-vf-shared', 'f-hd-window', 'f-nl-window', 'f-be-over', 'f-sc-dup', 'f-hd-dup', 'f-cp-over'];
const vendors = ['sierra', 'pacific', 'harbor', 'northwind', 'coastline', 'golden', 'valley', 'bayview', 'mission', 'redwood'];
const routes = [
  '#/home', ...['review', 'info', 'risk', 'prevention', 'dismissed', 'all'].map((t) => `#/findings?tab=${t}`),
  ...findings.map((f) => `#/findings/${f}`), ...findings.slice(0, 9).map((f) => `#/findings?tab=all&open=${f}`),
  '#/recoveries', ...['approved', 'vendor', 'returned', 'closed'].map((t) => `#/recoveries?tab=${t}`),
  ...['r-sierra', 'r-harbor', 'r-coastline', 'r-bayview'].map((r) => `#/recoveries/${r}`), '#/recoveries/r-coastline?at=night',
  '#/approvals', '#/approvals?tab=decided', '#/approve/a-harbor', '#/approve/a-harbor?at=night', '#/approve/a-coastline', '#/approve/a-sierra', '#/approve/a-nope',
  '#/payments', '#/payments?vendor=sierra&min=5000', '#/vendors', ...vendors.map((v) => `#/vendors/${v}`), '#/vendors?preview=sierra',
  '#/insights', '#/ask', ...['checks', 'ai', 'notifications', 'plan', 'team', 'appearance', 'data'].map((t) => `#/settings?tab=${t}`), '#/settings?plan=free', '#/nowhere',
];
const BANNED = [/\bsupplier/i, /\baudit/i, /\bowed?\b/i, /\bfraud/i, /\bsavings?\b|\bsaved\b|\bprotected\b/i, /\bpotential\b|\bcandidate\b/i, /\brecovered\b/i, /\bverified\b/i];
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const p = await open(b, '#/home');
const hits = [];
for (const r of routes) {
  await p.goto(B + r, { waitUntil: 'networkidle' }); await p.waitForTimeout(250);
  const t = await p.evaluate(() => document.body.innerText);
  for (const re of BANNED) { const m = t.match(new RegExp(`.{0,50}${re.source}.{0,40}`, 'i')); if (m) hits.push(`${r} :: ${m[0].replace(/\s+/g, ' ')}`); }
}
console.log('    routes visited:', routes.length);
check('no banned D2 words on any route', hits.length === 0, hits.join(' || ') || 'none');
check('no console errors or page errors on any route', errs.length === 0, errs.join(' | ') || 'none');

// m8 chart labels
await go(p, '#/vendors/sierra'); const vs = await txt(p, '.page');
check('m8 vendor chart labelled "Paid each month", average in the reading', /Paid each month/.test(vs), vs.match(/.{0,80}(Paid each month|Average bill).{0,80}/)?.[0]);
await go(p, '#/insights'); const ins = await txt(p, '.page');
check('m8 insights chart label', !/Average bill \$2,012\.33, up 18%/.test(ins), ins.match(/.{0,60}(Paid each month|Average bill).{0,60}/)?.[0]);
// m13 direct link to a Needs info finding
await go(p, '#/findings/f-sc-unusual'); const fp = await txt(p, '.page');
check('m13 direct link to a Needs info finding resolves its tab', !/Not in this list/.test(fp), fp.slice(0, 160));
// m17 ⌘K Sierra
await p.keyboard.press('Control+k'); await p.waitForTimeout(200); await p.keyboard.type('Sierra'); await p.waitForTimeout(200);
const pk = await txt(p, '.palette-list'); await p.keyboard.press('Escape');
check('m17 ⌘K lists the Sierra $6,800 duplicate under Recoveries only', /Recoveries Sierra Coffee Supply · INV-3305/.test(pk) && !/Findings[^]*Duplicate payment \$6,800/.test(pk), pk.slice(0, 300));
// m18 To review hides Status column
await go(p, '#/findings'); const hdr = await txt(p, '.tbl .th');
check('m18 To review has no Status column', !/Status/.test(hdr), hdr);
// m14 phone wording
await p.setViewportSize({ width: 390, height: 844 }); await go(p, '#/approve/a-harbor');
const ph = await txt(p, '.mp');
check('m14 no "check Check 1044"', !/check Check/i.test(ph), ph.match(/.{0,50}1044.{0,20}/)?.[0]);
await p.screenshot({ path: EV + 'phone-harbor-390.png' });
const fit = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, btn: (() => { const b2 = [...document.querySelectorAll('button')].find((x) => x.textContent.startsWith('Approve')); const r = b2.getBoundingClientRect(); return [r.top, r.bottom, r.height]; })() }));
check('phone 390x844: no horizontal scroll, Approve pinned in view and >= 44 px', fit.sw <= 390 && fit.btn[1] <= 844 && fit.btn[2] >= 44, fit);
await p.setViewportSize({ width: 1440, height: 900 });
// m9 light contrast: band Search label, "Not in ..." proof values, failed-check dashes
await go(p, '#/findings?tab=info&open=f-sc-unusual');
await p.click('.drawer .more').catch(() => {});
const m9 = await p.evaluate(() => {
  const hex = (c) => c.match(/\d+/g).slice(0, 3).map(Number);
  const lum = ([r, g, b2]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b2); };
  const ratio = (a, c) => { const [x, y] = [lum(hex(a)), lum(hex(c))].sort((m, n) => n - m); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
  const s = document.querySelector('.band .search .ph');
  const notIn = [...document.querySelectorAll('.drawer .ink4')].map((e) => `${e.textContent.trim()} ${ratio(getComputedStyle(e).color, 'rgb(255,255,255)')}`);
  const dash = document.querySelector('.drawer .checks .dash');
  return { search: s ? ratio(getComputedStyle(s).color, getComputedStyle(s.closest('.search')).backgroundColor) : null, notIn, dash: dash ? getComputedStyle(dash).backgroundColor + ' ' + getComputedStyle(dash).borderTopColor : 'none' };
});
console.log('    m9', JSON.stringify(m9));
check('m9 band Search label >= 4.5:1 in light', (m9.search ?? 0) >= 4.5, m9.search);
check('m9 no --ink-4 text in the drawer ("Not in ..." proof values)', m9.notIn.length === 0, m9.notIn.join(', '));
await p.screenshot({ path: EV + 'm9-not-in-ink4.png' });
await b.close(); done();
