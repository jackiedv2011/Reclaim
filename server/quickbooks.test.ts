// @vitest-environment node
import { randomBytes } from 'node:crypto'
import { request as httpRequest } from 'node:http'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp, type App } from './app.ts'
import { loadConfig } from './config.ts'
import { openDatabase } from './db.ts'
import { DevMailer } from './mailer.ts'
import { openSecret, sealSecret } from './crypto.ts'
import { createQuickBooksClient, DISCOVERY_URL, endpointsFromDiscovery, FALLBACK_ENDPOINTS, pullLedger, QuickBooksReconnectError, PRODUCTION_API_BASE, SANDBOX_API_BASE, type QuickBooksClient, type QuickBooksTokens } from './quickbooks.ts'

const tokenKey = randomBytes(32)
const config = loadConfig({
  NODE_ENV: 'test', DATABASE_PATH: ':memory:', APP_ORIGIN: 'http://localhost:0', SESSION_DAYS: '1', REMEMBER_ME_DAYS: '30',
  QBO_CLIENT_ID: 'test-client', QBO_CLIENT_SECRET: 'test-secret', QBO_TOKEN_KEY: tokenKey.toString('base64'),
})

const REALM = '9341458505092846'
const SAMPLE = {
  company: { CompanyName: 'Sandbox Co' },
  entities: {
    Vendor: [{ Id: '56', DisplayName: 'Acme Supply' }],
    Bill: [{ Id: '101', DocNumber: 'INV-7781', TxnDate: '2026-08-01', TotalAmt: 1250, VendorRef: { value: '56', name: 'Acme Supply' } }],
    BillPayment: [
      { Id: '201', TxnDate: '2026-08-20', TotalAmt: 1250, PayType: 'Check', VendorRef: { name: 'Acme Supply' }, Line: [{ Amount: 1250, LinkedTxn: [{ TxnId: '101', TxnType: 'Bill' }] }] },
      { Id: '202', TxnDate: '2026-08-23', TotalAmt: 1250, PayType: 'Check', VendorRef: { name: 'Acme Supply' }, Line: [{ Amount: 1250, LinkedTxn: [{ TxnId: '101', TxnType: 'Bill' }] }] },
    ],
    VendorCredit: [],
    Deposit: [],
    Purchase: [{ Id: '401', TxnDate: '2026-09-05', TotalAmt: 80, DocNumber: '1', PaymentType: 'CreditCard', EntityRef: { type: 'Vendor', name: 'Acme Supply' } }],
  },
}

/** A stand-in for Intuit that records every call and hands out recognisable tokens. */
function fakeQuickBooks() {
  const calls: string[] = []
  let issued = 0
  const tokens = (expired = false): QuickBooksTokens => {
    issued += 1
    return { accessToken: `access-${issued}-SECRET`, refreshToken: `refresh-${issued}-SECRET`, accessExpiresAt: Date.now() + (expired ? -1 : 3_600_000), refreshExpiresAt: state.refreshLapsed ? Date.now() - 1 : Date.now() + 8_640_000_000 }
  }
  const state = { refreshLapsed: false, expireFirst: false, refused: false, revoked: [] as string[], cdc: { CDCResponse: [{ QueryResponse: [] }] } as Record<string, unknown> }
  const client: QuickBooksClient = {
    environment: 'sandbox',
    authorizationUrl: async ({ redirectUri, state: s }) => `https://appcenter.intuit.test/connect?redirect_uri=${encodeURIComponent(redirectUri)}&state=${s}`,
    exchangeCode: async ({ code }) => {
      calls.push('exchange')
      if (code !== 'good-code') throw new Error('bad code')
      return tokens(state.expireFirst)
    },
    refresh: async () => {
      calls.push('refresh')
      if (state.refused) throw new QuickBooksReconnectError('refused')
      return tokens()
    },
    revoke: async (refreshToken) => {
      calls.push('revoke')
      state.revoked.push(refreshToken)
    },
    companyInfo: async (realmId) => {
      calls.push(`companyinfo:${realmId}`)
      return SAMPLE.company
    },
    query: async (_realmId, accessToken, statement) => {
      calls.push(`query:${accessToken}`)
      const entity = statement.match(/from (\w+)/)![1] as keyof typeof SAMPLE.entities
      const ids = statement.match(/where Id in \(([^)]*)\)/)?.[1].replace(/'/g, '').split(',')
      return { QueryResponse: { [entity]: (SAMPLE.entities[entity] as Array<{ Id: string }>).filter((row) => !ids || ids.includes(row.Id)) } }
    },
    changes: async (_realmId, _accessToken, entities, since) => {
      calls.push(`cdc:${entities.join(',')}:${since.toISOString()}`)
      return state.cdc
    },
  }
  return { client, calls, state }
}

