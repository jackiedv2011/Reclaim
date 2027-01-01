// @vitest-environment node
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AdminDashboard } from '../src/contracts/admin.ts'
import { demoFingerprints } from './admin.ts'
import { deleteAccount } from './account.ts'
import { createApp, type App } from './app.ts'
import { loadConfig } from './config.ts'
import { hashToken, newToken } from './crypto.ts'
import { openDatabase } from './db.ts'
import { DevMailer } from './mailer.ts'
import { createVisitRecorder, groupVisits, localClock, type VisitRow } from './visits.ts'

const CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1'
// Wed Dec 30 2026, 3:20 pm in New York.
const NOON = Date.parse('2026-12-30T20:20:00Z')
const HOUR = 3_600_000
const DAY = 24 * HOUR

let app: App | null = null
let base: string
let clock = NOON

async function start(extra: Record<string, string> = {}) {
  const config = loadConfig({ NODE_ENV: 'test', DATABASE_PATH: ':memory:', APP_ORIGIN: 'http://localhost:0', ADMIN_EMAILS: 'Owner@Example.com, second@example.com', TRUST_PROXY: '1', ...extra })
  const db = openDatabase(':memory:')
  app = createApp({ config, db, mailer: new DevMailer(db), google: null, drafts: null, quickbooks: null, gmail: null, now: () => clock })
  base = `http://127.0.0.1:${await app.listen(0)}`
}
beforeEach(() => {
  clock = NOON
})
afterEach(async () => {
  await app?.close()
  app?.db.close()
  app = null
})

