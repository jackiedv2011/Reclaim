// QA Q12: which outside domains the public site and the signed-in app contact. Not part of the default run; start it
// with `node e2e/browser/run.mjs network`. A request to another domain is recorded with what caused it and whether it
// carried a body. That is an inventory, not proof of a leak: fonts and scripts send the page address as Referer and
// the usual browser headers, nothing from the ledger, unless the entry shows a body.
import { randomBytes } from 'node:crypto'
import { sleep } from './cdp.mjs'
import { importLedger, openSample, runImportDialog } from './flows.mjs'

function outside(b, app, from = 0) {
  const own = new URL(app).host
  return b.log.network.slice(from).filter((r) => /^https?:/.test(r.url) && new URL(r.url).host !== own)
    .map((r) => ({ host: new URL(r.url).host, what: `${r.method} ${r.type} ${new URL(r.url).pathname.slice(0, 60)}`, causedBy: r.initiator ? r.initiator.replace(app, '').slice(0, 90) : null, body: r.body, status: r.status }))
}
const hosts = (list) => [...new Set(list.map((r) => r.host))].sort()

export async function network(ctx) {
  const pub = await ctx.browser('public')
  const publicReqs = []
  for (const p of ['/', '/login', '/signup', '/privacy', '/terms']) {
    const from = pub.log.network.length
    await pub.goto(ctx.app + p, 2500)
    publicReqs.push(...outside(pub, ctx.app, from).map((r) => ({ page: p, ...r })))
  }

  // Signed in: a fresh account, then page load, import and opening a finding, each recorded on its own.
  const tag = randomBytes(4).toString('hex')
  const who = { email: `network.${tag}@example.test`, password: `T-${randomBytes(12).toString('base64url')}` }
  ctx.secret(who.password)
  const b = await ctx.browser('signed-in')
  await b.goto(`${ctx.app}/signup`, 1500)
  await b.setByLabel('First name', 'Net'); await b.setByLabel('Last name', 'Check')
  await b.setByLabel('Work email', who.email); await b.setByLabel('Company name', 'Network Test Co')
  await b.setByLabel('Password', who.password); await b.setByLabel('Confirm password', who.password)
  await b.tick('I agree')
  await b.click('^Create account$')
  await sleep(2500)
  const mail = (await ctx.mailbox(who.email)).find((m) => /Confirm your email/i.test(m.subject))
  await b.goto(mail.link, 2500)
  await b.setByLabel('Password', who.password)
  await b.click('^Confirm my email$')
  await sleep(3500)
  await b.click('^(Skip setup|Skip for now)$').catch(() => {})
  await sleep(1500)

  const steps = {}
  let from = b.log.network.length
  await b.reload(4000)
  steps['page load (signed in)'] = outside(b, ctx.app, from)
  from = b.log.network.length
  if (!(await b.evaluate('!!document.querySelector("input[type=file]")'))) { await b.click('^(Upload a ledger|Import payments)$').catch(() => {}); await sleep(1500) }
  await b.upload('input[type=file]', [ctx.fixture('owner-ledger.csv')])
  await runImportDialog(b)
  steps.import = outside(b, ctx.app, from)
  from = b.log.network.length
  await b.hashTo('#/findings/exact_duplicate-rec_0-rec_1', 2500)
  steps['open a finding'] = outside(b, ctx.app, from)
  from = b.log.network.length
  await b.hashTo('#/home', 1500); await b.hashTo('#/reports', 2000); await b.hashTo('#/settings', 2000)
  steps['home, reports, settings'] = outside(b, ctx.app, from)

  // Run 3 §3: this server has no Stripe key, so nothing can be bought. A pilot user who reaches checkout (Plans, the
  // upgrade dialog, a saved link) is told so, and the page loads no card form: Stripe.js is not requested at all.
  from = b.log.network.length
  await b.goto(`${ctx.app}/checkout?plan=growth`, 3500)
  const checkout = outside(b, ctx.app, from)
  const checkoutText = await b.flat('main')
  ctx.note('checkout with billing off', { outside: checkout, text: checkoutText.slice(0, 300) })
  ctx.check('checkout with billing off requests nothing from Stripe or any other host', checkout.length === 0, hosts(checkout))
  ctx.check('checkout with billing off says paid plans are off and shows no card form or Subscribe button',
    /Paid plans aren.t switched on/.test(checkoutText) && !(await b.evaluate('!!document.querySelector("iframe[src*=stripe], .wk-checkout-pay")')), checkoutText.slice(0, 200))
  await b.shot('checkout-billing-off')

  // The guest sample as well: it is the same app without an account.
  const g = await ctx.browser('guest')
  from = g.log.network.length
  await openSample(g, ctx.app)
  await importLedger(g, ctx.fixture('owner-ledger.csv'))
  steps['guest sample and import'] = outside(g, ctx.app, from)

  const signedIn = Object.values(steps).flat()
  ctx.note('public', { hosts: hosts(publicReqs), requests: publicReqs })
  ctx.note('signedIn', { hosts: hosts(signedIn), steps })
  console.log(`  public site outside hosts: ${hosts(publicReqs).join(', ') || 'none'}`)
  console.log(`  signed-in app outside hosts: ${hosts(signedIn).join(', ') || 'none'}`)
  ctx.check('the signed-in app contacts no outside host', signedIn.length === 0, hosts(signedIn))
  ctx.check('no outside request from the signed-in app carries a body', signedIn.every((r) => !r.body), signedIn.filter((r) => r.body))
  ctx.check('the app still works: the import shows the ledger', /Northwind/.test(await b.flat('main') + await g.flat('main')), null)
  return [pub, b, g]
}

export const NETWORK_JOURNEYS = { network }
