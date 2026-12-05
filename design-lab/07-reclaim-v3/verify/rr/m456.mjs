// M4 Recoveries tabs and counts · M5 Tab/Enter through Findings rows · M6 dark mode by OS and by Settings, with contrast.
import { chromium, open, go, txt, tabs, check, done, EV } from './lib.mjs';
const b = await chromium.launch({ args: ['--disable-lcd-text'] });

// ---------- M4
let p = await open(b, '#/recoveries');
for (const t of ['ready', 'approved', 'vendor', 'returned', 'closed']) {
  await go(p, `#/recoveries?tab=${t}`);
  const r = await p.evaluate(() => {
    const cur = document.querySelector('.tabs [aria-current], .tabs .on, .tabs .cur');
    return { tab: cur?.innerText.replace(/\s+/g, ' '), rows: document.querySelectorAll('.rc-tbl .tr').length, foot: document.querySelector('.lfoot')?.textContent, statuses: [...document.querySelectorAll('.rc-tbl .tr')].map((x) => x.children[4].innerText.trim()) };
  });
  const n = Number((r.tab ?? '').match(/\d+$/)?.[0] ?? 0);
  check(`M4 tab ${t}: count = rows = footer`, n === r.rows && (r.foot ?? '').startsWith(String(r.rows)), r);
}
await go(p, '#/recoveries'); await p.screenshot({ path: EV + 'm4-recoveries-tabs.png' });

// ---------- M5
await go(p, '#/findings');
const stops = [];
for (let i = 0; i < 40; i++) {
  await p.keyboard.press('Tab');
  stops.push(await p.evaluate(() => { const e = document.activeElement; return `${e.getAttribute('role') ?? e.tagName}:${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 28)}`; }));
}
console.log('    tab stops:', stops.join(' > '));
const rowStops = stops.filter((s) => s.startsWith('row:'));
check('M5 Tab reaches every Findings row (8)', rowStops.length >= 8, rowStops.length);
// focus ring visible on a row
await p.focus('.tbl .tr:nth-of-type(3)').catch(() => {});
const ring = await p.evaluate(() => { const e = document.querySelector('.tbl [role=row][tabindex="0"]'); e.focus(); const cs = getComputedStyle(e); return { outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, shadow: cs.boxShadow }; });
check('M5 focused row shows a focus ring', !/none 0px/.test(ring.outline) || ring.shadow !== 'none', ring);
// Enter opens the focused row (the 2nd row)
await p.evaluate(() => document.querySelectorAll('.tbl [role=row][tabindex="0"]')[1].focus());
await p.keyboard.press('Enter'); await p.waitForTimeout(300);
const h = await p.evaluate(() => location.hash);
check('M5 Enter on a focused row opens its drawer', /open=f-nl-dup/.test(h), h);
await p.screenshot({ path: EV + 'm5-enter-opens-row.png' });
// Esc returns focus somewhere sensible
await p.keyboard.press('Escape'); await p.waitForTimeout(250);
const back = await p.evaluate(() => { const e = document.activeElement; return `${e.tagName} ${e.getAttribute('aria-label') ?? ''}`; });
check('M5 after Esc focus returns to the row (not BODY)', !/^BODY/.test(back), back);
await p.close();

// ---------- M6 dark by OS
const shots = [['#/home', 'home'], ['#/findings', 'findings'], ['#/findings?open=f-pp-dup', 'drawer'], ['#/ask', 'ask'], ['#/settings', 'settings']];
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: 'dark' });
p = await ctx.newPage();
await p.goto('http://localhost:5549/#/home', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
const bg = await p.evaluate(() => getComputedStyle(document.body).backgroundColor + ' | main ' + getComputedStyle(document.querySelector('.main')).backgroundColor);
check('M6 OS dark: canvas goes dark with no setting', /rgb\(14, 16, 15\)/.test(bg), bg);
for (const [hash, name] of shots) { await go(p, hash); await p.waitForTimeout(250); await p.screenshot({ path: `${EV}m6-dark-${name}.png` }); }
// contrast of grey inks, the dashed mark and the risk box in dark
await go(p, '#/findings?open=f-pp-dup');
const ct = await p.evaluate(() => {
  const hex = (c) => c.match(/\d+/g).slice(0, 3).map(Number);
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b2) => { const [x, y] = [lum(hex(a)), lum(hex(b2))].sort((m, n) => n - m); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
  const root = getComputedStyle(document.documentElement);
  const v = (n) => { const d = document.createElement('span'); d.style.color = `var(${n})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };
  const canvas = v('--canvas'), side = v('--surface-sidebar'), sunk = v('--surface-sunken');
  const vw = document.querySelector('.drawer .vline [class*=verdict], .drawer .vline span');
  const dash = vw ? getComputedStyle(vw) : null;
  const drawerBg = getComputedStyle(document.querySelector('.drawer')).backgroundColor;
  return {
    ink2: ratio(v('--ink-2'), canvas), ink3: ratio(v('--ink-3'), canvas), ink3_side: ratio(v('--ink-3'), side), ink3_sunken: ratio(v('--ink-3'), sunk), ink4: ratio(v('--ink-4'), canvas),
    dash: dash ? `${dash.textDecorationStyle || ''} ${dash.textDecorationColor} ${dash.borderBottomStyle} ${dash.borderBottomColor}` : 'none',
    dashRatio: dash ? ratio(dash.borderBottomStyle === 'dashed' ? dash.borderBottomColor : dash.textDecorationColor, drawerBg) : null,
    drawerBg, focus: root.getPropertyValue('--focus-ring'), returned: ratio(v('--returned'), canvas), riskInk: ratio(v('--risk-ink'), v('--risk-fill')),
    search: (() => { const s = document.querySelector('.band .search .ph'); return s ? ratio(getComputedStyle(s).color, getComputedStyle(s.closest('.search')).backgroundColor) : null; })(),
  };
});
console.log('    dark contrast', JSON.stringify(ct));
check('M6 dark ink-3 >= 4.5 on canvas, sidebar, sunken', ct.ink3 >= 4.5 && ct.ink3_side >= 4.5 && ct.ink3_sunken >= 4.5, ct);
check('M6 dark dashed mark >= 3:1', (ct.dashRatio ?? 0) >= 3, `${ct.dash} ratio ${ct.dashRatio}`);
check('M6 dark band Search label >= 4.5', (ct.search ?? 0) >= 4.5, ct.search);
await ctx.close();

// ---------- M6 by the Appearance setting (OS light -> Dark; OS dark -> Light)
for (const [os, pick, want] of [['light', 'Dark', 'rgb(14, 16, 15)'], ['dark', 'Light', 'rgb(255, 255, 255)']]) {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: os });
  const q = await c.newPage();
  await q.goto('http://localhost:5549/#/settings?tab=appearance', { waitUntil: 'networkidle' }); await q.waitForTimeout(300);
  const has = await q.$(`.st-seg button:has-text("${pick}")`) ?? await q.$(`button[role=radio]:has-text("${pick}")`);
  if (!has) { check(`M6 Appearance has ${pick}`, false, 'no control'); continue; }
  await has.click(); await q.waitForTimeout(200);
  const bgc = await q.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await q.reload({ waitUntil: 'networkidle' }); await q.waitForTimeout(300);
  const after = await q.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check(`M6 OS ${os} + Appearance ${pick}: applies and survives reload`, bgc === want && after === want, `${bgc} / after reload ${after}`);
  if (pick === 'Dark') await q.screenshot({ path: EV + 'm6-appearance-dark-settings.png' });
  await c.close();
}
await b.close(); done();