let app: App
let base: string
let qbo: ReturnType<typeof fakeQuickBooks>

class Client {
  cookies = new Map<string, string>()
  async call(path: string, init: RequestInit & { json?: unknown } = {}) {
    const headers = new Headers(init.headers)
    if (init.json !== undefined) headers.set('Content-Type', 'application/json')
    if (this.cookies.size) headers.set('Cookie', [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; '))
    const res = await fetch(base + path, { ...init, headers, body: init.json !== undefined ? JSON.stringify(init.json) : init.body, redirect: 'manual' })
    for (const line of res.headers.getSetCookie()) {
      const [pair, ...attrs] = line.split(';')
      const [name, value] = pair.split('=')
      if (attrs.some((a) => a.trim() === 'Max-Age=0')) this.cookies.delete(name)
      else this.cookies.set(name, value)
    }
    const text = await res.text()
    let body: any = null
    try {
      body = text ? JSON.parse(text) : null
    } catch {
      body = text
    }
    return { status: res.status, body, text, headers: res.headers }
  }
  get = (p: string) => this.call(p)
  post = (p: string, json: unknown = {}) => this.call(p, { method: 'POST', json })
  put = (p: string, json: unknown) => this.call(p, { method: 'PUT', json })
}

/** A minimal audit saved on the server, so it can be linked. */
const savedAudit = async (c: Client, id: string) => {
  const res = await c.put(`/api/projects/${id}`, {
    id, name: 'Linked audit', sourceLabel: 'quickbooks.csv', mode: 'upload', createdAt: 1, updatedAt: 2,
    environment: { records: [{ id: `${id}-r1`, vendor: 'Acme Supply', invoiceNumber: 'INV-1', invoiceDate: '2026-08-01', paymentDate: '2026-08-02', invoiceAmount: 1250, amountPaid: 1250 }], imports: [], result: { findings: [] } },
  })
  expect(res.status).toBe(200)
}

const person = (first: string, email: string) => ({ firstName: first, lastName: 'Test', email, company: `${first} Co`, password: 'correct-horse-battery', confirmPassword: 'correct-horse-battery', acceptedTerms: true, termsVersion: '2026-01' })

async function signedIn(first: string, email: string) {
  const c = new Client()
  expect((await c.post('/api/auth/signup', person(first, email))).status).toBe(201)
  const { body } = await new Client().get(`/api/dev/mailbox?to=${encodeURIComponent(email)}`)
  const token = new URL(body.messages[0].link).searchParams.get('token')
  expect((await c.post('/api/auth/verify-email', { token, password: 'correct-horse-battery' })).status).toBe(200)
  return c
}

/** Runs the whole connect round trip the way a browser would. */
async function connect(c: Client, code = 'good-code', realmId = REALM) {
  const start = await c.get('/api/integrations/quickbooks/connect')
  expect(start.status).toBe(302)
  const state = new URL(start.headers.get('location')!).searchParams.get('state')!
  return c.get(`/api/integrations/quickbooks/callback?code=${code}&state=${state}&realmId=${realmId}`)
}

const outcome = (res: { headers: Headers }) => new URL(res.headers.get('location')!, 'http://x').searchParams.get('quickbooks')

beforeEach(async () => {
  const db = openDatabase(':memory:')
  qbo = fakeQuickBooks()
  app = createApp({ config, db, mailer: new DevMailer(db), google: null, drafts: null, quickbooks: qbo.client })
  base = `http://127.0.0.1:${await app.listen(0)}`
})
afterEach(async () => {
  await app.close()
  app.db.close()
})

describe('sealed secrets', () => {
  const key = randomBytes(32)
  it('round-trips, and refuses a changed value, another key or another owner', () => {
    const sealed = sealSecret('refresh-token-value', key, 'quickbooks:user_a:1')
    expect(sealed).not.toContain('refresh-token-value')
    expect(openSecret(sealed, key, 'quickbooks:user_a:1')).toBe('refresh-token-value')
    expect(() => openSecret(sealed, randomBytes(32), 'quickbooks:user_a:1')).toThrow()
    expect(() => openSecret(sealed, key, 'quickbooks:user_b:1')).toThrow()
    const [v, iv, tag, body] = sealed.split('.')
    const flipped = Buffer.from(body, 'base64url')
    flipped[0] ^= 1
    expect(() => openSecret([v, iv, tag, flipped.toString('base64url')].join('.'), key, 'quickbooks:user_a:1')).toThrow()
    expect(() => openSecret([v, iv, tag.slice(0, 8), body].join('.'), key, 'quickbooks:user_a:1')).toThrow()
  })

  it('requires a 32-byte key in the environment', () => {
    expect(() => loadConfig({ QBO_CLIENT_ID: 'a', QBO_CLIENT_SECRET: 'b', QBO_TOKEN_KEY: 'too-short' })).toThrow(/32 random bytes/)
    expect(loadConfig({ QBO_CLIENT_ID: 'a', QBO_CLIENT_SECRET: 'b' }).quickbooks).toBeNull()
  })
})

describe('connecting QuickBooks', () => {
  it('needs a signed-in account', async () => {
    const guest = new Client()
    expect((await guest.get('/api/integrations/quickbooks')).status).toBe(401)
    const start = await guest.get('/api/integrations/quickbooks/connect')
    expect(start.status).toBe(302)
    // Intuit's Connect/Reconnect URL: after logging in, the browser comes straight back to start the connection.
    expect(start.headers.get('location')).toBe('/login?next=%2Fapi%2Fintegrations%2Fquickbooks%2Fconnect')
  })

  it('round trip: Intuit consent, tokens sealed at rest, status without any token', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    expect((await alice.get('/api/integrations/quickbooks')).body).toMatchObject({ available: true, environment: 'sandbox', connected: false })

    const start = await alice.get('/api/integrations/quickbooks/connect')
    const intuit = new URL(start.headers.get('location')!)
    expect(intuit.searchParams.get('redirect_uri')).toBe('http://localhost:0/api/integrations/quickbooks/callback')
    expect(start.headers.getSetCookie().join(';')).toMatch(/reclaim_qbo_state=.*Path=\/api\/integrations\/quickbooks.*HttpOnly/)

    const done = await alice.get(`/api/integrations/quickbooks/callback?code=good-code&state=${intuit.searchParams.get('state')}&realmId=${REALM}`)
    expect(outcome(done)).toBe('connected')
    expect(done.headers.get('location')).toMatch(/^\/audit\?entry=upload/)

    const row = app.db.prepare('SELECT * FROM integration_connections').get() as Record<string, unknown>
    expect(row).toMatchObject({ provider: 'quickbooks', realm_id: REALM, company_name: 'Sandbox Co' })
    expect(JSON.stringify(row)).not.toMatch(/SECRET/)

    const status = await alice.get('/api/integrations/quickbooks')
    expect(status.body).toMatchObject({ connected: true, companyName: 'Sandbox Co', lastSyncAt: null })
    expect(status.text).not.toMatch(/SECRET|access|refresh|realm/i)
  })

  it('refuses a callback whose state is missing, wrong, or was started by another account', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const bob = await signedIn('Bob', 'bob@example.com')
    expect(outcome(await alice.get(`/api/integrations/quickbooks/callback?code=good-code&state=nope&realmId=${REALM}`))).toBe('state')

    const start = await alice.get('/api/integrations/quickbooks/connect')
    const state = new URL(start.headers.get('location')!).searchParams.get('state')!
    // Bob replays Alice's state cookie and code in his own session.
    bob.cookies.set('reclaim_qbo_state', alice.cookies.get('reclaim_qbo_state')!)
    expect(outcome(await bob.get(`/api/integrations/quickbooks/callback?code=good-code&state=${state}&realmId=${REALM}`))).toBe('state')
    expect(outcome(await alice.get(`/api/integrations/quickbooks/callback?code=good-code&state=${state}&realmId=not-a-number`))).toBe('state')
    expect(app.db.prepare('SELECT COUNT(*) AS n FROM integration_connections').get()).toEqual({ n: 0 })
    expect(qbo.calls).not.toContain('exchange')
  })

  it('reports a cancelled consent without storing anything', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await alice.get('/api/integrations/quickbooks/connect')
    expect(outcome(await alice.get('/api/integrations/quickbooks/callback?error=access_denied'))).toBe('cancelled')
    expect(app.db.prepare('SELECT COUNT(*) AS n FROM integration_connections').get()).toEqual({ n: 0 })
  })
})

