// Screenshot every Reclaim V3 preview route and state, log console errors per shot, and run the flow checks.
// Usage: node shoot-v3.mjs <baseUrl e.g. http://localhost:5544/> <outDir> [names...]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B, out, ...only] = process.argv;

const scrollMain = async (p) => { await p.evaluate(() => { const m = document.querySelector('.main'); if (m) m.scrollTop = m.scrollHeight; }); await p.waitForTimeout(200); };
const click = (sel, wait = 250) => async (p) => { await p.click(sel); await p.waitForTimeout(wait); };
const PHONE = { w: 390, h: 844, s: 3 };
const DARK = { w: 1440, h: 900, s: 2, dark: true }; // OS set to dark (prefers-color-scheme), no data-theme

const shots = [
  { name: 'home', url: '#/home' },
  { name: 'findings', url: '#/findings' },
  { name: 'findings-drawer', url: '#/findings?open=f-pp-dup' },
  { name: 'findings-drawer-risk', url: '#/findings?tab=risk&open=f-gs-bank' },
  { name: 'finding-page', url: '#/findings/f-sc-unusual' },
  { name: 'recoveries', url: '#/recoveries' },
  { name: 'recoveries-tabs', url: '#/recoveries?tab=vendor' },
  // B1: Confirm disabled with the proof tier incomplete; C says what is left and changes nothing.
  { name: 'confirm-locked', url: '#/findings?open=f-pp-dup', act: async (p) => { await p.keyboard.press('c'); await p.waitForTimeout(300); } },
  { name: 'recovery-sierra', url: '#/recoveries/r-sierra' },
  { name: 'recovery-harbor', url: '#/recoveries/r-harbor' },
  { name: 'recovery-coastline', url: '#/recoveries/r-coastline' },
  { name: 'recovery-coastline-night', url: '#/recoveries/r-coastline?at=night' },
  { name: 'recovery-coastline-sent', url: '#/recoveries/r-coastline', act: click('.email button:has-text("Send")', 800) },
  { name: 'recovery-bayview-drafted', url: '#/recoveries/r-bayview', act: click('button:has-text("Draft the request")', 400) },
  { name: 'approvals', url: '#/approvals' },
  { name: 'approvals-nudged', url: '#/approvals', act: click('button:has-text("Nudge Marco")', 400) },
  { name: 'approvals-decided', url: '#/approvals?tab=decided&id=a-coastline' },
  { name: 'approve-phone', url: '#/approve/a-harbor', v: PHONE },
  { name: 'approve-phone-approved', url: '#/approve/a-harbor', v: PHONE, act: click('button:has-text("Approve and send")', 1300) },
  { name: 'approve-phone-night', url: '#/approve/a-harbor?at=night', v: PHONE },
  { name: 'approve-phone-reject', url: '#/approve/a-harbor', v: PHONE, act: click('button.mp-reject') },
  { name: 'approve-phone-decided', url: '#/approve/a-sierra', v: PHONE },
  { name: 'approve-comment', url: '#/approve/a-harbor', v: PHONE, act: async (p) => {
    await p.click('button.mp-cmt'); await p.fill('textarea.mp-field', 'Fine to send. Copy me on their reply, please.');
    await p.click('button:has-text("Post comment")'); await p.waitForTimeout(250);
    await p.evaluate(() => document.querySelector('.mp-body')?.scrollTo(0, 1e5)); await p.waitForTimeout(150);
  } },
  { name: 'approve-reject-other', url: '#/approve/a-harbor', v: PHONE, act: async (p) => {
    await p.click('button.mp-reject'); await p.click('button[role=menuitem]:has-text("Other")');
    await p.fill('input.mp-field', 'Wait until Harbor’s December statement'); await p.waitForTimeout(200);
  } },
  { name: 'payments', url: '#/payments' },
  { name: 'payments-panel', url: '#/payments?open=18-4410-2288' },
  { name: 'payments-filtered', url: '#/payments?vendor=sierra&min=5000' },
  { name: 'payments-page2', url: '#/payments', act: click('button[aria-label="Next page"]', 300) },
  { name: 'vendors', url: '#/vendors' },
  { name: 'vendors-preview', url: '#/vendors?open=sierra' },
  { name: 'vendor-page', url: '#/vendors/sierra' },
  { name: 'vendor-page-ask', url: '#/vendors/sierra?ask=q-sierra-november' },
  { name: 'vendor-page-golden-payment', url: '#/vendors/golden?tab=payments&pay=18-4410-2284' },
  { name: 'insights', url: '#/insights' },
  { name: 'insights-lower', url: '#/insights', act: scrollMain },
  { name: 'ask', url: '#/ask' },
  { name: 'ask-plan', url: '#/ask?t=q-returned' },
  { name: 'ask-failed', url: '#/ask?t=q-returned', act: async (p) => { await p.click('text=Run'); await p.waitForTimeout(2600); } },
  { name: 'ask-retry-done', url: '#/ask?t=q-returned', act: async (p) => { await p.click('text=Run'); await p.waitForTimeout(2600); await p.click('text=Try again'); await p.waitForTimeout(2200); } },
  { name: 'ask-cant-tell', url: '#/ask?t=q-equipment' },
  { name: 'ask-needs-input', url: '#/ask?t=q-sierra-note' },
  { name: 'ask-draft', url: '#/ask?t=q-sierra-note', act: async (p) => { await p.click('text=Priya Natarajan'); await p.click('button:has-text("Write the note")'); await p.waitForTimeout(300); } },
  { name: 'ask-sending', url: '#/ask?t=q-sierra-note', act: async (p) => { await p.click('text=Priya Natarajan'); await p.click('button:has-text("Write the note")'); await p.click('button:has-text("Send")'); await p.waitForTimeout(1300); } },
  { name: 'ask-proposal-applied', url: '#/ask?t=q-duplicates', act: click('button:has-text("Open as finding")', 200) },
  { name: 'ask-docked', url: '#/home', act: async (p) => { await p.keyboard.press('/'); await p.waitForTimeout(250); } },
  { name: 'ask-composer-focus', url: '#/ask', act: async (p) => { await p.keyboard.press('/'); await p.waitForTimeout(200); } },
  { name: 'settings', url: '#/settings' },
  { name: 'settings-change', url: '#/settings', act: async (p) => { await p.click('[aria-label="Exact duplicates under $10,000"] >> text=Standard'); await p.click('[aria-label="Request unclaimed discounts"]'); await p.waitForTimeout(300); } },
  { name: 'settings-ai', url: '#/settings?tab=ai' },
  { name: 'settings-ai-lower', url: '#/settings?tab=ai', act: scrollMain },
  { name: 'settings-notifications', url: '#/settings?tab=notifications' },
  { name: 'settings-plan-free', url: '#/settings?tab=plan&plan=free' },
  { name: 'settings-ai-free', url: '#/settings?tab=ai&plan=free' },
  { name: 'settings-appearance', url: '#/settings?tab=appearance' },
  { name: 'dark-home', url: '#/home', v: DARK },
  { name: 'dark-findings', url: '#/findings', v: DARK },
  { name: 'dark-drawer', url: '#/findings?open=f-pp-dup', v: DARK },
  { name: 'dark-ask', url: '#/ask?t=q-duplicates', v: DARK },
  { name: 'dark-settings', url: '#/settings?tab=appearance', v: DARK },
  { name: 'dark-recoveries', url: '#/recoveries', v: DARK },
  { name: 'dark-recovery', url: '#/recoveries/r-sierra', v: DARK },
  { name: 'dark-vendor', url: '#/vendors/sierra', v: DARK },
  { name: 'dark-payments', url: '#/payments?open=18-4410-2288', v: DARK },
  { name: 'dark-insights', url: '#/insights', v: DARK },
  { name: 'dark-approvals', url: '#/approvals', v: DARK },
  { name: 'dark-phone', url: '#/approve/a-harbor', v: { ...PHONE, dark: true } },
  { name: 'settings-data-synced', url: '#/settings?tab=data', act: click('button:has-text("Sync now")', 300) },
];

