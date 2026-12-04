// Behaviour check for M3's screens after the migration. Prints one line per check.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const B = (process.argv[2] ?? 'http://localhost:5573/').replace(/\/?$/, '/');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1512, height: 945 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
const ok = (name, cond) => console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}`);
const go = async (r) => { await p.goto(B + r); await p.waitForTimeout(400); };
const text = () => p.locator('body').innerText();

// list: tabs, grouping, vendor filter
await go('#/recoveries');
// Fix pass (review item 14): All groups by the tabs' status buckets, so each band counts what its tab counts.
const bands = await p.locator('.rc-band').evaluateAll((els) => els.map((e) => [e.querySelector('.nm').textContent, e.querySelector('.ink-3').textContent]));
const tabCounts = await p.getByRole('tab').evaluateAll((els) => Object.fromEntries(els.map((e) => [e.childNodes[0].textContent, e.querySelector('.ct')?.textContent])));
ok(`All tab groups by status (${bands.map((x) => x.join(' ')).join(', ')})`, bands.length >= 2 && bands.every(([n, c]) => tabCounts[n] === c));
await p.getByRole('button', { name: /Group by/ }).click();
ok('grouping toggles off', (await p.locator('.rc-band').count()) === 0);
await p.getByRole('button', { name: /Group by/ }).click();
await p.getByRole('button', { name: /^Vendor/ }).click();
await p.getByRole('menuitemradio', { name: 'Sierra Coffee Supply' }).click();
ok('vendor filter', (await p.locator('.rc-row').count()) === 1);
await p.getByRole('tab', { name: /With vendor/ }).click(); await p.waitForTimeout(200);
ok('With vendor tab groups by whose turn', (await text()).includes('With vendors'));
await go('#/recoveries');

// recovery page: edit, discard + undo, send with 30 s undo
await go('#/recoveries/r-coastline');
await p.getByRole('button', { name: 'Edit', exact: true }).click();
ok('edit opens textarea', await p.locator('textarea.email-body').isVisible());
await p.locator('textarea.email-body').fill('Edited body.');
await p.getByRole('button', { name: 'Done' }).click();
ok('edit saved', (await text()).includes('edited by Dana'));
await p.getByRole('button', { name: 'Discard' }).click();
ok('discard toast', (await text()).includes('discarded'));
await p.getByRole('button', { name: 'Undo' }).click(); await p.waitForTimeout(200);
ok('discard undone', await p.getByRole('button', { name: 'Send', exact: true }).isVisible());
await p.getByRole('button', { name: 'Send', exact: true }).click(); await p.waitForTimeout(300);
ok('send shows 30 s countdown', /Sending to/.test(await text()) && /Sending at/.test(await text()));
await p.getByRole('button', { name: 'Undo' }).click(); await p.waitForTimeout(200);
ok('send undone', await p.getByRole('button', { name: 'Send', exact: true }).isVisible());

// approvals list: select-all, chips, search, nudge
await go('#/approvals');
await p.getByLabel('Select all').check();
ok('select-all', (await text()).includes('1 selected'));
await p.getByRole('button', { name: 'Doubtful' }).click();
ok('check chip filters', (await text()).includes('No requests match'));
await p.getByRole('button', { name: 'Doubtful' }).click();
await p.getByLabel('Search vendor or bill').fill('harbor');
ok('search', (await p.locator('.ap-table tbody tr').count()) === 1);
await p.getByRole('button', { name: 'Nudge', exact: true }).click();
ok('nudge from list', (await text()).includes('Nudged Marco'));
await p.getByRole('button', { name: 'Undo' }).click();
await p.getByRole('button', { name: 'More' }).click();
ok('kebab menu', await p.getByRole('menuitem', { name: 'Open recovery' }).isVisible());
await p.keyboard.press('Escape');
await p.locator('.ap-table tbody tr').first().click(); await p.waitForTimeout(300);
ok('detail opens with Nudge primary', await p.locator('.rp-foot .btn.primary').isVisible());
await go('#/recoveries/r-harbor');
ok('Nudge on Dana view is primary', (await p.locator('.email-acts .btn.primary').innerText()).includes('Nudge'));

// phone: comment, reject with reason, then redraft and close on the recovery page
await p.setViewportSize({ width: 390, height: 844 });
await go('#/approve/a-harbor');
await p.getByRole('button', { name: 'Comment' }).click();
await p.getByLabel('Comment').fill('Looks right');
await p.getByRole('button', { name: 'Post comment' }).click();
ok('comment posted', (await text()).includes('You commented'));
await p.getByRole('button', { name: 'Reject' }).click();
const box = await p.locator('.menu').boundingBox();
ok(`reject menu on screen (${Math.round(box.x)},${Math.round(box.y)} ${box.width}x${box.height})`, box.x >= 0 && box.x + box.width <= 390 && box.y >= 0 && box.y + box.height <= 844);
await p.getByRole('menuitem', { name: 'Other…' }).click();
await p.getByLabel('Reason').fill('Wrong vendor');
await p.getByRole('button', { name: 'Reject with this reason' }).click();
ok('rejected with reason', (await text()).includes('Rejected: “Wrong vendor”'));
await p.locator('.rp-foot').getByRole('button', { name: 'Undo' }).click();
await p.getByRole('button', { name: 'Approve and send' }).click(); await p.waitForTimeout(300);
ok('approve starts 30 s undo', /Sending in \d+ s/.test(await text()));
await p.locator('.rp-foot').getByRole('button', { name: 'Undo' }).click();
await p.getByRole('button', { name: 'Reject' }).click();
await p.getByRole('menuitem', { name: 'Needs more proof' }).click();
await p.setViewportSize({ width: 1512, height: 945 });
await go('#/recoveries/r-harbor');
ok('redraft offered after reject', await p.getByRole('button', { name: 'Redraft the request' }).isVisible());
await p.getByRole('button', { name: 'Close, nothing returned' }).click();
ok('close toast', (await text()).includes('nothing returned'));
await p.getByRole('button', { name: 'Undo' }).click(); await p.waitForTimeout(200);
await p.getByRole('button', { name: 'Redraft the request' }).click(); await p.waitForTimeout(200);
ok('redraft reopens draft', await p.getByRole('button', { name: 'Ask Marco to approve' }).isVisible());
ok('no page errors', errs.length === 0 || console.log(errs));
await b.close();