describe('the audit a connection keeps up to date', () => {
  const status = async (c: Client) => (await c.get('/api/integrations/quickbooks')).body

  it('is stored with the connection, kept on reconnecting the same company, and cleared for another company or on disconnect', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    expect((await alice.post('/api/integrations/quickbooks/link', { auditId: 'project_1' })).status).toBe(409)
    await connect(alice)
    expect((await status(alice)).linkedAuditId).toBeNull()
    await savedAudit(alice, 'project_1')
    expect((await alice.post('/api/integrations/quickbooks/link', { auditId: 'project_1' })).body).toEqual({ ok: true, linkedAuditId: 'project_1' })
    expect((await status(alice)).linkedAuditId).toBe('project_1')

    await connect(alice)
    expect((await status(alice)).linkedAuditId).toBe('project_1')
    await connect(alice, 'good-code', '1234567890')
    expect((await status(alice)).linkedAuditId).toBeNull()

    expect((await alice.post('/api/integrations/quickbooks/link', { auditId: 'project_1' })).status).toBe(200)
    await alice.post('/api/integrations/quickbooks/disconnect')
    await connect(alice, 'good-code', '1234567890')
    expect((await status(alice)).linkedAuditId).toBeNull()
  })

  it('accepts only an audit id, and only from its own account', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    expect((await alice.post('/api/integrations/quickbooks/link', { auditId: '../x' })).status).toBe(400)
    expect((await alice.post('/api/integrations/quickbooks/link', {})).status).toBe(400)
    expect((await new Client().post('/api/integrations/quickbooks/link', { auditId: 'project_1' })).status).toBe(401)
    const bob = await signedIn('Bob', 'bob@example.com')
    expect((await bob.post('/api/integrations/quickbooks/link', { auditId: 'project_9' })).status).toBe(409)
    expect((await status(alice)).linkedAuditId).toBeNull()
  })

  it('refuses an audit the account has not saved, including another account’s audit (S8)', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const bob = await signedIn('Bob', 'bob@example.com')
    await connect(alice)
    await connect(bob)
    await savedAudit(alice, 'alice_audit')
    const missing = await alice.post('/api/integrations/quickbooks/link', { auditId: 'never_saved' })
    expect(missing.status).toBe(404)
    expect(missing.body.code).toBe('audit_not_found')
    expect((await bob.post('/api/integrations/quickbooks/link', { auditId: 'alice_audit' })).status).toBe(404)
    expect((await status(bob)).linkedAuditId).toBeNull()
    expect((await alice.post('/api/integrations/quickbooks/link', { auditId: 'alice_audit' })).status).toBe(200)
    expect((await status(alice)).linkedAuditId).toBe('alice_audit')
  })
})

