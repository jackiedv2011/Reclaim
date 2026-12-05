// Print a JS expression's value on a page (debug helper). Usage: node probe-css.mjs <url> "<expr>"
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright');
const [, , url, expr] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
console.log(JSON.stringify(await p.evaluate(expr), null, 1)); await b.close();
