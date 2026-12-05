import { chromium, open, nav, tabs, homeMoney, done } from './lib.mjs';
const b = await chromium.launch();
const p = await open(b, '#/home');
console.log(await p.evaluate(() => [...new Set([...document.querySelectorAll('[class]')].map(e=>e.className).filter(c=>typeof c==='string'))].slice(0,40).join(' | ')));
console.log(JSON.stringify(await nav(p)));
console.log(await homeMoney(p));
await b.close(); done();