describe('importing and disconnecting', () => {
  it('imports the ledger as CSV the normal parser accepts', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const res = await alice.post('/api/integrations/quickbooks/sync')
    expect(res.status).toBe(200)
    expect(res.body.companyName).toBe('Sandbox Co')
    const [header, ...rows] = (res.body.csv as string).trim().split('\n')
    expect(header).toBe('vendor,invoice_number,invoice_date,invoice_amount,payment_date,amount_paid,terms,category,currency,transaction_id,company,source_account,transaction_type')
    expect(rows).toHaveLength(3)
    // Beside the CSV, the links it can't carry: both payments paid Bill 101.
    expect(res.body.facts.schemaVersion).toBe(1)
    expect(res.body.facts.payments['qbo:BillPayment:202'].bill).toEqual({ txnType: 'Bill', id: '101', txnDate: '2026-08-01', amountMinor: 125000, docNumber: 'INV-7781' })
    expect(Object.keys(res.body.facts.payments)).toEqual(['qbo:BillPayment:201', 'qbo:BillPayment:202', 'qbo:Purchase:401'])
    expect((await alice.get('/api/integrations/quickbooks')).body.lastSyncAt).toEqual(expect.any(Number))
  })

  it('after a recent import, reads only what changed, and fetches the bills changed payments link to', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    qbo.state.cdc = { CDCResponse: [{ QueryResponse: [
      { BillPayment: [
        { Id: '202', TxnDate: '2026-08-23', TotalAmt: 1200, PayType: 'Check', VendorRef: { value: '56', name: 'Acme Supply' }, MetaData: { CreateTime: '2026-08-23T10:00:00Z' }, Line: [{ Amount: 1200, LinkedTxn: [{ TxnId: '101', TxnType: 'Bill' }] }] },
        { Id: '203', status: 'Deleted', MetaData: { LastUpdatedTime: '2026-10-10T10:00:00Z' } },
      ] },
      { Purchase: [{ Id: '402', TxnDate: '2026-10-12', TotalAmt: 45, PaymentType: 'Cash', EntityRef: { type: 'Vendor', value: '56', name: 'Acme Supply' }, MetaData: { CreateTime: new Date().toISOString() } }] },
    ] }] }
    const since = Date.now() - 3 * 86_400_000
    const res = await alice.call('/api/integrations/quickbooks/sync', { method: 'POST', json: { since } })
    expect(res.status).toBe(200)
    expect(qbo.calls).toContain(`cdc:Vendor,Bill,BillPayment,VendorCredit,Deposit,Purchase:${new Date(since).toISOString()}`)
    expect(res.body.facts.sync).toEqual({ realmId: REALM, mode: 'changes', since, touched: ['BillPayment:202', 'BillPayment:203', 'Purchase:402'], removed: [{ txnType: 'BillPayment', id: '203' }] })
    const rows = (res.body.csv as string).trim().split('\n').slice(1)
    // Bill 101 didn't change, but was fetched by id so the payment still names its invoice.
    expect(rows).toEqual([expect.stringMatching(/^Acme Supply,INV-7781,2026-08-01,1250,2026-08-23,1200,.*qbo:BillPayment:202,/), expect.stringContaining('qbo:Purchase:402')])
    expect(res.body.facts.searched).toEqual({ vendorCredits: 0, deposits: 0, purchases: 1, billPayments: 0 })
  })

  it('pulls the whole ledger when the last import is older than QuickBooks keeps changes', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const res = await alice.call('/api/integrations/quickbooks/sync', { method: 'POST', json: { since: Date.now() - 31 * 86_400_000 } })
    expect(res.body.facts.sync.mode).toBe('full')
    expect(qbo.calls.some((c) => c.startsWith('cdc:'))).toBe(false)
    expect((res.body.csv as string).trim().split('\n')).toHaveLength(4)
  })

  it('pulls the whole ledger when a change set is too large to be complete', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    qbo.state.cdc = { CDCResponse: [{ QueryResponse: [{ Purchase: Array.from({ length: 1000 }, (_, i) => ({ Id: String(i + 1) })) }] }] }
    const res = await alice.call('/api/integrations/quickbooks/sync', { method: 'POST', json: { since: Date.now() - 86_400_000 } })
    expect(res.body.facts.sync.mode).toBe('full')
    expect(qbo.calls.some((c) => c.startsWith('cdc:'))).toBe(true)
  })

  it('refreshes an expired access token and re-seals the new one', async () => {
    qbo.state.expireFirst = true
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const before = (app.db.prepare('SELECT tokens_sealed FROM integration_connections').get() as { tokens_sealed: string }).tokens_sealed
    expect((await alice.post('/api/integrations/quickbooks/sync')).status).toBe(200)
    expect(qbo.calls).toContain('refresh')
    expect(qbo.calls.filter((c) => c.startsWith('query:')).every((c) => c === 'query:access-2-SECRET')).toBe(true)
    expect((app.db.prepare('SELECT tokens_sealed FROM integration_connections').get() as { tokens_sealed: string }).tokens_sealed).not.toBe(before)
  })

  it('asks to reconnect, and forgets the connection, when Intuit refuses the refresh token', async () => {
    qbo.state.expireFirst = true
    qbo.state.refused = true
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const res = await alice.post('/api/integrations/quickbooks/sync')
    expect(res.status).toBe(409)
    expect(res.body.code).toBe('quickbooks_reconnect')
    expect((await alice.get('/api/integrations/quickbooks')).body.connected).toBe(false)
  })

  it('keeps accounts apart: another account sees nothing and cannot use moved tokens', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const bob = await signedIn('Bob', 'bob@example.com')
    await connect(alice)
    expect((await bob.get('/api/integrations/quickbooks')).body.connected).toBe(false)
    expect((await bob.post('/api/integrations/quickbooks/sync')).status).toBe(409)

    // Someone with database access copies Alice's sealed tokens onto Bob's account.
    const bobId = (app.db.prepare("SELECT id FROM users WHERE email = 'bob@example.com'").get() as { id: string }).id
    app.db.prepare("INSERT INTO integration_connections (user_id, provider, realm_id, company_name, tokens_sealed, connected_at) SELECT ?, provider, realm_id, company_name, tokens_sealed, connected_at FROM integration_connections WHERE provider = 'quickbooks'").run(bobId)
    const stolen = await bob.post('/api/integrations/quickbooks/sync')
    expect(stolen.status).toBe(409)
    expect(stolen.body.code).toBe('quickbooks_reconnect')
    expect(qbo.calls.filter((c) => c.startsWith('query:'))).toHaveLength(0)
  })

  it('disconnect cancels access with Intuit and deletes the sealed tokens', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    expect((await alice.post('/api/integrations/quickbooks/disconnect')).status).toBe(200)
    expect(qbo.state.revoked).toEqual(['refresh-1-SECRET'])
    expect(app.db.prepare('SELECT COUNT(*) AS n FROM integration_connections').get()).toEqual({ n: 0 })
    expect((await alice.post('/api/integrations/quickbooks/sync')).status).toBe(409)
  })

  describe("Intuit's Disconnect URL", () => {
    const landing = '/api/integrations/quickbooks/disconnected'

    it('forgets the connection once Intuit confirms it was disconnected on their side', async () => {
      const alice = await signedIn('Alice', 'alice@example.com')
      await connect(alice)
      qbo.state.refused = true
      const res = await alice.get(landing)
      expect(res.status).toBe(302)
      expect(outcome(res)).toBe('disconnected')
      expect(app.db.prepare('SELECT COUNT(*) AS n FROM integration_connections').get()).toEqual({ n: 0 })
    })

    it('keeps a connection Intuit still accepts, and says so', async () => {
      const alice = await signedIn('Alice', 'alice@example.com')
      await connect(alice)
      expect(outcome(await alice.get(landing))).toBe('still_connected')
      expect(qbo.calls).toContain('refresh')
      expect((await alice.get('/api/integrations/quickbooks')).body.connected).toBe(true)
    })

    it('says disconnected when there is nothing stored, and shows a signed-out visitor the plain disconnected page', async () => {
      const alice = await signedIn('Alice', 'alice@example.com')
      expect(outcome(await alice.get(landing))).toBe('disconnected')
      expect(qbo.calls).not.toContain('refresh')
      const guest = await new Client().get(landing)
      expect(guest.status).toBe(302)
      expect(guest.headers.get('location')).toBe('/quickbooks/disconnected')
    })

    it('checks the company Intuit names for a signed-out visitor, and deletes the connection only if Intuit refuses it', async () => {
      const alice = await signedIn('Alice', 'alice@example.com')
      await connect(alice)
      const count = () => app.db.prepare('SELECT COUNT(*) AS n FROM integration_connections').get()
      // Accepted: nothing changes, and the page says the same thing.
      const kept = await new Client().get(`${landing}?realmId=${REALM}`)
      expect(kept.headers.get('location')).toBe('/quickbooks/disconnected')
      expect(count()).toEqual({ n: 1 })
      // Another company, or a malformed id: no call to Intuit at all.
      const before = qbo.calls.filter((c) => c === 'refresh').length
      await new Client().get(`${landing}?realmId=123`)
      await new Client().get(`${landing}?realmId=abc`)
      expect(qbo.calls.filter((c) => c === 'refresh').length).toBe(before)
      // Refused: the connection is gone.
      qbo.state.refused = true
      const gone = await new Client().get(`${landing}?realmId=${REALM}`)
      expect(gone.headers.get('location')).toBe('/quickbooks/disconnected')
      expect(count()).toEqual({ n: 0 })
    })
  })

  it('asks for a new connection once the refresh token has passed the expiry Intuit gave, without calling Intuit', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    qbo.state.expireFirst = true
    qbo.state.refreshLapsed = true
    await connect(alice)
    const res = await alice.post('/api/integrations/quickbooks/sync')
    expect(res.status).toBe(409)
    expect(res.body.code).toBe('quickbooks_reconnect')
    expect(qbo.calls).not.toContain('refresh')
    expect(app.db.prepare('SELECT COUNT(*) AS n FROM integration_connections').get()).toEqual({ n: 0 })
  })

  it('refuses TRACE, OPTIONS and other unused methods', async () => {
    // fetch won't send TRACE, so this goes through node:http.
    const send = (method: string) => new Promise<{ status: number; allow: string | undefined }>((resolve, reject) => {
      const req = httpRequest(`${base}/api/integrations/quickbooks`, { method }, (res) => {
        res.resume()
        res.on('end', () => resolve({ status: res.statusCode ?? 0, allow: res.headers.allow }))
      })
      req.on('error', reject)
      req.end()
    })
    for (const method of ['TRACE', 'OPTIONS', 'PROPFIND']) {
      expect(await send(method)).toEqual({ status: 405, allow: 'GET, HEAD, POST, PUT, PATCH, DELETE' })
    }
  })

  it('sends no-cache and no-store on API responses', async () => {
    const res = await fetch(`${base}/api/integrations/quickbooks`)
    expect(res.headers.get('cache-control')).toBe('no-cache, no-store')
  })

  it('is unavailable, not broken, when the server has no QuickBooks keys', async () => {
    const bareDb = openDatabase(':memory:')
    const bare = createApp({ config: { ...config, quickbooks: null }, db: bareDb, mailer: new DevMailer(bareDb), google: null, drafts: null })
    const port = await bare.listen(0)
    const saved = base
    base = `http://127.0.0.1:${port}`
    try {
      const c = await signedIn('Cara', 'cara@example.com')
      expect((await c.get('/api/integrations/quickbooks')).body).toEqual({ available: false })
      expect(outcome(await c.get('/api/integrations/quickbooks/connect'))).toBe('unavailable')
    } finally {
      base = saved
      await bare.close()
    }
  })
})

