// Measures proof-table cells that overflow (n6), in the drawer and the full page.
import { chromium, open } from './lib.mjs';
const b = await chromium.launch();
for (const h of ['#/findings?open=f-sc-unusual', '#/findings/f-sc-unusual', '#/findings?open=f-pp-dup', '#/findings?open=f-nl-dup']) {
  const p = await open(b, h);
  const r = await p.evaluate(() => {
    const grid = document.querySelector('.proof'); if (!grid) return 'no proof';
    const cols = getComputedStyle(grid).gridTemplateColumns;
    const over = [...grid.querySelectorAll('.v')].map((v) => { const rg = document.createRange(); rg.selectNodeContents(v); return { t: v.innerText, cw: v.clientWidth, tw: Math.ceil(rg.getBoundingClientRect().width) }; }).filter((x) => x.tw + (v => 0)() > x.cw - 20);
    return { cols, over };
  });
  console.log(h, JSON.stringify(r));
  await p.close();
}
await b.close();
