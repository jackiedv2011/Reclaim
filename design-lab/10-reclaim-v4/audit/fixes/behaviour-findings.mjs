// Findings behaviour after the fix pass (the findings migrator left only behaviour.txt): triage keys, the proof gate,
// "Finish the checks" (item 15), Undo, Dismiss reasons, grouping, the Ask dock and one primary (item 16), the finding page.
// Usage: node behaviour-findings.mjs [baseUrl]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const B = (process.argv[2] ?? 'http://localhost:5581/').replace(/\/?$/, '/');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1512, height: 945 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
const res = []; const ok = (name, cond) => res.push(`${cond ? 'ok  ' : 'FAIL'} ${name}`);
const url = () => p.url().slice(p.url().indexOf('#'));
const confirm = () => p.locator('.v4-drawer .btn.primary', { hasText: 'Confirm' });

await p.goto(B + '#/findings'); await p.waitForTimeout(600);
await p.locator('[role="row"][aria-label^="Pacific Produce Co., Duplicate"]').click(); await p.waitForTimeout(300);
ok(`row click opens drawer ${url()}`, url().includes('open=f-pp-dup'));
await p.keyboard.press('j'); await p.waitForTimeout(200); ok(`J moves to next ${url()}`, url().includes('open=f-nl-dup'));
await p.keyboard.press('k'); await p.waitForTimeout(200); ok('K moves back', url().includes('open=f-pp-dup'));
ok('proof gate: Confirm disabled while checks left', await confirm().isDisabled());
await p.keyboard.press('c'); await p.waitForTimeout(200); ok('C does nothing while gated', url().includes('open=f-pp-dup'));
// item 15: the reason is one click away; the checklist heading is above the fold without scrolling
const head = await p.locator('.v4-drawer .mf-checks').evaluate((ul) => {
  const label = ul.previousElementSibling.getBoundingClientRect(); const body = ul.closest('.panel-body').getBoundingClientRect();
  return label.bottom <= body.bottom; });
ok('checklist heading above the fold', head);
await p.getByRole('button', { name: 'Finish the checks' }).click(); await p.waitForTimeout(700);
const focus = await p.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); const body = a.closest('.panel-body')?.getBoundingClientRect();
  return { inList: !!a.closest('.mf-checks'), unchecked: a.type === 'checkbox' ? !a.checked : !a.value, visible: !!body && r.top >= body.top && r.bottom <= body.bottom }; });
ok(`Finish the checks focuses the first open item, in view (${JSON.stringify(focus)})`, focus.inList && focus.unchecked && focus.visible);
await p.keyboard.press('Space'); await p.waitForTimeout(200);
ok('proof gate opens after checks', !(await confirm().isDisabled()));
await p.locator('.v4-drawer').click({ position: { x: 200, y: 20 } }); // focus out of the checkbox so C is a triage key
await p.keyboard.press('c'); await p.waitForTimeout(300); ok(`C confirms and advances ${url()}`, url().includes('open=f-nl-dup'));
const row = await p.locator('[role="row"][aria-label^="Pacific Produce Co., Duplicate"]').innerText();
ok(`row after confirm shows Ready to request`, row.includes('Ready to request'));
await p.getByRole('button', { name: 'Undo' }).click(); await p.waitForTimeout(300);
ok(`Undo brings finding back`, (await p.locator('[role="row"][aria-label^="Pacific Produce Co., Duplicate"]').innerText()).includes('Needs review') || !(await p.locator('[role="row"][aria-label^="Pacific Produce Co., Duplicate"]').innerText()).includes('Ready to request'));
await p.goto(B + '#/findings?open=f-nl-dup'); await p.waitForTimeout(400);
await p.keyboard.press('i'); await p.waitForTimeout(300); ok(`I marks needs info and advances ${url()}`, !url().includes('open=f-nl-dup'));
await p.keyboard.press('d'); await p.waitForTimeout(200); ok('D opens dismiss reasons', await p.getByRole('menu').count() === 1);
const before = url(); await p.keyboard.press('1'); await p.waitForTimeout(300); ok(`reason 1 dismisses ${url()}`, url() !== before);
await p.goto(B + '#/findings'); await p.waitForTimeout(400);
await p.getByRole('tab', { name: /All/ }).click(); await p.waitForTimeout(200); ok(`tab link works ${url()}`, url().includes('tab=all'));
await p.getByRole('button', { name: 'Group by track' }).click(); await p.waitForTimeout(200);
ok(`grouping on: ${await p.locator('.mf-grp').count()} groups`, (await p.locator('.mf-grp').count()) === 3);
await p.getByRole('button', { name: 'Group by track' }).click(); await p.waitForTimeout(200); ok('grouping off', (await p.locator('.mf-grp').count()) === 0);
await p.goto(B + '#/findings?open=f-pp-dup'); await p.waitForTimeout(400);
await p.keyboard.press('/'); await p.waitForTimeout(300); ok('Ask dock opens with /', await p.locator('.v4-askp').count() === 1);
await p.keyboard.type('What was unusual about Sierra in November?'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
const prim = await p.locator('.btn.primary').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().width > 0).length);
ok(`one primary in view with Ask docked over the drawer: ${prim}`, prim === 1);
const place = await p.evaluate(() => ['.v4-drawer', '.v4-askp'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.top), Math.round(innerHeight - r.bottom)]; }));
ok(`drawer and Ask share one placement (top, bottom) ${JSON.stringify(place)}`, place[0][0] === place[1][0] && place[0][1] === place[1][1] && place[0][0] === 72 && place[0][1] === 8);
await p.keyboard.press('Escape');
await p.goto(B + '#/findings/f-sc-unusual'); await p.waitForTimeout(500);
const strip = await p.evaluate(() => innerHeight - Math.max(...[...document.querySelectorAll('.mf-review, .mf-pane')].map((e) => e.getBoundingClientRect().bottom)));
ok(`finding page fills the window (gap under the panes: ${strip}px)`, strip <= 0);
await p.getByRole('button', { name: /Ask Reclaim about/ }).click(); await p.waitForTimeout(300);
ok('page help button opens Ask', await p.locator('.v4-askp').count() === 1);
const top = await p.locator('.v4-askp').evaluate((e) => Math.round(e.getBoundingClientRect().top));
ok(`Ask on a chromeless page starts at the window top + 8 (${top})`, top === 8);
console.log(res.join('\n')); console.log(errs.length ? `page errors:\n${errs.join('\n')}` : 'no page errors');
await b.close();