describe.each([
  ['sandbox', SANDBOX_API_BASE],
  ['production', PRODUCTION_API_BASE],
] as const)('the QuickBooks client is read-only (%s)', (environment, API_HOST) => {
  it(`reads company data only with GET, only from ${API_HOST}, only with SELECT`, async () => {
    const seen: Array<{ method: string; url: URL; signal?: AbortSignal | null }> = []
    const fakeFetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = new URL(String(input))
      seen.push({ method: init?.method ?? 'GET', url, signal: init?.signal })
      if (url.pathname.startsWith('/.well-known/')) return Response.json({ authorization_endpoint: FALLBACK_ENDPOINTS.authorization, token_endpoint: FALLBACK_ENDPOINTS.token, revocation_endpoint: FALLBACK_ENDPOINTS.revocation })
      if (url.pathname.endsWith('/tokens/bearer')) return Response.json({ access_token: 'a', refresh_token: 'r', expires_in: 3600, x_refresh_token_expires_in: 8_640_000 })
      if (url.pathname.includes('/companyinfo/')) return Response.json({ CompanyInfo: SAMPLE.company })
      if (url.pathname.endsWith('/cdc')) return Response.json({ CDCResponse: [{ QueryResponse: [] }] })
      const entity = url.searchParams.get('query')!.match(/from (\w+)/)![1] as keyof typeof SAMPLE.entities
      return Response.json({ QueryResponse: { [entity]: SAMPLE.entities[entity] } })
    }) as typeof fetch
    const client = createQuickBooksClient('id', 'secret', fakeFetch, environment)
    expect(client.environment).toBe(environment)
    const tokens = await client.exchangeCode({ code: 'c', redirectUri: 'http://localhost/cb' })
    await pullLedger(client, REALM, tokens.accessToken)

    // Every company-data request went to this environment's host, and nowhere else.
    expect(seen.filter((s) => s.url.hostname.includes('quickbooks.api.intuit.com')).every((s) => s.url.origin === API_HOST)).toBe(true)
    const data = seen.filter((s) => s.url.origin === API_HOST)
    expect(data.length).toBeGreaterThan(5)
    expect(data.every((s) => s.method === 'GET')).toBe(true)
    // Every request to Intuit gives up after Intuit's own 45-second limit.
    expect(seen.every((s) => s.signal instanceof AbortSignal)).toBe(true)
    // Anything sent with another method went to Intuit's sign-in service, never to company data.
    expect(seen.filter((s) => s.method !== 'GET').every((s) => s.url.hostname === 'oauth.platform.intuit.com')).toBe(true)
    expect(data.map((s) => s.url.searchParams.get('query')).filter(Boolean).every((q) => /^select \* from (Vendor|Bill|BillPayment|VendorCredit|Deposit|Purchase) /.test(q!))).toBe(true)

    seen.length = 0
    await client.changes(REALM, tokens.accessToken, ['BillPayment', 'Purchase'], new Date('2026-10-01T00:00:00Z'))
    expect(seen).toHaveLength(1)
    expect(seen[0].method).toBe('GET')
    expect(seen[0].url.origin + seen[0].url.pathname).toBe(`${API_HOST}/v3/company/${REALM}/cdc`)
    expect(seen[0].url.searchParams.get('entities')).toBe('BillPayment,Purchase')
    expect(seen[0].url.searchParams.get('changedSince')).toBe('2026-10-01T00:00:00.000Z')
    await expect(client.changes(REALM, 'a', ['Invoice'], new Date())).rejects.toThrow(/ledger entities/)

    await expect(client.query(REALM, 'a', 'delete from Bill where Id = 1')).rejects.toThrow(/Only SELECT/)
    await expect(client.query(REALM, 'a', 'select * from Customer')).rejects.toThrow(/ledger entities/)
    await expect(client.query(REALM, 'a', 'select * from Invoice where Id = 1')).rejects.toThrow(/ledger entities/)
    await expect(client.query(REALM, 'a', 'select count(*) from Employee')).rejects.toThrow(/ledger entities/)

    // A failed read names Intuit's trace id, for their support, and never the response body.
    const failing = createQuickBooksClient('id', 'secret', (async () => new Response('{"Fault":"access-SECRET"}', { status: 500, headers: { intuit_tid: '1-abc-123' } })) as typeof fetch, environment)
    const err = await failing.query(REALM, 'a', 'select * from Bill').catch((e: Error) => e)
    expect(err.message).toBe('QuickBooks read failed (500, intuit_tid 1-abc-123).')
    await expect(client.companyInfo('../../v3/company/1/bill', 'a')).rejects.toThrow(/company id/)
  })
})

