// Style census: for every route, collect computed font families, sizes/weights, colours, radii, button looks, row heights,
// then judge each route against SYSTEM.md's "Gate" and count button variants app-wide.
// Usage (Git Bash: prefix MSYS_NO_PATHCONV=1): node audit/census.mjs [baseUrl]   default http://localhost:5543/
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const B = (process.argv[2] ?? 'http://localhost:5543/').replace(/\/?$/, '/');
const routes = ['#/home','#/findings','#/findings?open=f-pp-dup','#/findings/f-sc-unusual','#/payments?pay=p-1','#/vendors','#/vendors/sierra','#/recoveries','#/recoveries/r-coastline','#/approvals','#/approvals?id=a-harbor','#/insights','#/ask','#/settings','#/system'];

// SYSTEM.md "Type" table as computed size/line/weight (avatars use --t-label 500, tags --t-small 500, buttons and tabs --t-ui 500).
const TYPE_OK = new Set(['12px/16px/400', '12px/16px/500', '13px/20px/400', '13px/20px/500', '14px/20px/400', '14px/20px/500', '15px/24px/400', '20px/28px/500', '28px/36px/500', '32px/40px/500', '18px/18px/650']);
const FONTS_OK = new Set(['Geist', 'Schibsted Grotesk', 'Geist Mono']);
const RADII_OK = new Set(['0px', '4px', '8px', '12px', '16px', '999px', '50%']);
const ROWS_OK = new Set([36, 44, 50]);
// Every chromatic colour must be one of these tokens' live values: the accent, the status tints and inks, --returned, charts.
const PALETTE = ['--accent', '--accent-hover', '--accent-ink', '--accent-tint', '--risk-fill', '--risk-ink', '--caution-fill', '--caution-ink',
  '--positive-fill', '--positive-ink', '--returned', '--chart-1', '--chart-2', '--chart-flag', '--focus-ring',
  '--hue-clay', '--hue-clay-tint', '--hue-clay-ink', '--hue-ochre', '--hue-ochre-tint', '--hue-ochre-ink',
  '--hue-slate', '--hue-slate-tint', '--hue-slate-ink', '--hue-plum', '--hue-plum-tint', '--hue-plum-ink', '--hue-green-tint'];

