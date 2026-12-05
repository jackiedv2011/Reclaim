// Before/after shots of every spot in review/unified-review.md. Usage: node shots.mjs <before|after> [baseUrl] [only,names]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const pre = process.argv[2] ?? 'after';
const B = (process.argv[3] ?? 'http://localhost:5581/').replace(/\/?$/, '/');
const only = process.argv[4]?.split(',');
const dir = new URL('.', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const PAY = '#/payments?open=18-4410-2291';
const askThread = async (p) => { await p.keyboard.press('/'); await p.waitForTimeout(300);
  await p.keyboard.type('What was unusual about Sierra in November?'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); };
const shots = [
  ['01-approvals', '#/approvals'], ['01-approval-harbor', '#/approvals?id=a-harbor'], ['01-recoveries', '#/recoveries'],
  ['01-recovery-harbor', '#/recoveries/r-harbor'], ['01-phone-harbor', '#/approve/a-harbor', null, null, 'phone'],
  ['02-dark-home', '#/home', null, 'dark'], ['02-dark-coastline', '#/recoveries/r-coastline', null, 'dark'], ['02-dark-sierra', '#/vendors/sierra', null, 'dark'],
  ['02-dark-drawer', '#/findings?open=f-pp-dup', null, 'dark'],
  ['03-finding-page', '#/findings/f-sc-unusual'], ['03-finding-page-dup', '#/findings/f-pp-dup'],
  ['04-recovery-sierra', '#/recoveries/r-sierra'],
  ['05-payments-open', PAY], ['06-vendors', '#/vendors'],
  ['07-drawer', '#/findings?open=f-pp-dup'], ['07-askpanel', '#/home', askThread],
  ['08-findings', '#/findings'], ['08-insights', '#/insights'], ['08-palette', '#/home', async (p) => { await p.keyboard.press('Control+k'); await p.waitForTimeout(300); await p.keyboard.type('sierra'); await p.waitForTimeout(300); }],
  ['08-ask', '#/ask?t=q-duplicates'], ['08-ask-returned', '#/ask?t=q-returned'],
  ['09-home', '#/home'], ['09-settings', '#/settings'], ['09-payments', '#/payments'],
  ['10-vendor-sierra', '#/vendors/sierra'],
  ['12-ask-sources', '#/ask?t=q-sierra-november'], ['13-bayview', '#/recoveries/r-bayview'],
  ['15-drawer-checks', '#/findings?open=f-pp-dup'],
  ['16-ask-dock-drawer', '#/findings?open=f-pp-dup', askThread],
  ['18-approvals-decided', '#/approvals?tab=decided'],
  ['20-recovery-coastline', '#/recoveries/r-coastline'],
  ['22-findings-docked', '#/findings', async (p) => { await p.keyboard.press('/'); await p.waitForTimeout(400); }],
  ['23-vendor-spend', '#/vendors/sierra?tab=spend'],
  ['25-ask-new', '#/ask?t=new', async (p) => { const q = p.locator('.v4-ask .qin'); if (await q.count()) { await q.fill('Have we paid anything else twice this year?'); await q.press('Enter'); await p.waitForTimeout(2500); } }],
  ['26-vendor-bottom', '#/vendors/sierra?tab=notes'],
];
const b = await chromium.launch();
for (const [name, route, act, theme, phone] of shots) {
  if (only && !only.some((o) => name.startsWith(o))) continue;
  const ctx = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 } : { viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1.2698 });
  const p = await ctx.newPage();
  await p.goto(B + route); await p.waitForTimeout(700);
  if (theme) { await p.evaluate((t) => document.documentElement.dataset.theme = t, theme); await p.waitForTimeout(200); }
  if (act) await act(p);
  await p.screenshot({ path: `${dir}${pre}/${name}.png`, fullPage: !!phone });
  await ctx.close();
}
await b.close();
console.log('done', pre);
