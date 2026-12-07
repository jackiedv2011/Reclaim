// The browser journeys. Each runs in its own fresh Chrome profile(s) against the disposable stack and records
// named checks through ctx.check(id, ok, detail). Every account, ledger and email address is synthetic.
import { randomBytes } from 'node:crypto'
import { sleep } from './cdp.mjs'
import { fonts } from './fonts.mjs'
import { confirmFinding, draftRequest, freshHome, importLedger, openSample, runImportDialog, saveEvidence, writesSince } from './flows.mjs'

const nbsp = (s) => s.replace(/ /g, ' ')

/** Screenshots only: brings Home's "Money coming back" card into view, so the picture shows the figures the checks read. */
async function showMoneyBack(b) {
  await b.evaluate(`[...document.querySelectorAll('main *')].filter((e) => e.textContent.trim().startsWith('Ready to request')).pop()?.scrollIntoView({ block: 'center' })`)
  await sleep(500)
}

/** Guest: opens the sample, reviews a finding, then imports a synthetic file and confirms its duplicate. */
export async function guest(ctx) {
  const b = await ctx.browser('guest')
  await openSample(b, ctx.app)
  const home = await b.flat('main')
  ctx.check('sample Home names the sample', /sample/i.test(home) && !/your uploaded files/i.test(home), home.match(/[^.]*sample[^.]*/i)?.[0])

  await b.hashTo('#/findings', 1500)
  await b.evaluate('document.querySelector(".mf-tr[aria-label]").click()')
  await sleep(900)
  await b.click('^Open as page$')
  await sleep(1200)
  const at = await b.where()
  const page = await b.flat('main')
  ctx.check('a sample finding opens as a page', /#\/findings\/[^/?]+$/.test(at) && /\bProof\b/.test(page) && /Reclaim checked/.test(page), at)
  ctx.check('the finding page offers a decision', /Confirm/.test((await b.buttons('main')).join(' | ')), null)
  await b.shot('sample-finding')

  await importLedger(b, ctx.fixture('owner-ledger.csv'))
  const own = await freshHome(b)
  ctx.check('own file replaces the sample', /owner-ledger/.test(own) && /8 payments/.test(own) && !/Sample payment ledger/.test(own), own.slice(0, 160))
  await confirmFinding(b, 'exact_duplicate-rec_0-rec_1')
  await b.hashTo('#/findings/exact_duplicate-rec_0-rec_1', 1500)
  const next = await b.evaluate(`[...document.querySelectorAll('main a')].find((a) => /Add evidence to ask for the money|Open the full case/.test(a.innerText))?.getAttribute('href')`)
  ctx.check('confirming offers the next step', !!next, next)
  await b.shot('confirmed')
  return [b]
}

/** Guest: a confirmed duplicate goes through evidence, approval and sending, then $500 of $1,250 comes back. */
export async function partialReturn(ctx) {
  const b = await ctx.browser('guest-recovery')
  await openSample(b, ctx.app)
  await importLedger(b, ctx.fixture('owner-ledger.csv'))
  await confirmFinding(b, 'exact_duplicate-rec_0-rec_1')
  await b.hashTo('#/case/exact_duplicate-rec_0-rec_1', 1800)
  await saveEvidence(b, { company: 'Test Co LLC', person: 'Test Bookkeeper' })
  await draftRequest(b, { amount: '1250.00', vendorEmail: 'ap@northwind.example.test' })
  await b.click('^Approve recovery request$', { within: 'main' })
  await sleep(1500)
  await b.click('^Mark request sent$', { within: 'main' })
  await sleep(1800)
  const waiting = await freshHome(b)
  // Demo simplification (2026-12-06): Home shows Awaiting vendor as a figure and the case under Next actions.
  ctx.check('Home counts the sent request as on the vendor', /Awaiting vendor \$1,250\.00/.test(waiting) && /Waiting on the vendor/.test(waiting), waiting.match(/Awaiting vendor .{0,20}/)?.[0])

  await b.hashTo('#/case/exact_duplicate-rec_0-rec_1', 1800)
  await b.click('^Record money back$', { within: 'main' })
  await sleep(900)
  await b.setByLabel('Amount settled', '500.00', 'main')
  // The request asked for the recommended vendor credit; this return arrived as cash, so say so (a credit needs a bill).
  await b.setByLabel('Came back as', 'refund', 'main')
  await b.setByLabel('Checked against', 'bank', 'main')
  await b.setByLabel('Settlement reference', 'TEST-REFUND-001', 'main')
  await b.click('^Record settled value$', { within: 'main' })
  await sleep(1800)
  const home = await freshHome(b)
  const block = home.slice(home.indexOf('Ready to request $'), home.indexOf('Ready to request $') + 260)
  ctx.check('Returned shows $500.00', /Returned \$500\.00/.test(block), block)
  ctx.check('Awaiting vendor shows $750.00', /Awaiting vendor \$750\.00/.test(block), null)
  ctx.check('the money-back figures say they cover every recovery to date', /Every recovery to date/.test(block), null)
  await b.reload(3000)
  const again = await freshHome(b)
  ctx.check('the partial return survives a reload', /Returned \$500\.00/.test(again) && /Awaiting vendor \$750\.00/.test(again), null)
  await showMoneyBack(b)
  await b.shot('partial-return-home')
  return [b]
}

/** Owner and bookkeeper on a real (disposable) account: stale approval refused, company name shown, viewer refused. */
export async function team(ctx) {
  const tag = randomBytes(4).toString('hex')
  const owner = { email: `owner.${tag}@example.test`, password: `T-${randomBytes(12).toString('base64url')}` }
  const keeper = { email: `bookkeeper.${tag}@example.test`, password: `T-${randomBytes(12).toString('base64url')}` }
  ctx.secret(owner.password, keeper.password)
  const company = 'Test Co E2E'
  const entity = 'Test Co E2E LLC'
  const O = await ctx.browser('owner')
  const K = await ctx.browser('bookkeeper')

  const signUp = async (b, who, first, last) => {
    await b.setByLabel('First name', first); await b.setByLabel('Last name', last)
    if (!(await b.evaluate('(document.querySelector("input[type=email]") || {}).value'))) await b.setByLabel('Work email', who.email)
    await b.setByLabel('Company name', company)
    await b.setByLabel('Password', who.password); await b.setByLabel('Confirm password', who.password)
    await b.tick('I agree')
    await b.click('^Create account$')
    await sleep(2500)
    const mail = (await ctx.mailbox(who.email)).find((m) => /Confirm your email/i.test(m.subject))
    if (!mail) throw new Error('no confirmation email in the dev mailbox')
    await b.goto(mail.link, 2500)
    await b.setByLabel('Password', who.password)
    await b.click('^Confirm my email$')
    await sleep(3500)
  }

  // Owner: sign up, skip setup, upload the synthetic ledger.
  await O.goto(`${ctx.app}/signup`, 1500)
  await signUp(O, owner, 'Owner', 'Test')
  await O.click('^(Skip setup|Skip for now)$').catch(() => {})
  await sleep(1500)
  if (!(await O.evaluate('!!document.querySelector("input[type=file]")'))) { await O.click('^(Upload a ledger|Import payments)$').catch(() => {}); await sleep(1500) }
  await O.upload('input[type=file]', [ctx.fixture('owner-ledger.csv')])
  await runImportDialog(O)
  const ownerHome = await O.flat('main')
  ctx.check('owner sees the imported ledger', /owner-ledger/.test(ownerHome) && /8 payments/.test(ownerHome), ownerHome.slice(0, 120))

  // Owner invites the bookkeeper.
  await O.hashTo('#/settings?tab=team', 2000)
  await O.setByLabel('Their work email', keeper.email, 'main')
  await O.setByLabel('Role', 'member', 'main')
  await O.click('^Send invitation$', { within: 'main' })
  await sleep(2000)
  const invite = (await ctx.mailbox(keeper.email)).find((m) => /invited you/i.test(m.subject))
  ctx.check('the invitation reaches the dev mailbox', !!invite, invite?.subject)

  // Bookkeeper: open the invite, create an account, confirm, join.
  await K.goto(invite.link, 2500)
  await K.click('^Create an account$')
  // Q24: the form takes the invited address from the server's preview of the token (never from the URL).
  const prefilled = await K.waitFor(`document.querySelector('#signup-email')?.value === ${JSON.stringify(keeper.email)}`, 8000).catch(() => false)
  ctx.check('Q24: sign-up from the invite fills in the invited address', prefilled, await K.evaluate("document.querySelector('#signup-email')?.value === '' ? 'empty' : 'other value'"))
  const joining = await K.flat('body').catch(() => '')
  ctx.check('Q24: sign-up says which workspace and role it joins', joining.includes(`join ${company} on Reclaim as a bookkeeper`), joining.slice(0, 160))
  await signUp(K, keeper, 'Book', 'Keeper')
  await K.click(`^Join ${company}$`)
  await sleep(4000)
  const keeperHome = await K.flat('main')
  ctx.check('bookkeeper joins and sees the same ledger', /owner-ledger/.test(keeperHome) && /8 payments/.test(keeperHome), keeperHome.slice(0, 120))

  // Q24: the same link, once used, opened signed out: it says so on both pages and nothing claims success.
  const late = await ctx.browser('late')
  const inviteUrl = new URL(invite.link)
  await late.goto(`${ctx.app}/signup?next=${encodeURIComponent(inviteUrl.pathname + inviteUrl.search)}`, 1500)
  const usedSignup = await late.waitForText(/already used/, { timeout: 8000 }).then((t) => t.replace(/\s+/g, ' ')).catch(() => late.flat('body'))
  const usedEmail = await late.evaluate("document.querySelector('#signup-email')?.value ?? null")
  ctx.check('Q24: a used invite says so on sign-up and fills nothing in', /already used/.test(usedSignup) && usedEmail === '' && !usedSignup.includes(`join ${company}`), usedSignup.slice(0, 200))
  await late.goto(invite.link, 1500)
  const usedInvite = await late.waitForText(/already used/, { timeout: 8000 }).then((t) => t.replace(/\s+/g, ' ')).catch(() => late.flat('body'))
  ctx.check('Q24: the used invite link says so and offers Log in, not Join', /not available/i.test(usedInvite) && /already used/.test(usedInvite) && /Log in/.test(usedInvite) && !/Join /.test(usedInvite), usedInvite.slice(0, 200))

  // Owner turns on "a second person approves".
  await O.reload(3000)
  await O.hashTo('#/settings?tab=team', 2000)
  await O.click('^A second person approves', { within: 'main' })
  await sleep(1500)
  const policy = await O.flat('main')
  ctx.check('second-person approval is on', /someone other than the person who prepared a request has to approve it/i.test(policy), null)

  // Bookkeeper confirms the USD duplicate, saves evidence naming the entity, and sends for approval.
  await K.reload(3000)
  await confirmFinding(K, 'exact_duplicate-rec_0-rec_1')
  await K.hashTo('#/case/exact_duplicate-rec_0-rec_1', 2000)
  await saveEvidence(K, { company: entity, person: 'Book Keeper' })
  await draftRequest(K, { amount: '1250.00', vendorEmail: 'ap@northwind.example.test' })
  await K.click('^Send for approval$', { within: 'main' })
  await sleep(2500)

  // Owner opens the request for approval and leaves the page as it is. An open tab picks up a teammate's change on
  // focus or reload; a headless tab never gets focus, so it reloads, as the owner arriving later would.
  await O.reload(3000)
  await O.hashTo('#/approvals', 2000)
  await O.click('^Review$', { within: 'main' })
  await sleep(1500)
  const review = await O.flat('main')
  ctx.check('the approver sees $1,250.00 and the confirmed company name', /\$1,250\.00/.test(review) && review.includes(`Entity ${entity}`), review.match(/Entity .{0,40}/)?.[0])

  // Bookkeeper edits the amount and sends again; the owner's open page is now stale.
  await K.setByLabel('Amount to request', '1000.00', 'main')
  await sleep(800)
  await K.click('^Send for approval$', { within: 'main' })
  await sleep(2500)
  const before = O.log.network.length
  await O.click('^Approve$', { within: 'main' })
  await sleep(2500)
  const stale = await O.flat('main')
  const writes = writesSince(O, before)
  ctx.check('the stale approval is refused with 409', writes.some((w) => /case-commands 409$/.test(w)) && !writes.some((w) => /case-commands 200$/.test(w)), writes)
  ctx.check('the approver is told the request changed', /The request changed after it was sent for approval/.test(stale), stale.match(/The request changed[^.]*\./)?.[0])
  ctx.check('the approver now sees the edited $1,000.00', /\$1,000\.00 for Northwind Supply/.test(stale), null)
  await O.shot('stale-approval')

  // Owner approves the current version.
  await O.click('^Dismiss$').catch(() => {})
  const approveFrom = O.log.network.length
  await O.click('^Approve$', { within: 'main' })
  await sleep(2500)
  ctx.check('the current version can be approved', writesSince(O, approveFrom).some((w) => /case-commands 200$/.test(w)), writesSince(O, approveFrom))
  await O.hashTo('#/approvals', 1500)
  ctx.check('nothing is left waiting for approval', /Waiting for approval 0/.test(await O.flat('main')), null)

  // Run 3 §4 pilot replay: the bookkeeper previews the approved request, sends it "by hand" (no email leaves Reclaim:
  // this stack has no mail provider, and the vendor's address must stay empty in the dev mailbox), marks it sent, and
  // records $500 of the $1,000 coming back. The owner's Home then shows the partial return.
  await K.reload(3000)
  await K.hashTo('#/case/exact_duplicate-rec_0-rec_1', 2000)
  const preview = await K.evaluate(`(() => { const d = [...document.querySelectorAll('main details')].find((e) => /Preview request/.test(e.querySelector('summary')?.innerText || '')); if (!d) return null; d.open = true; return d.innerText.replace(/\\s+/g, ' ') })()`)
  ctx.check('the approved request previews the vendor address and $1,000.00', !!preview && preview.includes('To ap@northwind.example.test') && /\$1,000\.00/.test(preview), preview?.slice(0, 200))
  ctx.check('the case says it is approved and must be sent by hand', (await K.buttons('main')).some((n) => /^Approved for outreach/.test(n)) && /Now send it from your email/.test(await K.flat('main')), null)
  await K.shot('team-approved-preview')
  const sentFrom = K.log.network.length
  await K.click('^Mark request sent$', { within: 'main' })
  await sleep(2000)
  ctx.check('marking it sent is recorded', writesSince(K, sentFrom).some((w) => /case-commands 200$/.test(w)), writesSince(K, sentFrom))
  ctx.check('no email was sent to the vendor', (await ctx.mailbox('ap@northwind.example.test')).length === 0, null)

  // Money received is recorded by the owner or an admin (server/caseCommands.ts MONEY_COMMANDS). Run 3 §4 first run:
  // the bookkeeper was shown the form, the server refused it (403), the entry was wiped and the reason appeared out of
  // view. Now the bookkeeper is told who records it, and offered no form.
  const keeperFrom = K.log.network.length
  await K.click('^Record money back$', { within: 'main' })
  await sleep(900)
  const keeperPanel = await K.evaluate(`document.querySelector('[role=tabpanel][aria-label="Record money back"]')?.innerText.replace(/\\s+/g, ' ') ?? null`)
  ctx.check('the bookkeeper is told only the owner or an admin records money received, with no form to fill in',
    /Only the owner or an admin can record money received/.test(keeperPanel ?? '') && !(await K.evaluate('!!document.querySelector("#settled-amount")')) && !(await K.buttons('main')).includes('Record settled value'), keeperPanel)
  ctx.check('the bookkeeper sends no money change to the server', writesSince(K, keeperFrom).length === 0, writesSince(K, keeperFrom))
  await K.shot('team-bookkeeper-money-tab')

  await O.reload(3000)
  await O.hashTo('#/case/exact_duplicate-rec_0-rec_1', 2000)
  await O.click('^Record money back$', { within: 'main' })
  await sleep(900)
  await O.setByLabel('Amount settled', '500.00', 'main')
  await O.setByLabel('Came back as', 'refund', 'main')
  await O.setByLabel('Checked against', 'bank', 'main')
  await O.setByLabel('Settlement reference', 'TEST-REFUND-001', 'main')
  const ownerFrom = O.log.network.length
  await O.click('^Record settled value$', { within: 'main' })
  await sleep(1800)
  ctx.check('the owner records $500.00 back', writesSince(O, ownerFrom).some((w) => /case-commands 200$/.test(w)), writesSince(O, ownerFrom))
  await O.reload(3000)
  const ownerMoney = await freshHome(O)
  const moneyBlock = ownerMoney.slice(ownerMoney.indexOf('Ready to request $'), ownerMoney.indexOf('Ready to request $') + 260)
  ctx.check('the owner sees Returned $500.00', /Returned \$500\.00/.test(moneyBlock), moneyBlock)
  ctx.check('the owner sees $500.00 of the $1,000.00 request still awaiting the vendor', /Awaiting vendor \$500\.00/.test(moneyBlock), null)
  ctx.check('the owner sees the money-back figures cover every recovery to date', /Every recovery to date/.test(moneyBlock), null)
  await O.reload(3000)
  const ownerAgain = await freshHome(O)
  ctx.check('the partial return survives a reload', /Returned \$500\.00/.test(ownerAgain) && /Awaiting vendor \$500\.00/.test(ownerAgain), null)
  await showMoneyBack(O)
  await O.shot('team-partial-return-home')

  // Owner demotes the bookkeeper to Viewer.
  await O.hashTo('#/settings?tab=team', 2000)
  const demoted = await O.evaluate(`(() => { const s = [...document.querySelectorAll('main select')].find((e) => (e.labels && e.labels[0] && /Role for Book/.test(e.labels[0].innerText)) || /Role for Book/.test(e.getAttribute('aria-label') || '')); if (!s) return false;
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'viewer'); s.dispatchEvent(new Event('change', { bubbles: true })); return true })()`)
  await sleep(2000)
  ctx.check('the bookkeeper is now a Viewer', demoted && /Book Keeper is now viewer/i.test(await O.flat('main')), null)

  // The demoted user reloads, opens an undecided finding and tries the "needs info" shortcut.
  await K.reload(3500)
  await K.hashTo('#/findings/exact_duplicate-rec_2-rec_3', 2000)
  const head = async () => (await K.flat('main')).slice(0, 300)
  const beforeState = await head()
  ctx.check('the Viewer sees a read-only line and no decision buttons', /You can view this finding\. Only an owner or bookkeeper can decide it\./.test(beforeState + await K.flat('main')) && !(await K.buttons('main')).some((n) => /^(Confirm|Needs info|Dismiss)$/.test(n)), null)
  const shortcutFrom = K.log.network.length
  // Every toast shown is recorded, because one can be replaced or closed before a single read of the page catches it.
  await K.evaluate(`document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.__keys = []; window.__toasts = [];
    window.addEventListener('keydown', (e) => window.__keys.push(e.key + '@' + e.target.tagName), true);
    new MutationObserver(() => { const t = document.querySelector('.toast'); if (t && !window.__toasts.includes(t.innerText)) window.__toasts.push(t.innerText) }).observe(document.body, { subtree: true, childList: true, characterData: true })`)
  await K.key('i')
  await sleep(1500)
  const toasts = JSON.parse(await K.evaluate('JSON.stringify(window.__toasts)'))
  ctx.check('the shortcut is refused with a message', toasts.some((t) => /You can view this workspace but not change findings/.test(t)), { toasts, keys: await K.evaluate('JSON.stringify(window.__keys)') })
  ctx.check('the shortcut sends no change to the server', writesSince(K, shortcutFrom).length === 0, writesSince(K, shortcutFrom))
  await K.reload(3500)
  await K.hashTo('#/findings/exact_duplicate-rec_2-rec_3', 2000)
  const afterState = await head()
  ctx.check('the finding is unchanged after reload', afterState === beforeState, afterState === beforeState ? null : { beforeState, afterState })
  await K.shot('viewer-finding')
  return [O, K]
}

/** QA Q8 and Q16 as a user sees them: a KWD duplicate keeps its fils; two seats billed together are not flagged. */
export async function precision(ctx) {
  const b = await ctx.browser('precision')
  await openSample(b, ctx.app)
  await importLedger(b, ctx.fixture('precision-ledger.csv'))
  await b.hashTo('#/findings', 2000)
  const list = nbsp(await b.flat('main'))
  ctx.check('Q8: the KWD duplicate is listed at KWD 1.234', /Gulf Trading/.test(list) && /KWD 1\.234\b/.test(list), list.match(/.{0,40}KWD[^A-Z]{0,20}/)?.[0])
  ctx.check('Q8: no KWD 1.23 rounded to hundredths', !/KWD 1\.23(?!\d)/.test(list), null)
  ctx.check('Q8 control: the USD duplicate is $100.25', /\$100\.25/.test(list), null)
  ctx.check('Q16: the two-seat subscription raises no finding', !/Seat Co/.test(list), list.match(/.{0,30}Seat Co.{0,60}/)?.[0])
  // Demo simplification (2026-12-06): Home no longer repeats the flagged amount; the Findings strip carries it.
  ctx.check('Q8: the USD figure holds only USD; KWD is listed beside it', /Possible payment errors flagged \$100\.25 Also KWD 1\.234/.test(list), list.match(/Possible payment errors flagged .{0,60}/)?.[0])
  const home = nbsp(await freshHome(b))
  ctx.check('Q8: Home adds no KWD into a dollar figure', !/\$101\.4\d/.test(home), home.match(/.{0,40}\$101\.4\d.{0,20}/)?.[0])
  await b.shot('precision-findings')
  return [b]
}

/**
 * QA Q6, Q8 and Q31 as a user sees them (Run 3 §2): blank currencies stay unknown, recovery says it is USD-only before
 * import and where a request is unavailable, and payments with no reference are a stated coverage limit.
 */
export async function limits(ctx) {
  const b = await ctx.browser('limits')
  await openSample(b, ctx.app)
  await b.hashTo('#/home', 800)
  await b.click('^Import payments$', { within: 'main' })
  await b.waitFor(`document.querySelector('input[type=file][aria-label="Upload a CSV ledger"]')`, 10000)
  await b.upload('input[type=file][aria-label="Upload a CSV ledger"]', [ctx.fixture('limits-ledger.csv')])
  // The file has been read once the dialog reports on it (either way: this wait must not decide the checks below).
  await b.waitFor(`/usable invoice reference/.test(document.querySelector('[role=dialog]')?.innerText ?? '')`, 10000)
  const dialog = nbsp(await b.flat('[role=dialog]'))
  ctx.check('Q8: before import, the file is told 2 EUR rows can be reviewed but not requested', /US dollars only for now\. 2 rows in EUR can be reviewed but not requested\./.test(dialog), dialog.match(/Recovery requests[^.]*\.[^.]*\./)?.[0])
  ctx.check('Q6: before import, the 2 blank rows are counted and not read as USD', /2 rows leave the currency blank/.test(dialog) && /2 rows with a blank currency can be requested only after you confirm/.test(dialog), null)
  ctx.check('Q31: before import, the 10 unreferenced payments are named as a limit', /10 payments have no usable invoice reference/.test(dialog), null)
  await b.shot('limits-import')
  await runImportDialog(b)
  const home = nbsp(await freshHome(b))
  ctx.check('Q6: Home adds no other or blank currency into a dollar figure', !/\$(350|550|650)\.00/.test(home), home.match(/.{0,40}\$(350|550|650)\.00.{0,20}/)?.[0])
  ctx.check('Q31: Home states the reference limit for the same 16 payments', /16 payments/.test(home) && /10 payments have no usable invoice reference/.test(home) && !/Routine Fuel/.test(home), null)
  await b.hashTo('#/findings', 2000)
  const list = nbsp(await b.flat('main'))
  ctx.check('Q6: the Findings strip lists the other currencies beside the USD figure', /Possible payment errors flagged \$250\.00 Also €300\.00 \+ 100\.00 \(currency not known\)/.test(list), list.match(/Possible payment errors flagged .{0,90}/)?.[0])
  ctx.check('Q31: the routine same-day pairs raise no finding', !/Routine Fuel/.test(list), list.match(/.{0,30}Routine Fuel.{0,60}/)?.[0])
  await b.hashTo('#/findings/exact_duplicate-rec_2-rec_3', 2000)
  const blank = nbsp(await b.flat('main'))
  ctx.check('Q6: the blank-currency explanation prints no dollar sign', /paid 2 times at 100\.00 \(currency not known\)/.test(blank) && !/\$100\.00/.test(blank), blank.match(/Invoice B-7[^.]{0,120}/)?.[0])
  ctx.check('Q8: the blank-currency finding says a request needs USD confirmed in evidence', /The file leaves this finding’s currency blank, so a request needs its evidence to confirm it was paid in US dollars\./.test(blank), null)
  await b.hashTo('#/findings/exact_duplicate-rec_4-rec_5', 2000)
  const eur = nbsp(await b.flat('main'))
  ctx.check('Q8: the EUR finding says no request can be prepared', /This finding is in EUR, so Reclaim can’t prepare a request for it\./.test(eur), eur.match(/Recovery requests[^.]*\.[^.]*\./)?.[0])
  await b.hashTo('#/findings/exact_duplicate-rec_0-rec_1', 2000)
  ctx.check('Q8 control: the USD finding carries no currency note', !/US dollars only/.test(await b.flat('main')), null)
  await confirmFinding(b, 'exact_duplicate-rec_4-rec_5')
  await b.hashTo('#/case/exact_duplicate-rec_4-rec_5', 2000)
  const kase = nbsp(await b.flat('main'))
  ctx.check('Q8: the EUR case says why no request, beside why it was flagged', /Why it was flagged.{0,400}This finding is in EUR, so Reclaim can’t prepare a request for it/.test(kase), kase.match(/Recovery requests[^.]*\.[^.]*\./)?.[0])
  await b.shot('limits-eur-case')
  return [b]
}

/** Every public path and every V4 route in the sample, with what each rendered and any errors. */
export async function routes(ctx) {
  const b = await ctx.browser('routes')
  const rows = []
  const record = async (label) => {
    const mark = { c: b.log.console.length, e: b.log.exceptions.length, f: b.log.failed.length }
    await sleep(900)
    const text = (await b.text('main').catch(() => '')) || (await b.text())
    const a = await b.a11y()
    rows.push({ label, at: await b.where(), h1: a.h1, chars: text.length, head: text.replace(/\s+/g, ' ').slice(0, 100), exceptions: b.log.exceptions.slice(mark.e), failed: b.log.failed.slice(mark.f), consoleErrors: b.log.console.slice(mark.c).filter((c) => c.startsWith('error')), dupIds: a.dupIds, overflowX: a.overflowX })
  }
  for (const p of ['/', '/login', '/signup', '/forgot-password', '/privacy', '/terms', '/checkout', '/invite', '/does-not-exist', '/audit']) { await b.goto(ctx.app + p, 1500); await record(`path ${p}`) }
  await openSample(b, ctx.app)
  await record('sample landing')
  for (const h of ['home', 'findings', 'recoveries', 'approvals', 'payments', 'vendors', 'insights', 'ask', 'system', 'reports', 'nonsense']) { await b.hashTo(`#/${h}`, 300); await record(`#/${h}`) }
  // List rows open a side panel, not a link, so detail pages are reached the way a person does: the first finding's
  // "Open as page", then the vendor and recovery links on that page (or on Home). The sample has no recovery, so that
  // one is recorded as skipped; the partialReturn journey opens a recovery page.
  const firstLink = (prefix) => b.evaluate(`[...document.querySelectorAll('a[href^="${prefix}"]')].map((a) => a.getAttribute('href')).find((h) => h.split('/').length > 2 && !h.includes('?')) ?? null`)
  const detail = async (list, href) => { if (href) { await b.hashTo(href, 900); await record(`detail ${href}`) } else rows.push({ label: `detail ${list}`, skipped: 'no link to one in the sample' }) }
  await b.hashTo('#/findings', 1500)
  await b.evaluate('document.querySelector(".mf-tr[aria-label]").click()')
  await sleep(900)
  await b.click('^Open as page$')
  await sleep(1200)
  await record(`detail ${(await b.where()).replace(/^[^#]*/, '')}`)
  const vendor = await firstLink('#/vendors/')
  let recovery = await firstLink('#/recoveries/')
  if (!recovery) { await b.hashTo('#/home', 900); recovery = await firstLink('#/recoveries/') }
  await detail('vendors', vendor)
  await detail('recoveries', recovery)
  for (const id of ['approve', 'findings', 'vendors', 'recoveries']) { await b.hashTo(`#/${id}/does-not-exist`, 300); await record(`#/${id}/does-not-exist`) }
  ctx.note('routes', rows)
  const ran = rows.filter((r) => !r.skipped)
  ctx.check('every route rendered without a page exception', ran.every((r) => r.exceptions.length === 0), ran.filter((r) => r.exceptions.length).map((r) => r.label))
  ctx.check('every route rendered something', ran.every((r) => r.chars > 20), ran.filter((r) => r.chars <= 20).map((r) => r.label))
  const details = ran.filter((r) => r.label.startsWith('detail '))
  ctx.check('the finding and vendor reached by link open as pages', details.length >= 2 && details.every((r) => !/No \w+ with this link/.test(r.head)), details.map((r) => `${r.label}: ${r.head.slice(0, 60)}`))
  ctx.check('no duplicate element ids', ran.every((r) => r.dupIds.length === 0), ran.filter((r) => r.dupIds.length).map((r) => `${r.label}: ${r.dupIds.join(',')}`))
  return [b]
}

export const JOURNEYS = { guest, partialReturn, team, precision, limits, fonts, routes }
