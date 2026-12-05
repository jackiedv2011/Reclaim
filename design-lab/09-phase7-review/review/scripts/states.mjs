// Phase 7 review: capture Home after confirming Pacific, and Home + Harbor after Marco approves Harbor (2x).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , B = 'http://localhost:5546/', out = '.'] = process.argv;
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const p = await b.newPage({ viewport: { width: 1440, height: 1300 }, deviceScaleFactor: 2 });
const go = async (h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(400); };
await p.goto(B + '#/findings?open=f-pp-dup', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
await p.keyboard.press('c'); await p.waitForTimeout(300);
await go('#/home'); await p.screenshot({ path: out + '/state-home-after-confirm.png' });
await go('#/recoveries'); await p.screenshot({ path: out + '/state-recoveries-after-confirm.png' });
await go('#/approve/a-harbor'); await p.click('button:has-text("Approve and send")'); await p.waitForTimeout(300);
await go('#/home'); await p.screenshot({ path: out + '/state-home-after-approval.png' });
await go('#/recoveries/r-harbor'); await p.screenshot({ path: out + '/state-harbor-after-approval.png' });
await b.close(); console.log('ok');
