// Screenshot a local file or URL at an exact viewport and device scale.
// Usage: node shoot.mjs <file-or-url> <out.png> [width=1440] [height=900] [scale=2] [full=0] [waitMs=400]
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');

const [, , target, out, w = '1440', h = '900', scale = '2', full = '0', waitMs = '400'] = process.argv;
if (!target || !out) {
  console.error('Usage: node shoot.mjs <file-or-url> <out.png> [width] [height] [scale] [full] [waitMs]');
  process.exit(1);
}
const url = /^https?:|^file:/.test(target) ? target : pathToFileURL(path.resolve(target)).href;

// Greyscale anti-aliasing: references are greyscale, LCD subpixel text tints sampled colours (Phase 5 review B).
const browser = await chromium.launch({ args: ['--disable-lcd-text'] });
const page = await browser.newPage({
  viewport: { width: Number(w), height: Number(h) },
  deviceScaleFactor: Number(scale),
});
await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts && document.fonts.ready);
await page.waitForTimeout(Number(waitMs));
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
await page.screenshot({ path: out, fullPage: full === '1' });
await browser.close();
console.log(`saved ${out} (${w}x${h} @${scale}x${full === '1' ? ', full page' : ''})`);
