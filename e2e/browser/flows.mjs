// Steps the journeys share. Each takes a page driver from cdp.mjs.
import { sleep } from './cdp.mjs'

/** Opens the made-up sample as a guest and waits for the V4 Home. */
export async function openSample(b, app) {
  await b.goto(`${app}/audit?sample=1`, 2500)
  await b.waitFor('location.hash.startsWith("#/home")', 30000)
  await b.waitFor('document.querySelector("main") && document.querySelector("main").innerText.length > 200', 15000)
}

/** From the V4 Home: Import payments → upload → Check payments (stepping through the column check if asked). */
export async function importLedger(b, file) {
  await b.hashTo('#/home', 800)
  await b.click('^Import payments$', { within: 'main' })
  await b.waitFor('document.querySelector(\'input[type=file][aria-label="Upload a CSV ledger"]\')', 10000)
  await b.upload('input[type=file][aria-label="Upload a CSV ledger"]', [file])
  await runImportDialog(b)
}

/** Steps through the import dialog until it closes: Continue, then Check payments. */
export async function runImportDialog(b) {
  await b.waitFor('document.querySelector("[role=dialog]")', 10000)
  for (let i = 0; i < 4; i++) {
    const names = await b.buttons('[role=dialog]')
    const next = names.find((n) => /^(Check payments|Continue|Use these matches)$/.test(n))
    if (!next) throw new Error(`import dialog: no way forward among ${names.join(' | ')}`)
    await b.click(next, { within: '[role=dialog]', exact: true })
    await sleep(2500)
    if (!(await b.evaluate('!!document.querySelector("[role=dialog]")'))) break
  }
  await b.waitFor('!document.querySelector("[role=dialog]") && location.hash.startsWith("#/")', 20000)
  await sleep(1000)
}

/** Opens a finding as a page and confirms it, ticking every check first. */
export async function confirmFinding(b, id) {
  await b.hashTo(`#/findings/${id}`, 1500)
  await b.tickAll('main')
  await b.click('^Confirm$', { within: 'main' })
  await sleep(1500)
}

/** Fills the case's evidence form with synthetic facts and saves it. */
export async function saveEvidence(b, { company, person }) {
  await b.waitFor('document.querySelector("form.wk-evq")', 10000)
  await b.evaluate(`(() => {
    const f = document.querySelector('form.wk-evq');
    const set = (e, v) => { const proto = e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })) };
    const values = { 'Company or legal entity': ${JSON.stringify(company)}, 'Where the company is identified': 'Synthetic ledger (test)', 'Supplier account or vendor ID': 'V-TEST-01', 'Where the supplier ID is shown': 'Supplier master (test)', 'Link to the bill, or where it\\u2019s filed': 'Bills folder, Mar 2025 (test)', 'Person confirming these facts': ${JSON.stringify(person)} };
    let pay = 0;
    for (const e of f.querySelectorAll('input:not([type=checkbox])')) {
      const label = (e.labels && e.labels[0] ? e.labels[0].innerText : '').trim().split('\\n')[0];
      if (values[label] !== undefined && !e.value) set(e, values[label]);
      else if (label === 'Payment or check number') set(e, 'TEST-CHK-' + (++pay));
      else if (label === 'Bank reference showing it cleared') set(e, 'TEST-TRACE-' + pay);
      else if (label === 'Where you checked' || label === 'How you know') set(e, 'Test bank statement, Mar 2025');
    }
    for (const c of f.querySelectorAll('input[type=checkbox]')) if (!c.checked) c.click();
  })()`)
  await sleep(500)
  await b.click('^Save evidence$', { within: 'main' })
  await sleep(1800)
}

/** Fills the recovery request: amount, vendor address and the two attestations. */
export async function draftRequest(b, { amount, vendorEmail }) {
  await b.setByLabel('Amount to request', amount, 'main')
  await b.setByLabel('Vendor email', vendorEmail, 'main')
  await b.tick('I confirmed this supplier', 'main')
  await b.tick('No, Reclaim surfaced', 'main')
  await sleep(600)
}

/** Home is re-rendered from a different route so its figures are read fresh. */
export async function freshHome(b) {
  await b.hashTo('#/insights', 400)
  await b.hashTo('#/home', 2200)
  return b.flat('main')
}

/** Non-GET calls to the API seen since `from` (an index into log.network). */
export const writesSince = (b, from) => b.log.network.slice(from).filter((r) => r.method !== 'GET' && r.method !== 'OPTIONS' && /\/api\//.test(r.url)).map((r) => `${r.method} ${new URL(r.url).pathname} ${r.status ?? ''}`.trim())
