// Deleting the demo ledger or the sample removes it for good: the screen updates at once, a reload doesn't bring it
// back, nothing of it is left in browser storage (or, signed in, on the server), and it can be started again.
//
// The bug this guards: after deleting the demo ledger ("Try the demo ledger"), trying it again was refused as a
// repeat upload ("This file repeats 31 of its 31 payments…") because its rows stayed in the Free plan's upload
// registry (localStorage, and the server's upload_rows). Only clearing the site's data got the demo back.
import { randomBytes } from 'node:crypto'
import { expect, test, type Page } from 'playwright/test'

const APP = () => process.env.E2E_APP as string
const API = () => process.env.E2E_API as string
const DEMO = 'Reclaim_Demo_Ledger_Recovery_Case'

type Snapshot = { local: Record<string, string>; session: Record<string, string> }
const storage = (page: Page): Promise<Snapshot> =>
  page.evaluate(() => {
    const all = (s: Storage) => Object.fromEntries(Array.from({ length: s.length }, (_, i) => s.key(i)!).map((k) => [k, s.getItem(k) ?? '']))
    return { local: all(window.localStorage), session: all(window.sessionStorage) }
  })

/** Every key and value this browser holds that would bring the demo audit or the sample back, or block it. */
function leftovers(snap: Snapshot): string[] {
  const out: string[] = []
  for (const [key, value] of Object.entries(snap.local)) {
    if (key.includes('reclaim.project.v1.')) out.push(`local ${key}`)
    if (key.endsWith('reclaim.projects.active.v1') && value) out.push(`local ${key}=${value}`)
    if (key.endsWith('reclaim.projects.index.v1') && value.includes(DEMO)) out.push(`local ${key} lists the demo`)
    if (key.endsWith('reclaim.upload-rows.v1') && Object.keys(JSON.parse(value || '{}')).length > 0) out.push(`local ${key} remembers uploaded rows`)
  }
  for (const key of Object.keys(snap.session)) if (key.includes('reclaim.sample-session')) out.push(`session ${key}`)
  return out
}

const main = (page: Page) => page.locator('main').first()

async function skipTutorial(page: Page) {
  const skip = page.getByRole('button', { name: 'Skip tutorial' })
  if (await skip.isVisible().catch(() => false)) await skip.click()
}

/** Import payments → Try the demo ledger → through the review step until the dialog closes. */
async function importDemo(page: Page) {
  const dialog = page.getByRole('dialog').filter({ has: page.getByRole('button', { name: 'Try the demo ledger' }) })
  if (!(await dialog.isVisible().catch(() => false))) {
    await main(page).getByRole('button', { name: /^(Import payments|Upload a ledger)$/ }).first().click()
  }
  await dialog.getByRole('button', { name: 'Try the demo ledger' }).click()
  for (let i = 0; i < 4; i++) {
    const next = page.getByRole('dialog').getByRole('button', { name: /^(Check payments|Continue|Use these matches)$/ }).first()
    await next.waitFor({ timeout: 15_000 })
    await next.click()
    if (await page.getByRole('dialog').waitFor({ state: 'detached', timeout: 4_000 }).then(() => true, () => false)) break
  }
  await expect(page.getByRole('dialog')).toHaveCount(0)
}