/** An account and a signed-in session for it, written straight to the database. */
function account(id: string, email: string, extra: { verified?: number; plan?: string; joined?: number } = {}) {
  app!.db.prepare('INSERT INTO users (id, email, email_verified, first_name, last_name, company, created_at, plan) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, email, extra.verified ?? 1, id, 'Person', `${id} Co`, extra.joined ?? NOON - 2 * DAY, extra.plan ?? 'free')
  const { token } = newToken()
  app!.db.prepare('INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(hashToken(token), id, NOON - 2 * DAY, Date.now() + DAY)
  return `reclaim_session=${token}`
}

const call = (path: string, init: { cookie?: string; method?: string; json?: unknown; ip?: string; ua?: string } = {}) =>
  fetch(base + path, {
    method: init.method ?? (init.json ? 'POST' : 'GET'),
    headers: { 'User-Agent': init.ua ?? CHROME, 'X-Forwarded-For': init.ip ?? '203.0.113.5', ...(init.cookie ? { Cookie: init.cookie } : {}), ...(init.json ? { 'Content-Type': 'application/json' } : {}) },
    body: init.json ? JSON.stringify(init.json) : undefined,
  })
const visit = (path: string, init: Parameters<typeof call>[1] & { kind?: string; source?: string } = {}) =>
  call('/api/visit', { ...init, json: { kind: init.kind ?? 'view', path, source: init.source ?? '', zone: 'America/New_York' } })
const board = async (cookie: string, query = '') => (await (await call(`/api/admin/dashboard?zone=America/New_York${query}`, { cookie })).json()) as AdminDashboard
const visitCount = () => (app!.db.prepare('SELECT COUNT(*) AS n FROM site_visits').get() as { n: number }).n

describe('who can open the dashboard', () => {
  it('answers a listed, confirmed account and nobody else, with the same 404 an unknown address gets', async () => {
    await start()
    const owner = account('owner', 'owner@example.com')
    const other = account('other', 'other@example.com')
    const unconfirmed = account('fake', 'second@example.com', { verified: 0 })
    expect((await call('/api/admin/dashboard', { cookie: owner })).status).toBe(200)

    const unknown = await (await call('/api/no-such-thing', { cookie: other })).text()
    for (const cookie of [undefined, other, unconfirmed]) {
      for (const [path, init] of [
        ['/api/admin/dashboard', {}], ['/api/admin', {}], ['/api/admin/leads', { json: { name: 'x' } }], ['/api/admin/leads/import', { json: { rows: [] } }],
        ['/api/admin/leads/lead_1', { method: 'PATCH', json: { note: 'x' } }], ['/api/admin/leads/lead_1', { method: 'DELETE' }], ['/api/admin/people/owner/team', { json: { team: true } }],
      ] as const) {
        const res = await call(path, { ...init, cookie })
        expect(res.status, `${path} as ${cookie ? 'someone else' : 'nobody'}`).toBe(404)
        expect(await res.text()).toBe(unknown)
      }
    }
  })

  it('is off, and counts nothing, when no admin is set', async () => {
    await start({ ADMIN_EMAILS: '' })
    const owner = account('owner', 'owner@example.com')
    expect((await call('/api/admin/dashboard', { cookie: owner })).status).toBe(404)
    expect((await visit('/')).status).toBe(204)
    await call('/api/contact', { json: { name: 'Dana', email: 'dana@acme.co', role: 'Controller' } })
    expect(visitCount()).toBe(0)
    expect(app!.db.prepare('SELECT COUNT(*) AS n FROM admin_leads').get()).toEqual({ n: 0 })
  })

  it('refuses to start with a mistyped admin address', () => {
    expect(() => loadConfig({ ADMIN_EMAILS: 'owner@example' })).toThrow(/ADMIN_EMAILS/)
  })
})

describe('counting visits', () => {
  it('never stores an address, a query string or a robot', async () => {
    await start()
    await visit('/pricing/', { source: 'www.linkedin.com' })
    await visit('/reset-password?token=SECRET')
    await visit('/', { ua: 'Googlebot/2.1' })
    await visit('/admin')
    const rows = app!.db.prepare('SELECT * FROM site_visits').all()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ path: '/pricing', source: 'linkedin.com', device: 'Computer', browser: 'Chrome', user_id: null })
    expect(JSON.stringify(rows)).not.toMatch(/203\.0\.113|SECRET|Mozilla/)
  })

  it('replaces its key each month, so nobody is followed from one month to the next', () => {
    const db = openDatabase(':memory:')
    let at = NOON
    const record = createVisitRecorder(db, () => at)
    const req = { headers: { 'user-agent': CHROME }, ip: '203.0.113.5' } as never
    record(req, { path: '/' }, null)
    at += HOUR
    record(req, { path: '/' }, null)
    at += 5 * DAY
    record(req, { path: '/' }, null)
    const [a, b, c] = (db.prepare('SELECT visitor FROM site_visits ORDER BY id').all() as Array<{ visitor: string }>).map((r) => r.visitor)
    expect(a).toBe(b)
    expect(c).not.toBe(a)
    expect(db.prepare('SELECT month FROM visit_keys').all()).toEqual([{ month: '2027-01' }])
    // A year on, old visits are gone.
    at += 366 * DAY
    record(req, { path: '/' }, null)
    expect(db.prepare('SELECT COUNT(*) AS n FROM site_visits').get()).toEqual({ n: 1 })
    db.close()
  })

  it('gives a visit to an account only while that account is the one signed in', () => {
    const row = (minutes: number, visitor: string, user_id: string | null): VisitRow => ({ at: NOON + minutes * 60_000, kind: 'view', visitor, user_id, path: '/', source: '', device: 'Computer', browser: 'Chrome', zone: '' })
    const visits = groupVisits([row(0, 'v1', null), row(5, 'v1', 'ann'), row(90, 'v1', null), row(0, 'school', 'ann'), row(1, 'school', 'bob'), row(2, 'school', null)])
    expect(visits.map((v) => [v.person, v.rows.length])).toEqual([['ann', 1], ['bob', 1], ['school', 1], ['ann', 2], ['v1', 1]])
  })

  it('reads days and hours in the owner’s time zone, across a clock change', () => {
    const ny = localClock('America/New_York')
    expect(ny(Date.parse('2026-12-31T04:59:00Z'))).toEqual({ day: '2026-12-30', weekday: 3, hour: 23 })
    expect(ny(Date.parse('2026-07-01T04:00:00Z'))).toEqual({ day: '2026-07-01', weekday: 3, hour: 0 })
  })
})

