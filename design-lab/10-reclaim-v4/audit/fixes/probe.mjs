// Measurements behind fixes.md (one line per check). Usage: node probe.mjs [baseUrl]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const B = (process.argv[2] ?? 'http://localhost:5581/').replace(/\/?$/, '/');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1512, height: 945 } });
const go = async (r) => { await p.goto(B + r); await p.waitForTimeout(600); };
const out = (k, v) => console.log(`${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
const cut = () => p.evaluate(() => [...document.querySelectorAll('.ell, .tag, .nm, .tx, .h-value')].filter((e) => e.offsetWidth && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim().slice(0, 30)));
const rect = (s) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { top: Math.round(r.top), right: Math.round(innerWidth - r.right), bottom: Math.round(innerHeight - r.bottom), w: Math.round(r.width) }; }, s);

await go('#/approvals'); out('1 approvals status cell', await p.locator('.ap-table tbody td').nth(3).innerText());
await go('#/approvals?id=a-harbor'); out('1 detail Status row', await p.locator('.ap-fields div', { hasText: 'Status' }).innerText());
await go('#/recoveries'); out('1 recoveries harbor row', await p.locator('.rc-row', { hasText: 'Harbor' }).innerText());
await go('#/recoveries/r-harbor'); out('1 recovery page latest-update tag', await p.locator('.rc-meta .tag').innerText());
await go('#/findings/f-sc-unusual'); out('3 finding page: window bottom minus pane bottoms', await p.evaluate(() => [...document.querySelectorAll('.mf-review, .mf-pane')].map((e) => innerHeight - Math.round(e.getBoundingClientRect().bottom))));
await go('#/recoveries/r-sierra'); out('4 Progress "Returned" colour', await p.locator('.rc-prog .legend b.returned').evaluate((e) => getComputedStyle(e).color));
await go('#/payments?open=18-4410-2291'); out('5 payments split: clipped text', await cut());
await go('#/payments?open=18-4410-2291&page=2'); out('5 payments split p2: clipped text', await cut());
await go('#/vendors'); out('6 vendors: clipped text', await cut());
await go('#/findings?open=f-pp-dup'); out('7 drawer placement', await rect('.v4-drawer'));
await go('#/payments?open=18-4410-2291'); out('7 payment panel placement', await rect('.rec-panel'));
await go('#/home'); await p.keyboard.press('/'); await p.waitForTimeout(300); out('7 Ask panel placement', await rect('.v4-askp'));
out('7 Ask panel: page reflows (main right edge vs panel left)', await p.evaluate(() => [Math.round(document.querySelector('.main').getBoundingClientRect().right), Math.round(document.querySelector('.v4-askp').getBoundingClientRect().left)]));
await go('#/settings'); await p.keyboard.press('/'); await p.waitForTimeout(300); out('7 Ask panel on Settings (no band)', await rect('.v4-askp'));
for (const r of ['#/home', '#/findings', '#/findings?open=f-pp-dup', '#/findings/f-sc-unusual', '#/payments', '#/payments?open=18-4410-2291', '#/vendors', '#/vendors/sierra', '#/vendors/sierra?tab=spend', '#/insights', '#/ask?t=q-duplicates', '#/ask?t=q-sierra-november', '#/recoveries', '#/recoveries/r-harbor', '#/approvals', '#/approvals?id=a-harbor', '#/settings']) {
  // a flat amount is one text node holding "$x.yy"; a drawn <Amount> splits the cents into their own span
  await go(r); out(`8 flat money text nodes on ${r}`, await p.evaluate(() => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const hits = []; let n;
    while ((n = w.nextNode())) { if (n.parentElement.closest('svg, .email, .msg')) continue; hits.push(...(n.textContent.match(/\$[\d,]+\.\d\d/g) ?? [])); }
    return hits; }));
}
await go('#/home'); await p.keyboard.press('Control+k'); await p.waitForTimeout(200); await p.keyboard.type('sierra'); await p.waitForTimeout(200);
out('8 palette amounts drawn with .amt', await p.locator('.palette .amt').count());
const icons = {};
for (const [r, sel] of [['#/home', '.h-acts .btn'], ['#/findings', '.mf-titlerow .btn'], ['#/payments', '.rec-title .btn']]) { await go(r); icons[r] = await p.locator(sel, { hasText: 'Import payments' }).locator('svg').innerHTML(); }
out('9 Import payments drawings identical on Home/Findings/Payments', new Set(Object.values(icons)).size === 1);
await go('#/vendors/sierra'); out('10 vendor page "View all"/"Spend chart" colour', await p.locator('.rec-h .link').first().evaluate((e) => getComputedStyle(e).color));
await go('#/approvals?id=a-harbor'); out('10 "Open recovery" colour', await p.locator('a', { hasText: 'Open recovery' }).evaluate((e) => getComputedStyle(e).color));
await go('#/findings/f-sc-unusual'); out('11 finding page verdict is a tag', await p.locator('.mf-rvcard-foot .tag').count());
out('21 source chips on finding page (classes)', await p.locator('.src').evaluateAll((els) => [...new Set(els.map((e) => e.className.trim()))]));
await go('#/ask?t=q-sierra-november'); out('12 favicon slots', await p.locator('.favs').count());
await go('#/recoveries/r-bayview'); out('13 bayview axis labels', await p.locator('.rc-prog .axis span').allInnerTexts());
await go('#/recoveries'); out('14 tab vs band counts', [await p.getByRole('tab', { name: /With vendor/ }).innerText(), await p.locator('.rc-band', { hasText: 'With vendor' }).innerText()]);
await go('#/ask?t=q-sierra-november'); out('16 primaries on Ask page', await p.locator('.btn.primary').count());
await go('#/approvals?id=a-harbor'); out('17 chevron x vs content x', await p.evaluate(() => { const h = document.querySelector('.ap-sec h2 button'); return [Math.round(h.querySelector('.i').getBoundingClientRect().left), Math.round(document.querySelector('.ap-title').getBoundingClientRect().left)]; }));
await go('#/approvals?tab=decided'); out('18 decided column header', await p.locator('.ap-table th').nth(2).innerText());
for (const r of ['#/findings', '#/vendors', '#/insights', '#/payments', '#/approvals']) { await go(r); out(`19 title ${r}`, await p.evaluate(() => { const h = document.querySelector('h1'); const x = h.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.top)]; })); }
await go('#/recoveries/r-coastline'); out('20 latest-update avatars', await p.locator('.rc-by').innerHTML().then((h) => (h.includes('avatar') ? 'avatar' : 'doc icon')));
await go('#/findings'); await p.keyboard.press('/'); await p.waitForTimeout(400); out('22 toolbar height with Ask docked', await p.locator('.mf-toolbar').evaluate((e) => e.offsetHeight));
out('22 clipped cells with Ask docked', await cut());
await go('#/vendors/sierra?tab=spend'); out('23 spend reading border', await p.locator('.sc-reading').evaluate((e) => { const c = getComputedStyle(e); return `${c.borderTopWidth} top / ${c.borderLeftStyle} left, bg ${c.backgroundColor}`; }));
await go('#/payments?open=18-4410-2291'); out('23 payment panel boxes inside', await p.locator('.rec-panel .card, .rec-panel .rec-mini').evaluateAll((els) => els.map((e) => `${e.className} border ${getComputedStyle(e).borderTopWidth} shadow ${getComputedStyle(e).boxShadow !== 'none'}`)));
await go('#/home'); out('24 To review line', [await p.locator('.h-foot .h-value').first().innerText(), await p.locator('.h-foot .h-value').first().evaluate((e) => e.scrollWidth <= e.clientWidth)]);
await go('#/vendors/sierra'); out('26 record column rule bottom vs page bottom (scrolled to end)', await p.evaluate(() => { const m = document.querySelector('.main'); m.scrollTop = m.scrollHeight; return Math.round(m.getBoundingClientRect().bottom - document.querySelector('.rec-left').getBoundingClientRect().bottom); }));
await go('#/findings?tab=all'); out('28 verdict tones', await p.locator('.mf-tbl .verdict').evaluateAll((els) => [...new Set(els.map((e) => `${e.textContent}:${e.classList[1]}`))]));
await b.close();