const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1512, height: 945 } });
const all = {}, gate = {}, buttons = {}, shellButtons = {};
for (const r of routes) {
  await p.goto(B + r); await p.waitForTimeout(700);
  if (r === '#/findings') { await p.keyboard.press('/'); await p.waitForTimeout(400); }
  const res = await p.evaluate(({ PALETTE }) => {
    const inc = (o, k) => { o[k] = (o[k] || 0) + 1; };
    const fam = {}, type = {}, typeMain = {}, ink = {}, bg = {}, rad = {}, btn = {}, shellBtn = {}, rows = {}, border = {}, chroma = {};
    // colour helpers: parse rgb()/rgba(), and say whether a colour is chromatic (not a grey)
    const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
    const chromatic = (s) => { const [r, g, b, a = 1] = rgb(s); if (a === 0 || r === undefined) return false;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx - mn > 24; };
    const probe = document.createElement('i'); document.body.append(probe);
    const allowed = new Set();
    for (const t of PALETTE) {
      const v = getComputedStyle(document.documentElement).getPropertyValue(t).trim();
      for (const m of v.match(/#[0-9a-f]{3,8}|rgba?\([^)]*\)/gi) || []) { probe.style.color = m; allowed.add(getComputedStyle(probe).color); }
    }
    probe.remove();
    const inShell = (e) => !!e.closest('.side, .band, .fab');
    for (const e of document.querySelectorAll('body *')) {
      const c = getComputedStyle(e); const rect = e.getBoundingClientRect();
      if (rect.width === 0 || c.visibility === 'hidden' || c.display === 'none') continue;
      const hasText = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (hasText) {
        inc(fam, c.fontFamily.split(',')[0].replace(/"/g, '').trim());
        const k = `${c.fontSize}/${c.lineHeight}/${c.fontWeight}`; inc(type, k);
        if (!inShell(e) && !e.closest('.cents')) inc(typeMain, k); // cents are part of the amount's own token
        if (!e.closest('.avatar.tinted')) inc(ink, c.color); // a tinted avatar's letters are the vendor's mark, checked against PALETTE below, not a text ink
        if (chromatic(c.color)) inc(chroma, c.color);
      }
      if (c.backgroundColor !== 'rgba(0, 0, 0, 0)') { inc(bg, c.backgroundColor); if (chromatic(c.backgroundColor)) inc(chroma, c.backgroundColor); }
      if (c.borderRadius !== '0px') inc(rad, c.borderRadius);
      if (c.borderTopWidth !== '0px' && c.borderTopStyle !== 'none') { inc(border, `${c.borderTopWidth} ${c.borderTopColor}`); if (chromatic(c.borderTopColor)) inc(chroma, c.borderTopColor); }
      const isBtn = e.tagName === 'BUTTON' || e.classList.contains('btn') || e.getAttribute('role') === 'button';
      const drawn = c.backgroundColor !== 'rgba(0, 0, 0, 0)' || (c.borderTopWidth !== '0px' && c.borderTopStyle !== 'none') || e.classList.contains('btn');
      // a "button" for the gate: a drawn control, not a tab or filter chip (their own components), not a forced hover
      // state on #/system. The shell frame (band search, circles, Ask pill, Command button) is listed apart, as SYSTEM's
      // 40 controls; disabled buttons share their kind's look (opacity is not part of the signature).
      if (isBtn && drawn && e.getAttribute('role') !== 'tab' && !e.parentElement?.closest('.tabs') && !e.classList.contains('chip') && !e.classList.contains('is-hover'))
        inc(inShell(e) ? shellBtn : btn, `${Math.round(rect.height)}h r${c.borderRadius} bg${c.backgroundColor} fg${c.color} bd${c.borderTopWidth === '0px' ? 'none' : c.borderTopColor} ${c.fontSize}/${c.fontWeight}`);
      if ((e.tagName === 'TR' || e.getAttribute('role') === 'row' || /\brow\b/.test(e.className?.baseVal ?? e.className)) && !inShell(e)) inc(rows, Math.round(rect.height));
    }
    const top = (o, n = 12) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
    return {
      summary: { fam: top(fam), type: top(type, 14), ink: top(ink, 10), bg: top(bg, 10), rad: top(rad, 8), border: top(border, 6), btn: top(btn, 8), rows: top(rows, 6) },
      fam: Object.keys(fam), typeMain: Object.keys(typeMain), ink: Object.keys(ink), rad: Object.keys(rad), rows: Object.keys(rows).map(Number),
      offPalette: Object.keys(chroma).filter((x) => !allowed.has(x)), btn: Object.keys(btn), shellBtn: Object.keys(shellBtn),
    };
  }, { PALETTE });
  all[r] = res.summary;
  for (const k of res.btn) buttons[k] = (buttons[k] || 0) + 1;
  for (const k of res.shellBtn) shellButtons[k] = (shellButtons[k] || 0) + 1;
  const badRad = res.rad.filter((v) => v.split(' ').some((x) => !RADII_OK.has(x)));
  const badType = res.typeMain.filter((t) => !TYPE_OK.has(t));
  const badFont = res.fam.filter((f) => !FONTS_OK.has(f));
  gate[r] = {
    fonts: [res.fam.length <= 3 && !badFont.length, `${res.fam.length} (${res.fam.join(', ')})`],
    type: [res.typeMain.length <= 9 && !badType.length, `${res.typeMain.length} combos${badType.length ? `, off-table: ${badType.join(' ')}` : ''}`],
    ink: [res.ink.length <= 10, `${res.ink.length} text colours`],
    accent: [!res.offPalette.length, res.offPalette.length ? `off-palette: ${res.offPalette.join(' ')}` : 'indigo + status + returned only'],
    radii: [!badRad.length, badRad.length ? `off: ${badRad.join(' · ')}` : 'ok'],
    rows: [res.rows.every((h) => ROWS_OK.has(h)), res.rows.length ? `heights ${[...new Set(res.rows)].sort((a, b) => a - b).join(', ')}` : 'no rows'],
  };
}
console.log(JSON.stringify(all, null, 1));

console.log('\n=== Gate (SYSTEM.md) per route ===');
for (const [r, g] of Object.entries(gate)) {
  const pass = Object.values(g).every(([ok]) => ok);
  console.log(`\n${pass ? 'PASS' : 'FAIL'}  ${r}`);
  for (const [k, [ok, note]] of Object.entries(g)) console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${k.padEnd(6)} ${note}`);
}
const variants = Object.keys(buttons);
console.log(`\n=== Buttons, app-wide: ${variants.length} visual variants (gate: at most 5) ${variants.length <= 5 ? 'PASS' : 'FAIL'} ===`);
for (const [k, n] of Object.entries(buttons).sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(2)} route(s)  ${k}`);
console.log(`\nShell frame controls (not counted above): ${Object.keys(shellButtons).length}`);
for (const [k, n] of Object.entries(shellButtons).sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(2)} route(s)  ${k}`);
console.log('\nNote: #/system shows every token on one page, so its type and ink counts exceed the per-route limits by design.');
console.log('Note: routes load in one page session, so the Ask panel opened with "/" on #/findings stays docked on later routes (as in census-before).');
const passed = Object.values(gate).filter((g) => Object.values(g).every(([ok]) => ok)).length;
console.log(`\n${passed} of ${routes.length} routes pass the gate.`);
await b.close();
