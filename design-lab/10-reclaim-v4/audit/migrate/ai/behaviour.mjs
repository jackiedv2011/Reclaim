// Behaviour checks for M4's screens. Usage: node behaviour.mjs [baseUrl]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const B = (process.argv[2] ?? 'http://localhost:5574/').replace(/\/?$/, '/');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1512, height: 945 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
const res = []; const ok = (name, cond) => res.push(`${cond ? 'ok  ' : 'FAIL'} ${name}`);
const go = async (r) => { await p.goto(B + r); await p.reload(); await p.waitForTimeout(500); };
const panel = () => p.locator('.v4-askp').count();

// Ask dock: /, answer, Apply filter, Esc, ×
await go('#/findings');
await p.keyboard.press('/'); await p.waitForTimeout(200); ok('dock: / opens', await panel() === 1);
await p.keyboard.type('What was unusual about Sierra in November?'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
ok('dock: answer shows .src chips', await p.locator('.v4-askp .src').count() > 0);
const before = p.url(); await p.locator('.v4-askp .apply').click(); await p.waitForTimeout(300);
ok('dock: Apply filter acts (navigates or marks Applied)', p.url() !== before || await p.locator('.v4-askp .tag.positive').count() === 1);
await p.locator('.v4-askp button[aria-label="Good answer"]').click();
ok('dock: rating shows pressed', await p.locator('.v4-askp button[aria-label="Good answer"][aria-pressed="true"].is-hover').count() === 1);
await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('dock: Esc closes', await panel() === 0);
await p.keyboard.press('/'); await p.waitForTimeout(200); await p.locator('.v4-askp button[aria-label="Close"]').click(); await p.waitForTimeout(200);
ok('dock: × closes', await panel() === 0);

// Ask workspace: retry after a stop
await go('#/ask?t=q-returned&state=failed');
ok('ask: failed state shows Try again', await p.getByRole('button', { name: 'Try again' }).count() === 1);
await p.getByRole('button', { name: 'Try again' }).click(); await p.waitForTimeout(150);
ok('ask: Try again resumes running', await p.locator('.v4-ask .skel').count() === 1);
await go('#/ask?t=q-returned&state=plan'); await p.getByRole('button', { name: 'Run', exact: true }).click(); await p.waitForTimeout(150);
ok('ask: Run starts', await p.locator('.v4-ask .skel').count() === 1);
await go('#/ask'); await p.locator('.v4-ask .qin').fill('hello'); ok('ask: send enables when typing', await p.locator('.v4-ask .send').isEnabled());
await p.locator('.v4-ask .rail .card button').first().click(); ok('ask: rail card opens', await p.locator('.v4-ask .list').count() === 1);

// Insights: filters, Month select, View all, hover actions
await go('#/insights');
const fig = () => p.locator('.v4-ins .fig.net').innerText();
const f0 = await fig(); await p.locator('.v4-ins select[aria-label="Vendor"]').selectOption({ index: 2 }); await p.waitForTimeout(150);
ok('insights: vendor filter changes figures', (await fig()) !== f0);
const bars0 = await p.locator('.v4-ins .chart .bar').count();
await p.locator('.v4-ins select[aria-label="Group by"]').selectOption('quarter'); await p.waitForTimeout(150);
ok('insights: Month → Quarter regroups', (await p.locator('.v4-ins .chart .bar').count()) < bars0);
await p.locator('.v4-ins select[aria-label="Dates"]').selectOption('2'); await p.waitForTimeout(150);
ok('insights: date filter moves the brush', (await p.locator('.v4-ins .mo .sel').innerText()).startsWith('Sep'));
const items0 = await p.locator('.v4-ins .item').count(); await p.locator('.v4-ins .more').click(); await p.waitForTimeout(150);
ok('insights: View all shows more', (await p.locator('.v4-ins .item').count()) > items0);
await p.locator('.v4-ins .item').first().hover(); await p.waitForTimeout(250);
ok('insights: hover shows ghost actions', (await p.locator('.v4-ins .item').first().locator('.links').evaluate((e) => getComputedStyle(e).opacity)) === '1');
await p.locator('.v4-ins .item').first().getByRole('button', { name: 'Mark reviewed' }).click(); await p.waitForTimeout(150);
ok('insights: Mark reviewed toasts with Undo', await p.getByRole('button', { name: 'Undo' }).count() === 1);

// Settings: save bar, Undo, floor, Appearance, Back to app, strip Ask
await go('#/settings');
const sel = p.locator('.v4-set select').nth(1); // the $10,000-or-more tier: floor Standard
const disabled = await sel.evaluate((s) => [...s.options].filter((o) => o.disabled).map((o) => o.value));
ok(`settings: tiers below the floor disabled (${disabled.join(', ')})`, disabled.length > 0);
const opts = await sel.evaluate((s) => [...s.options].filter((o) => !o.disabled).map((o) => o.value));
await sel.selectOption(opts[opts.length - 1]); await p.waitForTimeout(150);
ok('settings: save bar appears', await p.locator('.v4-set .savebar').count() === 1);
ok('settings: chip shows the new tier', (await p.locator('.v4-set .pick').nth(1).innerText()).includes(opts[opts.length - 1]));
await p.locator('.v4-set .savebar').getByRole('button', { name: 'Save' }).click(); await p.waitForTimeout(150);
ok('settings: Save clears the bar', await p.locator('.v4-set .savebar').count() === 0);
await p.getByRole('button', { name: 'Undo' }).click(); await p.waitForTimeout(150);
ok('settings: Undo puts the tier back', (await sel.inputValue()) !== opts[opts.length - 1]);
const sw = p.locator('.v4-set .tgl').first(); const was = await sw.getAttribute('aria-checked'); await sw.click();
ok('settings: switch toggles', (await sw.getAttribute('aria-checked')) !== was);
if ((await sw.getAttribute('aria-checked')) !== 'true') await sw.click(); await p.waitForTimeout(300);
ok('settings: switch on uses --accent', (await sw.locator('span').evaluate((e) => getComputedStyle(e).backgroundColor)) === 'rgb(82, 102, 230)');
if ((await sw.getAttribute('aria-checked')) === was) await sw.click();
await p.locator('.v4-set .savebar').getByRole('button', { name: 'Discard' }).click(); ok('settings: Discard', await p.locator('.v4-set .savebar').count() === 0);
await go('#/settings?tab=appearance'); await p.locator('.v4-set select').first().selectOption('Dark'); await p.waitForTimeout(100);
ok('settings: Appearance sets dark', await p.evaluate(() => document.documentElement.dataset.theme) === 'dark');
await p.locator('.v4-set select').first().selectOption('System');
await p.locator('.v4-set .sstrip').getByRole('button', { name: 'Ask Reclaim' }).click(); await p.waitForTimeout(200);
ok("settings: strip's Ask opens the dock", await panel() === 1);
await p.keyboard.press('Escape');
await p.getByRole('link', { name: 'Back to app' }).click(); await p.waitForTimeout(200); ok('settings: Back to app', p.url().endsWith('#/home'));

console.log(res.join('\n')); console.log(errs.length ? `page errors:\n${errs.join('\n')}` : 'no page errors');
await b.close();