describe("Intuit's OAuth discovery document", () => {
  const doc = {
    authorization_endpoint: 'https://appcenter.intuit.com/connect/oauth2/v9',
    token_endpoint: 'https://oauth.platform.intuit.com/oauth2/v9/tokens/bearer',
    revocation_endpoint: 'https://developer.api.intuit.com/v9/oauth2/tokens/revoke',
  }
  const recording = (answer: (url: URL) => Response | Promise<Response>) => {
    const seen: URL[] = []
    const fetchImpl = (async (input: string | URL | Request) => {
      const url = new URL(String(input))
      seen.push(url)
      if (url.pathname.endsWith('/tokens/bearer')) return Response.json({ access_token: 'a', refresh_token: 'r', expires_in: 3600 })
      if (url.pathname.endsWith('/tokens/revoke')) return new Response(null, { status: 200 })
      return answer(url)
    }) as typeof fetch
    return { seen, fetchImpl }
  }

  it.each(['sandbox', 'production'] as const)('signs in, exchanges and revokes at the addresses Intuit publishes (%s)', async (environment) => {
    const { seen, fetchImpl } = recording(() => Response.json(doc))
    const client = createQuickBooksClient('id', 'secret', fetchImpl, environment)
    const url = new URL(await client.authorizationUrl({ redirectUri: 'http://localhost/cb', state: 's' }))
    expect(url.origin + url.pathname).toBe(doc.authorization_endpoint)
    await client.exchangeCode({ code: 'c', redirectUri: 'http://localhost/cb' })
    await client.revoke('r')
    expect(seen.map((u) => u.toString())).toEqual([DISCOVERY_URL[environment], doc.token_endpoint, doc.revocation_endpoint])
  })

  it('reads the document once and reuses it', async () => {
    const { seen, fetchImpl } = recording(() => Response.json(doc))
    const client = createQuickBooksClient('id', 'secret', fetchImpl)
    await Promise.all([client.authorizationUrl({ redirectUri: 'x', state: '1' }), client.authorizationUrl({ redirectUri: 'x', state: '2' })])
    await client.refresh('r')
    expect(seen.filter((u) => u.pathname.startsWith('/.well-known/'))).toHaveLength(1)
  })

  it('falls back to the known addresses when the document is unreachable or broken', async () => {
    for (const answer of [() => new Response('nope', { status: 503 }), () => Response.json({ issuer: 'x' }), () => { throw new Error('offline') }]) {
      const { seen, fetchImpl } = recording(answer)
      const client = createQuickBooksClient('id', 'secret', fetchImpl)
      expect(new URL(await client.authorizationUrl({ redirectUri: 'x', state: 's' })).origin + '/connect/oauth2').toBe(FALLBACK_ENDPOINTS.authorization)
      await client.refresh('r')
      expect(seen.at(-1)!.toString()).toBe(FALLBACK_ENDPOINTS.token)
    }
  })

  it('never sends the client secret anywhere but an https Intuit address', () => {
    const bad = (field: keyof typeof doc, value: string) => endpointsFromDiscovery({ ...doc, [field]: value })
    expect(endpointsFromDiscovery(doc)).toEqual({ authorization: doc.authorization_endpoint, token: doc.token_endpoint, revocation: doc.revocation_endpoint })
    expect(bad('token_endpoint', 'https://evil.example/tokens/bearer')).toBeNull()
    expect(bad('token_endpoint', 'http://oauth.platform.intuit.com/oauth2/v1/tokens/bearer')).toBeNull()
    expect(bad('token_endpoint', 'https://intuit.com.evil.example/t')).toBeNull()
    expect(bad('token_endpoint', 'https://evilintuit.com/t')).toBeNull()
    expect(bad('revocation_endpoint', 'https://user:pw@developer.api.intuit.com/r')).toBeNull()
    expect(bad('authorization_endpoint', 'https://appcenter.intuit.com:8443/connect')).toBeNull()
    expect(endpointsFromDiscovery(null)).toBeNull()
  })
})