describe('the figures', () => {
  it('counts people once, finds the busy hour, compares with the range before, and leaves the team out', async () => {
    await start()
    const owner = account('owner', 'owner@example.com')
    const ann = account('ann', 'ann@acme.co')
    clock = NOON - 40 * DAY
    await visit('/', { ip: '198.51.100.9' })
    clock = NOON - DAY
    await visit('/', { source: 'linkedin.com', ip: '198.51.100.1' })
    await visit('/pricing', { ip: '198.51.100.1' })
    await visit('/', { ip: '198.51.100.2', ua: IPHONE })
    clock = NOON
    await visit('/audit', { cookie: ann, ip: '198.51.100.3' })
    await visit('/audit', { cookie: owner, ip: '198.51.100.4' })

    const d = await board(owner)
    expect(d.current).toEqual({ visitors: 3, visits: 3, views: 4, signups: 1 })
    expect(d.previous).toEqual({ visitors: 1, visits: 1, views: 1, signups: 0 })
    expect(d.daily).toHaveLength(30)
    expect(d.daily.slice(-2).map((x) => [x.day, x.visitors, x.views])).toEqual([['2026-12-29', 2, 3], ['2026-12-30', 1, 1]])
    expect(d.hours[2][15]).toBe(2) // Tuesday, 3 pm in New York
    expect(d.hours[3][15]).toBe(1)
    expect(d.sources).toEqual([{ name: 'Direct', visitors: 2, views: 2 }, { name: 'linkedin.com', visitors: 1, views: 1 }])
    expect(d.devices.map((x) => [x.name, x.visitors])).toEqual([['Computer', 2], ['Phone', 1]])
    expect(d.hereNow).toBe(1)
    expect(d.visits[0]).toMatchObject({ userId: 'ann', who: 'ann Person', pages: ['/audit'] })
    expect(d.visits.map((v) => v.pages)).toContainEqual(['/', '/pricing'])
    expect((await board(owner, '&team=1')).current.visitors).toBe(4)

    // Marking someone as team takes them out of the figures, and back in again.
    await call('/api/admin/people/ann/team', { cookie: owner, json: { team: true } })
    expect((await board(owner)).current).toMatchObject({ visitors: 2, signups: 0 })
    await call('/api/admin/people/ann/team', { cookie: owner, json: { team: false } })
    expect((await board(owner)).current).toMatchObject({ visitors: 3, signups: 1 })
  })

  it('tells real uploads from Reclaim’s own sample files, and paid plans from given ones', async () => {
    await start({ STRIPE_SECRET_KEY: 'sk_live_x', STRIPE_WEBHOOK_SECRET: 'whsec_x' })
    const owner = account('owner', 'owner@example.com')
    for (const id of ['real', 'demo', 'edited', 'guest', 'new', 'paid', 'late', 'gifted']) account(id, `${id}@acme.co`, { plan: id === 'gifted' ? 'growth' : 'free' })
    account('unconfirmed', 'unconfirmed@acme.co', { verified: 0 })
    const upload = app!.db.prepare('INSERT INTO upload_rows (user_id, fingerprint, project_id, first_seen) VALUES (?, ?, ?, ?)')
    const demo = demoFingerprints()
    for (const fp of ['r1', 'r2', demo[0]]) upload.run('real', fp, 'p', NOON)
    for (const fp of demo) upload.run('demo', fp, 'p', NOON)
    for (const fp of [...demo.slice(0, 20), 'changed']) upload.run('edited', fp, 'p', NOON)
    const visits = app!.db.prepare("INSERT INTO site_visits (at, kind, visitor, user_id, path, source, device, browser, zone) VALUES (?, ?, 'v9', ?, '/audit', '', 'Computer', 'Chrome', '')")
    visits.run(NOON - HOUR, 'sample', null)
    visits.run(NOON, 'view', 'guest')
    const sub = app!.db.prepare('INSERT INTO billing_accounts (user_id, stripe_customer_id, subscription_plan, subscription_status, current_period_end, updated_at) VALUES (?, ?, ?, ?, ?, 0)')
    sub.run('paid', 'cus_1', 'flat', 'active', NOON + DAY)
    sub.run('late', 'cus_2', 'growth', 'past_due', NOON)

    const people = Object.fromEntries((await board(owner)).people.map((p) => [p.id, p]))
    expect(Object.fromEntries(Object.entries(people).map(([id, p]) => [id, p.stage]))).toEqual({
      owner: 'signed_up', real: 'real_data', demo: 'tried_sample', edited: 'tried_sample', guest: 'tried_sample', new: 'signed_up', paid: 'paying', late: 'signed_up', gifted: 'signed_up', unconfirmed: 'unconfirmed',
    })
    expect(people.real).toMatchObject({ realRows: 2, demoRows: 1 })
    expect(people.edited).toMatchObject({ realRows: 0 })
    expect([people.paid.monthlyUsd, people.late.monthlyUsd, people.gifted.monthlyUsd]).toEqual([50, 0, 0])
    expect(people.owner.internal).toBe(true)
  })

  it('counts nobody as paying on a test Stripe key', async () => {
    await start({ STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: 'whsec_x' })
    const owner = account('owner', 'owner@example.com')
    account('tester', 'tester@acme.co')
    app!.db.prepare("INSERT INTO billing_accounts (user_id, stripe_customer_id, subscription_plan, subscription_status, updated_at) VALUES ('tester', 'cus_1', 'flat', 'active', 0)").run()
    const d = await board(owner)
    expect(d.billing.mode).toBe('test')
    expect(d.people.find((p) => p.id === 'tester')).toMatchObject({ stage: 'signed_up', monthlyUsd: 0, subscription: { status: 'active' } })
  })

  it('recognises every row of the sample file the app offers for download', () => {
    const rows = readFileSync(new URL('../public/sample-ledger.csv', import.meta.url), 'utf8').trim().split('\n').length - 1
    expect(demoFingerprints().length).toBeGreaterThanOrEqual(rows - 5) // exact duplicates in the sample share a fingerprint
  })
})

