// B1: Confirm locked until the tier's checklist is complete, for every recoverable finding, by mouse and by C.
import { chromium, open, go, tabs, toast, nav, check, done, EV } from './lib.mjs';
const b = await chromium.launch({ args: ['--disable-lcd-text'] });
const F = [['f-pp-dup', 'review', 'mouse'], ['f-nl-dup', 'review', 'key'], ['f-pp-disc', 'review', 'mouse'], ['f-sc-disc', 'review', 'key'], ['f-sc-unusual', 'info', 'key']];
const bar = (p) => p.evaluate(() => {
  const root = document.querySelector('.drawer, .fpage, .page');
  const btn = [...root.querySelectorAll('.decide button')].find((x) => x.textContent.startsWith('Confirm'));
  return { disabled: btn?.disabled, cls: btn?.className, left: root.querySelector('.decide-left')?.textContent ?? '', tier: root.querySelector('.qcheck')?.previousElementSibling?.textContent };
});
const status = (p, id) => p.evaluate(() => document.querySelector('.drawer .dsec .slabel, .drawer')?.innerText.slice(0, 0)) ;
for (const [id, tab, how] of F) {
  const p = await open(b, `#/findings?${tab === 'info' ? 'tab=info&' : ''}open=${id}`);
  const t0 = await tabs(p); const n0 = JSON.stringify(await nav(p));
  const s0 = await bar(p);
  check(`${id} locked at load (${s0.tier})`, s0.disabled === true && !/primary/.test(s0.cls), s0);
  if (id === 'f-pp-dup') await p.screenshot({ path: EV + 'b1-locked-pacific.png' });
  if (id === 'f-sc-unusual') await p.screenshot({ path: EV + 'b1-locked-sierra-full.png' });
  // mouse: forced click on the disabled button
  await p.click('.drawer .decide button:has-text("Confirm")', { force: true, timeout: 2000 }).catch(() => {});
  await p.waitForTimeout(250);
  check(`${id} forced mouse click changes nothing`, (await tabs(p)) === t0, await tabs(p));
  await p.keyboard.press('c'); await p.waitForTimeout(300);
  const tt = await toast(p);
  check(`${id} C while locked changes nothing and names what is left`, (await tabs(p)) === t0 && /Still to confirm/.test(tt) && JSON.stringify(await nav(p)) === n0, `${await tabs(p)} | toast: ${tt}`);
  // tick all but one, still locked
  const idx = await p.evaluate(() => [...document.querySelectorAll('.drawer .qcheck input')].map((x, i) => x.checked ? -1 : i).filter((i) => i >= 0));
  const labels = await p.$$('.drawer .qcheck label');
  const boxes = idx.map((i) => labels[i]);
  for (const x of boxes.slice(0, -1)) await x.click();
  await p.waitForTimeout(100);
  const s1 = await bar(p);
  check(`${id} still locked with one item left`, s1.disabled === true, s1);
  await boxes[boxes.length - 1].click(); await p.waitForTimeout(150);
  const s2 = await bar(p);
  check(`${id} unlocks (green) when the tier is complete`, s2.disabled === false && /primary/.test(s2.cls) && !s2.left, s2);
  // untick a prefilled one -> locks again, then re-tick
  const first = await p.$('.drawer .qcheck label');
  await first.click(); await p.waitForTimeout(100);
  const s3 = await bar(p);
  check(`${id} unticking a pre-filled item locks again`, s3.disabled === true, s3);
  await first.click(); await p.waitForTimeout(100);
  if (how === 'mouse') await p.click('.drawer .decide button:has-text("Confirm")'); else await p.keyboard.press('c');
  await p.waitForTimeout(350);
  const t1 = await tabs(p); const tt1 = await toast(p);
  check(`${id} confirm by ${how} after ticking moves it`, t1 !== t0 && /confirmed/.test(tt1), `${t0} -> ${t1} | toast: ${tt1}`);
  await go(p, '#/recoveries');
  const rc = await p.evaluate(() => document.querySelector('.rc-tbl')?.innerText.replace(/\s+/g, ' ') ?? '(none)');
  check(`${id} appears in Recoveries (Ready to request)`, rc.includes({ 'f-pp-dup': 'Pacific', 'f-nl-dup': 'Northwind', 'f-pp-disc': 'Pacific', 'f-sc-disc': 'Sierra', 'f-sc-unusual': 'Sierra' }[id]) && rc.split('Ready to request').length > 1, rc.slice(0, 300));
  await p.close();
}
// List-level C (no drawer): select with J, press C.
{
  const p = await open(b, '#/findings');
  const t0 = await tabs(p);
  await p.keyboard.press('j'); await p.waitForTimeout(250);
  const h = await p.evaluate(() => location.hash);
  await p.keyboard.press('c'); await p.waitForTimeout(300);
  check('list: J then C with proof incomplete changes nothing', (await tabs(p)) === t0, `${h} | ${await tabs(p)} | ${await toast(p)}`);
  await p.close();
}
// Full page
{
  const p = await open(b, '#/findings/f-pp-dup');
  const t0 = await p.evaluate(() => document.body.innerText.match(/(\d+ of \d+ confirmed)/)?.[0]);
  await p.keyboard.press('c'); await p.waitForTimeout(300);
  const after = await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').match(/Needs review|Ready to request/)?.[0]);
  check('full page: C with proof incomplete changes nothing', /Still to confirm/.test(await toast(p)), `${t0} | ${after} | ${await toast(p)}`);
  await p.screenshot({ path: EV + 'b1-fullpage-locked.png' });
  await p.close();
}
await b.close(); done();
