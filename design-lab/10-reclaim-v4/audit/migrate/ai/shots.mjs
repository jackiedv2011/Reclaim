// Screenshots of M4's routes at 1512x945, DPR 1.2698. Usage: node shots.mjs <outDir> [baseUrl] [noguards]
// noguards: drops system.css's legacy .card/.panel guards for .v4-ask/.v4-askp/.v4-ins first (what M4 asks the orchestrator to delete).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const out = process.argv[2]; const B = (process.argv[3] ?? 'http://localhost:5574/').replace(/\/?$/, '/');
const noguards = process.argv[4] === 'noguards';
const drop = () => { for (const sh of document.styleSheets) { let r; try { r = sh.cssRules; } catch { continue; }
  for (let i = r.length - 1; i >= 0; i--) { const t = r[i].selectorText ?? ''; if (t.includes('.v4-askp') && (t.startsWith(':where') || t.startsWith('.panel:where'))) sh.deleteRule(i); } } };
const b = await chromium.launch();
const shots = [
  ['ask-panel', '#/findings', async (p) => { await p.keyboard.press('/'); await p.waitForTimeout(300);
    await p.keyboard.type('What was unusual about Sierra in November?'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); }],
  ['ask', '#/ask'], ['ask-new', '#/ask?t=new'], ['ask-plan', '#/ask?t=q-waiting&state=plan'],
  ['insights', '#/insights'], ['insights-hover', '#/insights', async (p) => { await p.hover('.v4-ins .item'); await p.waitForTimeout(250); }],
  ['settings', '#/settings'], ['settings-ai', '#/settings?tab=ai'],
  ['settings-dirty', '#/settings', async (p) => { await p.locator('.v4-set select').first().selectOption({ index: 3 }).catch(() => {}); await p.waitForTimeout(200); }],
  ['home', '#/home'],
  ['home-dark', '#/home', null, 'dark'], ['insights-dark', '#/insights', null, 'dark'], ['ask-dark', '#/ask', null, 'dark'], ['settings-dark', '#/settings', null, 'dark'],
];
for (const [name, route, act, theme] of shots) {
  const ctx = await b.newContext({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1.2698 });
  const p = await ctx.newPage();
  await p.goto(B + route); await p.waitForTimeout(600);
  if (noguards) await p.evaluate(drop);
  if (theme) { await p.evaluate((t) => document.documentElement.dataset.theme = t, theme); await p.waitForTimeout(200); }
  if (act) await act(p);
  await p.screenshot({ path: `${out}/${name}.png` });
  await ctx.close();
}
await b.close();
