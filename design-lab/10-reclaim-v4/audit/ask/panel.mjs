// Docked Ask panel, Claude side-panel style: node panel.mjs <base> <outDir>
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B, out] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const errs = []; let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
for (const theme of [null, 'dark']) {
  const p = await b.newPage({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1.2698 });
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(B + '#/findings'); if (theme) await p.evaluate(t => document.documentElement.dataset.theme = t, theme);
  await p.waitForTimeout(800); await p.keyboard.press('/'); await p.waitForTimeout(500);
  const pre = theme ? 'dark-' : '';
  ok(await p.locator('.v4-askp .hq').isVisible(), 'empty panel greets');
  await p.screenshot({ path: `${out}/${pre}panel-empty.png` });
  await p.locator('.v4-askp .hello .chip').first().click(); await p.waitForTimeout(500);
  ok(await p.locator('.v4-askp .bubble').count() === 1, 'question becomes a bubble');
  ok(await p.locator('.v4-askp .ttl').isVisible(), 'thread title shows');
  ok(await p.locator('.v4-askp .endmark').isVisible(), 'mark ends the answer');
  await p.screenshot({ path: `${out}/${pre}panel-thread.png` });
  await p.locator('.v4-askp .cmp-in').fill('anything else from sierra'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  ok(await p.locator('.v4-askp .bubble').count() === 2, 'Enter sends a reply');
  ok(await p.locator('.v4-askp .endmark').count() === 1, 'only the last answer has the mark');
  await p.getByRole('button', { name: 'New question' }).click(); await p.waitForTimeout(200);
  ok(await p.locator('.v4-askp .hq').isVisible(), 'New question clears the thread');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok(await p.locator('.v4-askp').count() === 0, 'Esc closes the panel');
  await p.close();
}
console.log(`${pass} passed, ${fail} failed; page errors: ${errs.length}`, errs.slice(0, 3));
await b.close();