/** Settings → Your data → Delete this audit → Delete audit. */
async function deleteOpenAudit(page: Page) {
  await page.evaluate(() => { window.location.hash = '#/settings?tab=data' })
  await page.getByRole('button', { name: 'Delete this audit' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete audit' }).click()
  await expect(page.getByRole('dialog').filter({ hasText: 'Delete this audit?' })).toHaveCount(0)
}

/** Nothing open: Home offers the way in, Audits lists nothing. (After a delete the app opens "Start an audit" over it.) */
async function expectNoAudit(page: Page) {
  await page.evaluate(() => { window.location.hash = '#/home' })
  await expect(main(page)).toContainText(/Try the sample ledger|Run the sample/)
  await expect(main(page)).not.toContainText(DEMO)
  await expect(main(page)).not.toContainText('Sample payment ledger ·')
  await page.evaluate(() => { window.location.hash = '#/audits' })
  await expect(main(page)).toContainText('No audits yet')
  await expect(main(page)).not.toContainText(DEMO)
  await expect(main(page)).not.toContainText('Sample payment ledger')
}

async function expectDemoOpen(page: Page) {
  await page.evaluate(() => { window.location.hash = '#/home' })
  await expect(main(page)).toContainText(`${DEMO} ·`)
  await expect(main(page)).toContainText('31 payments')
  await expect(page.getByText(/repeats \d+ of its \d+ payments/)).toHaveCount(0)
}

test('guest: the demo ledger can be deleted, stays deleted after a reload, and can be tried again', async ({ page }) => {
  // A guest session starts from the sample link; the demo ledger then replaces the sample.
  await page.goto(`${APP()}/audit?sample=1`)
  await expect(main(page)).toContainText('Sample payment ledger', { timeout: 120_000 })
  await skipTutorial(page)
  await importDemo(page)
  await expectDemoOpen(page)
  expect((await storage(page)).local).toHaveProperty(['reclaim.u.guest.reclaim.projects.active.v1'])

  await deleteOpenAudit(page)
  await expectNoAudit(page)
  expect(leftovers(await storage(page))).toEqual([])

  await page.reload()
  await expectNoAudit(page)
  expect(leftovers(await storage(page))).toEqual([])

  // Trying the demo again works: it is not refused as a repeat of the deleted one.
  await importDemo(page)
  await expectDemoOpen(page)
  await page.reload()
  await expectDemoOpen(page)
})

test('guest: the sample can be deleted, stays deleted after a reload, and can be run again', async ({ page }) => {
  await page.goto(`${APP()}/audit?sample=1`)
  await expect(main(page)).toContainText('Sample payment ledger', { timeout: 120_000 })
  await skipTutorial(page)
  expect(Object.keys((await storage(page)).session).some((k) => k.includes('reclaim.sample-session'))).toBe(true)

  await deleteOpenAudit(page)
  await expectNoAudit(page)
  expect(leftovers(await storage(page))).toEqual([])
  expect(page.url()).not.toContain('sample=')

  await page.reload()
  await expectNoAudit(page)
  expect(leftovers(await storage(page))).toEqual([])

  if (await page.getByRole('dialog').isVisible().catch(() => false)) await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.evaluate(() => { window.location.hash = '#/home' })
  await main(page).getByRole('button', { name: /^(Try the sample ledger|Run the sample)$/ }).first().click()
  await expect(main(page)).toContainText('Sample payment ledger ·')
  await skipTutorial(page)
  await page.reload()
  await expect(main(page)).toContainText('Sample payment ledger ·')
})

test('signed in (Free): the demo ledger is deleted from the account too, and can be tried again', async ({ page }) => {
  const email = `demo.${randomBytes(4).toString('hex')}@example.test`
  const password = `T-${randomBytes(12).toString('base64url')}`
  await page.goto(`${APP()}/signup`)
  await page.getByLabel('First name').fill('Demo')
  await page.getByLabel('Last name').fill('Tester')
  await page.getByLabel('Work email').fill(email)
  await page.getByLabel('Company name').fill('Test Co E2E')
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByLabel('Confirm password').fill(password)
  await page.getByLabel(/I agree/).check()
  await page.getByRole('button', { name: 'Create account' }).click()
  let link: string | undefined
  await expect.poll(async () => {
    const mail = (await (await fetch(`${API()}/api/dev/mailbox?to=${encodeURIComponent(email)}`)).json()) as { messages?: Array<{ subject: string; link: string }> }
    link = mail.messages?.find((m) => /Confirm your email/i.test(m.subject))?.link
    return !!link
  }).toBe(true)
  await page.goto(link!)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Confirm my email' }).click()
  // First-run setup: skip it; the audit page then offers the way in.
  await page.getByRole('button', { name: /^(Skip setup|Skip for now)$/ }).click()

  const serverAudits = async () => ((await (await page.request.get(`${APP()}/api/projects`)).json()) as { projects: Array<{ name: string }> }).projects

  await importDemo(page)
  await expectDemoOpen(page)
  await expect.poll(async () => (await serverAudits()).map((p) => p.name)).toEqual([DEMO])

  await deleteOpenAudit(page)
  await expectNoAudit(page)
  await expect.poll(async () => (await serverAudits()).length).toBe(0)
  expect(leftovers(await storage(page))).toEqual([])

  await page.reload()
  await expectNoAudit(page)
  expect(leftovers(await storage(page))).toEqual([])

  // Again: neither the browser nor the server (409 repeat_upload) refuses it.
  const refusals: number[] = []
  page.on('response', (res) => { if (res.url().includes('/api/projects/') && res.status() === 409) refusals.push(res.status()) })
  await importDemo(page)
  await expectDemoOpen(page)
  await expect.poll(async () => (await serverAudits()).map((p) => p.name)).toEqual([DEMO])
  expect(refusals).toEqual([])
  await page.reload()
  await expectDemoOpen(page)
})