describe('people who may test it', () => {
  it('keeps contact-form messages, added people and imports in one list without repeats', async () => {
    await start()
    const owner = account('owner', 'owner@example.com')
    account('dana', 'dana@acme.co')
    const contact = (message: string) => call('/api/contact', { json: { name: 'Dana', email: 'Dana@Acme.co', role: 'Controller', message } })
    await contact('First')
    await contact('Second')
    const add = (json: unknown) => call('/api/admin/leads', { cookie: owner, json })
    expect((await add({ name: 'Lee', company: 'Lee CPA', status: 'contacted', note: 'Met at GrowATL' })).status).toBe(201)
    expect((await add({ name: 'Lee', company: 'Lee CPA' })).status).toBe(409)
    expect((await add({ note: 'nobody' })).status).toBe(400)
    const imported = await call('/api/admin/leads/import', { cookie: owner, json: { rows: [{ name: 'Mimi', email: 'mimi@books.co' }, { email: 'dana@acme.co' }, null] } })
    expect(await imported.json()).toEqual({ added: 1, skipped: 2 })

    const { leads } = await board(owner)
    expect(leads).toHaveLength(3)
    const dana = leads.find((l) => l.name === 'Dana')!
    expect(dana).toMatchObject({ email: 'dana@acme.co', source: 'contact_form', message: 'Second', status: 'considering', accountStage: 'signed_up' })
    expect((await call(`/api/admin/leads/${dana.id}`, { cookie: owner, method: 'PATCH', json: { status: 'testing' } })).status).toBe(200)
    expect((await call(`/api/admin/leads/${dana.id}`, { cookie: owner, method: 'PATCH', json: { status: 'nonsense' } })).status).toBe(400)
    expect((await call(`/api/admin/leads/${leads.find((l) => l.name === 'Mimi')!.id}`, { cookie: owner, method: 'DELETE' })).status).toBe(200)
    const after = (await board(owner)).leads
    expect(after).toHaveLength(2)
    expect(after.find((l) => l.id === dana.id)).toMatchObject({ status: 'testing', message: 'Second' })
  })
  it('goes with the account: visits are in the export, and deletion removes them and the contact message', async () => {
    await start()
    const owner = account('owner', 'owner@example.com')
    const dana = account('dana', 'dana@acme.co')
    await call('/api/contact', { json: { name: 'Dana', email: 'dana@acme.co', role: 'Controller', message: 'Hello' } })
    await visit('/audit', { cookie: dana })
    await visit('/audit', { cookie: owner })
    const exported = await (await call('/api/account/export', { cookie: dana })).json() as { siteVisits: unknown[] }
    expect(exported.siteVisits).toEqual([expect.objectContaining({ page: '/audit', what: 'opened a page', device: 'Computer' })])
    deleteAccount(app!.db, { id: 'dana', email: 'dana@acme.co' })
    expect(app!.db.prepare('SELECT user_id FROM site_visits').all()).toEqual([{ user_id: 'owner' }])
    expect((await board(owner)).leads).toEqual([])
  })
})