// Flows: state is module-level, so each flow stays in one page and moves by hash.
const go = async (p, h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(350); };
const navCount = (p, label) => p.evaluate((l) => [...document.querySelectorAll('.side .nav-item')].find((a) => a.textContent.startsWith(l))?.querySelector('.ct')?.textContent ?? '0', label);
const flows = [
  { name: 'sidebar-after-approval', url: '#/approvals', run: async (p, log) => {
    log(`before: Approvals nav ${await navCount(p, 'Approvals')}, Recoveries nav ${await navCount(p, 'Recoveries')}`);
    await go(p, '#/approve/a-harbor'); await p.click('button:has-text("Approve and send")'); await p.waitForTimeout(300);
    await go(p, '#/approvals');
    const waitTab = await p.evaluate(() => document.querySelector('.tabs')?.textContent);
    log(`after approve: Approvals nav ${await navCount(p, 'Approvals')}, tabs "${waitTab}"`);
    await go(p, '#/recoveries/r-coastline'); await p.click('.email button:has-text("Send")'); await p.waitForTimeout(300);
    await go(p, '#/recoveries');
    const yourTurn = await p.evaluate(() => [...document.querySelectorAll('.grp, [class*=group]')].map((g) => g.textContent).join(' / '));
    log(`after send: Recoveries nav ${await navCount(p, 'Recoveries')}, groups "${yourTurn.slice(0, 120)}"`);
    await go(p, '#/approvals?tab=decided');
  } },
  { name: 'undo-isolation', url: '#/approve/a-harbor', v: PHONE, run: async (p, log) => {
    await p.click('button:has-text("Approve and send")'); await p.waitForTimeout(200);
    await p.click('button.mp-cmt'); await p.fill('textarea.mp-field', 'Copy me on the reply.'); await p.click('button:has-text("Post comment")');
    await p.click('.mp-foot button:has-text("Undo")'); await p.waitForTimeout(200);
    await p.setViewportSize({ width: 1440, height: 900 });
    await go(p, '#/recoveries/r-harbor');
    const t = await p.evaluate(() => document.body.innerText);
    log(`after undo of approval: comment kept=${t.includes('Copy me on the reply')}, approval gone=${!t.includes('approved by Marco · sent')}, status ready=${t.includes('Ready to request')}`);
  } },
  { name: 'ask-docked-apply', url: '#/home', run: async (p, log) => {
    await p.keyboard.press('/'); await p.waitForTimeout(200);
    await p.click('.panel .ups button:has-text("Sierra")'); await p.waitForTimeout(300);
    await p.click('.panel button:has-text("Apply filter")'); await p.waitForTimeout(400);
    log(`Apply filter -> ${await p.evaluate(() => location.hash)}; chips "${await p.evaluate(() => [...document.querySelectorAll('.toolbar .fchip.on')].map((c) => c.textContent).join(' | '))}"`);
    await p.click('.panel button[aria-label="Open in Ask workspace"]'); await p.waitForTimeout(400);
    log(`Open in Ask workspace -> ${await p.evaluate(() => location.hash)}`);
  } },
];