describe('the QuickBooks client surface (C4.3)', () => {
  it('exposes only sign-in and read methods, so a write method cannot be added without failing this test', () => {
    const client = createQuickBooksClient('id', 'secret', (async () => new Response('{}')) as typeof fetch)
    const methods = Object.keys(client).filter((k) => typeof (client as unknown as Record<string, unknown>)[k] === 'function').sort()
    expect(methods).toEqual(['authorizationUrl', 'changes', 'companyInfo', 'exchangeCode', 'query', 'refresh', 'revoke'])
  })

  it('refuses a SELECT that smuggles a second statement or reads outside the ledger entities', async () => {
    const seen: string[] = []
    const client = createQuickBooksClient('id', 'secret', (async (_input: string | URL | Request, init?: RequestInit) => {
      seen.push(init?.method ?? 'GET')
      return Response.json({ QueryResponse: {} })
    }) as typeof fetch)
    await expect(client.query(REALM, 'a', 'update Bill set TotalAmt = 0')).rejects.toThrow(/Only SELECT/)
    await expect(client.query(REALM, 'a', ' select * from Bill')).rejects.toThrow(/Only SELECT/)
    await expect(client.query(REALM, 'a', 'select * from Payment')).rejects.toThrow(/ledger entities/)
    expect(seen).toEqual([])
  })
})
