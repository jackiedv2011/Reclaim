// Motion evidence: node record.mjs <base> <outDir>
// 1. tour.webm: a real-time recording of the app moving (page entrances, the sidebar highlight morph, drawer, Ask, palette, toast).
// 2. frames/*.png: each entrance frozen at fixed times (Web Animations API: pause everything, set currentTime), so the
//    in-between states can be inspected the way the skill asks ("put stills in the middle of transitions").
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, renameSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B, out] = process.argv;
mkdirSync(`${out}/frames`, { recursive: true });
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const errs = [];
const watch = (p, tag) => {
  p.on('pageerror', (e) => errs.push(`${tag}: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error' || /view.?transition/i.test(m.text())) errs.push(`${tag} console: ${m.text()}`); });
};

// ---------- 1. the recording ----------
if (!process.env.NOVIDEO) {
  const ctx = await b.newContext({ viewport: { width: 1512, height: 945 }, recordVideo: { dir: `${out}/raw`, size: { width: 1512, height: 945 } } });
  const p = await ctx.newPage(); watch(p, 'tour');
  const nav = async (href, wait = 1400) => { await p.click(`.side a.nav-item[href="${href}"]`); await p.waitForTimeout(wait); };
  await p.goto(B + '#/home'); await p.waitForTimeout(2200);
  await p.mouse.move(700, 300);
  await p.click('.h-acts .btn:has-text("Import payments")'); await p.waitForTimeout(1600);
  await nav('#/findings');
  await p.locator('.mf-tr:has(.c-who)').first().click(); await p.waitForTimeout(1300);
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  await nav('#/recoveries');
  await nav('#/payments');
  await nav('#/vendors');
  await nav('#/insights');
  await nav('#/ask', 2200);
  await p.locator('.v4-ask .starters .chip').nth(2).click(); await p.waitForTimeout(1200);
  const run = p.locator('.v4-ask .btn:has-text("Run")');
  if (await run.count()) { await run.click(); await p.waitForTimeout(3500); }
  await p.keyboard.press('Control+k'); await p.waitForTimeout(1000); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.goto(B + '#/settings'); await p.waitForTimeout(1200);
  await p.click('.v4-set .snav a[href*="tab=notifications"]'); await p.waitForTimeout(1100);
  await p.click('.v4-set .snav a[href*="tab=appearance"]'); await p.waitForTimeout(1100);
  await p.click('.v4-set .sback'); await p.waitForTimeout(2000);
  await ctx.close();
  const f = readdirSync(`${out}/raw`).find((x) => x.endsWith('.webm'));
  renameSync(`${out}/raw/${f}`, `${out}/tour.webm`);
}

// ---------- 2. frozen frames ----------
const T = [0, 120, 260, 450, 1400];
const p = await b.newPage({ viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1 }); watch(p, 'frames');
const freeze = (t) => p.evaluate((t) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t; }), t);
const scene = async (name, go) => {
  for (const t of T) {
    await go(); await freeze(t);
    await p.screenshot({ path: `${out}/frames/${name}-${String(t).padStart(4, '0')}.png` });
  }
};
const fresh = (hash, ready) => async () => { await p.goto('about:blank'); await p.goto(B + hash); await p.waitForSelector(ready); };
await scene('home', fresh('#/home', '.home .h-big'));
await scene('findings', fresh('#/findings', '.mf-tr:has(.c-who)'));
await scene('ask', fresh('#/ask', '.v4-ask .greet'));
await scene('settings', fresh('#/settings?tab=notifications', '.v4-set .column h1'));
await scene('drawer', async () => { await fresh('#/findings', '.mf-tr:has(.c-who)')(); await p.waitForTimeout(1500); await p.locator('.mf-tr:has(.c-who)').first().click(); await p.waitForSelector('.drawer'); });

// The view transition is live: sample the highlight's group box while it slides from Home to Recoveries.
await p.goto(B + '#/home'); await p.waitForTimeout(1500);
const morph = await p.evaluate(async () => {
  const seen = [];
  location.hash = '#/recoveries';
  const t0 = performance.now();
  while (performance.now() - t0 < 700) {
    await new Promise(requestAnimationFrame);
    const g = document.getAnimations().find((a) => a.effect?.pseudoElement === '::view-transition-group(nav-hl)');
    if (g) seen.push(Math.round(g.currentTime));
  }
  return { frames: seen.length, last: seen.at(-1) };
});
console.log('nav-hl morph:', JSON.stringify(morph));
console.log('errors:', errs.length, errs.slice(0, 8));
await b.close();