const browser = await chromium.launch({ args: ['--disable-lcd-text'] });
let bad = 0;
const open = async (s) => {
  const v = s.v ?? { w: 1440, h: 900, s: 2 };
  const page = await browser.newPage({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.s, colorScheme: v.dark ? 'dark' : 'light' });
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning' || m.text().includes('Assertion failed')) errs.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  await page.goto(B + s.url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(400);
  return { page, errs };
};
for (const s of shots) {
  if (only.length && !only.includes(s.name)) continue;
  const { page, errs } = await open(s);
  try { if (s.act) await s.act(page); } catch (e) { errs.push(`act failed: ${e.message.split('\n')[0]}`); }
  await page.screenshot({ path: `${out}/${s.name}.png` });
  if (errs.length) bad++;
  console.log(s.name, errs.length ? errs.join(' | ') : 'clean');
  await page.close();
}
for (const f of flows) {
  if (only.length && !only.includes(f.name)) continue;
  const { page, errs } = await open(f);
  const lines = [];
  try { await f.run(page, (l) => lines.push(l)); } catch (e) { errs.push(`flow failed: ${e.message.split('\n')[0]}`); }
  if (f.name === 'sidebar-after-approval') await page.screenshot({ path: `${out}/approvals-after-approval.png` });
  if (errs.length) bad++;
  console.log(`[flow] ${f.name}: ${lines.join(' ; ')} ${errs.length ? `ERRORS ${errs.join(' | ')}` : 'clean'}`);
  await page.close();
}
await browser.close();
console.log(bad ? `${bad} shots/flows with console errors` : 'all clean');
