// @vitest-environment node
import { randomBytes } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp, type App } from './app.ts'
import { loadConfig, type ServerConfig } from './config.ts'
import { openDatabase } from './db.ts'
import { DevMailer } from './mailer.ts'
import { buildRawMessage, createGmailClient, createGmailRoutes, GMAIL_SEND_SCOPE, GmailReconnectError, GmailSendError, type GmailClient } from './gmail.ts'
import { authorizedProject } from './testProject.ts'
import { ProjectStore } from './projectStore.ts'

// An isolated config: no SMTP, no Resend, nothing that could send real mail.
const tokenKey = randomBytes(32)
const config = loadConfig({
  NODE_ENV: 'test', DATABASE_PATH: ':memory:', APP_ORIGIN: 'http://localhost:0', SESSION_DAYS: '1', REMEMBER_ME_DAYS: '30',
  GOOGLE_CLIENT_ID: 'test-client', GOOGLE_CLIENT_SECRET: 'test-secret', GMAIL_TOKEN_KEY: tokenKey.toString('base64'),
})
let activeDataKeys: ServerConfig['dataKeys'] = config.dataKeys

/** A stand-in for Google that records every call. It never touches the network. */
function fakeGmail() {
  const state = {
    calls: [] as string[],
    sent: [] as string[],
    revoked: [] as string[],
    refreshRefused: false,
    sendFailure: null as null | 'rejected' | 'uncertain' | 'reconnect',
    threads: [] as Array<string | null>,
    issued: 0,
  }
  const client: GmailClient = {
    authorizationUrl: ({ redirectUri, state: s }) => `https://accounts.google.test/auth?redirect_uri=${encodeURIComponent(redirectUri)}&state=${s}`,
    exchangeCode: async ({ code }) => {
      state.calls.push('exchange')
      if (code === 'no-scope') {
        const { GmailScopeError } = await import('./gmail.ts')
        throw new GmailScopeError('unticked')
      }
      if (code !== 'good-code') throw new Error('bad code')
      state.issued += 1
      return { refreshToken: `refresh-${state.issued}-SECRET`, accessToken: 'access-SECRET', email: 'owner@gmail.com', sub: 'google-sub-1' }
    },
    accessToken: async (refreshToken) => {
      state.calls.push(`refresh:${refreshToken}`)
      if (state.refreshRefused) throw new GmailReconnectError('revoked')
      return 'fresh-access-SECRET'
    },
    send: async (accessToken, raw, threadId) => {
      state.calls.push(`send:${accessToken}`)
      state.threads.push(threadId ?? null)
      if (state.sendFailure === 'reconnect') throw new GmailReconnectError('401')
      if (state.sendFailure) throw new GmailSendError('failed', state.sendFailure)
      state.sent.push(raw)
      return { id: `msg-${state.sent.length}`, threadId: threadId ?? `thread-${state.sent.length}` }
    },
    revoke: async (t) => {
      state.calls.push('revoke')
      state.revoked.push(t)
    },
  }
  return { client, state }
}

let app: App
let base: string
let gmail: ReturnType<typeof fakeGmail>
let clock = Date.now()
const DAY = 24 * 60 * 60 * 1000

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

const person = (first: string, email: string) => ({ firstName: first, lastName: 'Test', email, company: `${first} Co`, password: 'correct-horse-battery', confirmPassword: 'correct-horse-battery', acceptedTerms: true, termsVersion: '2026-01' })

async function signedIn(first: string, email: string) {
  const c = new Client()
  expect((await c.post('/api/auth/signup', person(first, email))).status).toBe(201)
  const { body } = await new Client().get(`/api/dev/mailbox?to=${encodeURIComponent(email)}`)
  const token = new URL(body.messages[0].link).searchParams.get('token')
  expect((await c.post('/api/auth/verify-email', { token, password: 'correct-horse-battery' })).status).toBe(200)
  return c
}

async function connect(c: Client, code = 'good-code', next?: string) {
  const start = await c.get(`/api/integrations/gmail/connect${next ? `?next=${encodeURIComponent(next)}` : ''}`)
  expect(start.status).toBe(302)
  const state = new URL(start.headers.get('location')!).searchParams.get('state')!
  return c.get(`/api/integrations/gmail/callback?code=${code}&state=${state}`)
}
const outcome = (res: { headers: Headers }) => new URL(res.headers.get('location')!, 'http://x').searchParams.get('gmail')

const LETTER = { subject: 'Duplicate payment of invoice INV-1', body: 'Hello,\n\nWe paid invoice INV-1 twice. Please refund $6,800.00.\n\nThanks,\nAlice' }

/** Seeds an authorized server snapshot for Gmail route tests. Browser PUT cannot approve cases. */
async function seedCase(c: Client, project: Record<string, unknown>) {
  const userId = (await c.get('/api/auth/me')).body.user.id as string
  new ProjectStore(app.db, activeDataKeys).upsert(userId, project)
}

async function saveApprovedCase(c: Client, id = 's1', overrides: Record<string, unknown> = {}) {
  const { project, findingId } = authorizedProject(id, { vendor: 'Sierra Coffee Supply', invoice: `INV-${id}`, amount: 6800, requested: 6800 })
  Object.assign(project.environment.caseStates[findingId], { recoverySubject: LETTER.subject, recoveryDraft: LETTER.body, recoveryRecipientEmail: 'ap@sierra.test', ...overrides })
  await seedCase(c, project)
  return { project, findingId, payload: { projectId: id, findingId, to: 'ap@sierra.test', cc: [], subject: LETTER.subject, body: LETTER.body, amountRequested: 6800 } }
}

beforeEach(async () => {
  activeDataKeys = config.dataKeys
  const db = openDatabase(':memory:')
  gmail = fakeGmail()
  clock = Date.now()
  app = createApp({ config, db, mailer: new DevMailer(db), google: null, drafts: null, quickbooks: null, gmail: gmail.client, now: () => clock })
  base = `http://127.0.0.1:${await app.listen(0)}`
})
afterEach(async () => {
  await app.close()
  app.db.close()
})

describe('the message Reclaim hands Gmail', () => {
  it('adds only the selected evidence summary as a text attachment', () => {
    const email = { from: 'owner@gmail.com', fromName: '', to: 'ap@vendor.test', cc: [], subject: 'Refund request', body: 'Hello' }
    const mime = Buffer.from(buildRawMessage({ ...email, evidenceAttachment: 'Invoice INV-1' }), 'base64url').toString('utf8')
    expect(mime).toContain('Content-Disposition: attachment; filename="payment-evidence.txt"')
    expect(mime).toContain(Buffer.from('Invoice INV-1').toString('base64'))
  })
  const decode = (raw: string) => Buffer.from(raw, 'base64url').toString('utf8')

  it('is plain text from the connected address, with the approved subject and body', () => {
    const raw = buildRawMessage({ from: 'owner@gmail.com', fromName: 'Alice Test', to: 'ap@vendor.test', cc: ['books@us.test'], subject: 'Refund request', body: 'Line one\nLine two' })
    const mime = decode(raw)
    const [head, body] = mime.split('\r\n\r\n')
    expect(head).toContain('From: "Alice Test" <owner@gmail.com>')
    expect(head).toContain('To: ap@vendor.test')
    expect(head).toContain('Cc: books@us.test')
    expect(head).toContain('Subject: Refund request')
    expect(head).toContain('Content-Type: text/plain; charset="UTF-8"')
    expect(Buffer.from(body.replace(/\r\n/g, ''), 'base64').toString('utf8')).toBe('Line one\r\nLine two')
  })

  it('encodes non-ASCII subjects and names, and refuses header injection', () => {
    const mime = decode(buildRawMessage({ from: 'owner@gmail.com', fromName: 'Zoë', to: 'ap@vendor.test', cc: [], subject: 'Remboursement – facture', body: 'x' }))
    expect(mime).toMatch(/Subject: =\?UTF-8\?B\?.+\?=/)
    expect(mime).toMatch(/From: =\?UTF-8\?B\?.+\?= <owner@gmail.com>/)
    expect(mime).not.toContain('Cc:')
    expect(() => buildRawMessage({ from: 'owner@gmail.com', fromName: '', to: 'ap@vendor.test', cc: [], subject: 'Hi\r\nBcc: evil@x.test', body: 'x' })).toThrow()
    expect(() => buildRawMessage({ from: 'owner@gmail.com', fromName: '', to: 'ap@vendor.test\r\nBcc: evil@x.test', cc: [], subject: 'Hi', body: 'x' })).toThrow()
    expect(() => buildRawMessage({ from: 'owner@gmail.com', fromName: '', to: 'a@b.test, c@d.test', cc: [], subject: 'Hi', body: 'x' })).toThrow()
  })
})

describe('the Google client', () => {
  function recordingFetch(responses: Record<string, () => Response>) {
    const calls: Array<{ url: string; init?: RequestInit }> = []
    const impl = (async (input: string | URL | globalThis.Request, init?: RequestInit) => {
      const url = String(input)
      calls.push({ url, init })
      const key = Object.keys(responses).find((k) => url.startsWith(k))
      if (!key) throw new Error(`unexpected ${url}`)
      return responses[key]()
    }) as typeof fetch
    return { impl, calls }
  }
  const ok = (body: unknown) => () => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } })

  it('asks for send-only Gmail access, separately from sign-in', () => {
    const url = new URL(createGmailClient('id', 'secret').authorizationUrl({ redirectUri: 'http://localhost/cb', state: 's' }))
    expect(url.searchParams.get('scope')!.split(' ').sort()).toEqual(['email', 'openid', GMAIL_SEND_SCOPE].sort())
    expect(url.searchParams.get('scope')).not.toMatch(/readonly|modify|compose|mail\.google\.com|metadata/)
    expect(url.searchParams.get('access_type')).toBe('offline')
    expect(url.searchParams.get('prompt')).toContain('consent')
    expect(url.searchParams.has('include_granted_scopes')).toBe(false)
  })

  it('refuses (and revokes) a grant where the send permission was unticked', async () => {
    const { impl, calls } = recordingFetch({
      'https://oauth2.googleapis.com/token': ok({ access_token: 'a', refresh_token: 'r', scope: 'openid email' }),
      'https://oauth2.googleapis.com/revoke': () => new Response('', { status: 200 }),
    })
    await expect(createGmailClient('id', 'secret', impl).exchangeCode({ code: 'c', redirectUri: 'x' })).rejects.toThrow(/send permission/)
    expect(calls.map((c) => c.url)).toContain('https://oauth2.googleapis.com/revoke')
  })

  it('sends with users.messages.send and tells a refusal apart from an unknown outcome', async () => {
    const statusOf = (status: number, body: unknown = {}) => recordingFetch({ 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send': () => new Response(JSON.stringify(body), { status }) })
    const good = statusOf(200, { id: 'm1', threadId: 't1' })
    expect(await createGmailClient('id', 's', good.impl).send('tok', 'raw')).toEqual({ id: 'm1', threadId: 't1' })
    expect(good.calls[0].init?.method).toBe('POST')
    expect(JSON.parse(String(good.calls[0].init?.body))).toEqual({ raw: 'raw' })
    await expect(createGmailClient('id', 's', statusOf(401).impl).send('t', 'r')).rejects.toBeInstanceOf(GmailReconnectError)
    await expect(createGmailClient('id', 's', statusOf(400).impl).send('t', 'r')).rejects.toMatchObject({ kind: 'rejected' })
    await expect(createGmailClient('id', 's', statusOf(500).impl).send('t', 'r')).rejects.toMatchObject({ kind: 'uncertain' })
    await expect(createGmailClient('id', 's', statusOf(200, {}).impl).send('t', 'r')).rejects.toMatchObject({ kind: 'uncertain' })
    const offline = (async () => { throw new TypeError('fetch failed') }) as unknown as typeof fetch
    await expect(createGmailClient('id', 's', offline).send('t', 'r')).rejects.toMatchObject({ kind: 'uncertain' })
  })
})

describe('connecting Gmail', () => {
  it('needs a signed-in account and a configured server', async () => {
    const guest = new Client()
    expect((await guest.get('/api/integrations/gmail')).status).toBe(401)
    const start = await guest.get('/api/integrations/gmail/connect')
    expect(start.headers.get('location')).toMatch(/^\/login\?next=/)
    expect(() => loadConfig({ GOOGLE_CLIENT_ID: 'a', GOOGLE_CLIENT_SECRET: 'b', GMAIL_TOKEN_KEY: 'short' })).toThrow(/32 random bytes/)
    expect(loadConfig({ GMAIL_TOKEN_KEY: tokenKey.toString('base64') }).gmailSend).toBeNull()
  })

  it('round trip: Google consent, refresh token sealed, status shows only the address', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    expect((await alice.get('/api/integrations/gmail')).body).toEqual({ available: true, connected: false, email: null, connectedAt: null })
    const start = await alice.get('/api/integrations/gmail/connect')
    expect(new URL(start.headers.get('location')!).searchParams.get('redirect_uri')).toBe('http://localhost:0/api/integrations/gmail/callback')
    expect(start.headers.getSetCookie().join(';')).toMatch(/reclaim_gmail_state=.*Path=\/api\/integrations\/gmail.*HttpOnly/)
    const state = new URL(start.headers.get('location')!).searchParams.get('state')
    const done = await alice.get(`/api/integrations/gmail/callback?code=good-code&state=${state}`)
    expect(outcome(done)).toBe('connected')
    expect(done.headers.get('location')).toMatch(/^\/audit\?mode=settings/)

    const row = app.db.prepare("SELECT * FROM integration_connections WHERE provider = 'gmail'").get() as Record<string, unknown>
    expect(row).toMatchObject({ realm_id: 'google-sub-1', company_name: 'owner@gmail.com' })
    expect(JSON.stringify(row)).not.toMatch(/SECRET/)
    const status = await alice.get('/api/integrations/gmail')
    expect(status.body).toMatchObject({ connected: true, email: 'owner@gmail.com' })
    expect(status.text).not.toMatch(/SECRET|refresh|access/i)
  })

  it('returns to the case it started from, but never off-site', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    expect((await connect(alice, 'good-code', '/audit?project=p1&case=f1')).headers.get('location')).toBe('/audit?project=p1&case=f1&gmail=connected')
    expect((await connect(alice, 'good-code', 'https://evil.test/x')).headers.get('location')).toBe('/audit?mode=settings&gmail=connected')
    expect((await connect(alice, 'good-code', '//evil.test')).headers.get('location')).toBe('/audit?mode=settings&gmail=connected')
  })

  it('refuses a wrong state, another account’s state, and an unticked send permission', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const bob = await signedIn('Bob', 'bob@example.com')
    expect(outcome(await alice.get('/api/integrations/gmail/callback?code=good-code&state=nope'))).toBe('state')
    const start = await alice.get('/api/integrations/gmail/connect')
    const state = new URL(start.headers.get('location')!).searchParams.get('state')!
    bob.cookies.set('reclaim_gmail_state', alice.cookies.get('reclaim_gmail_state')!)
    expect(outcome(await bob.get(`/api/integrations/gmail/callback?code=good-code&state=${state}`))).toBe('state')
    expect(gmail.state.calls).not.toContain('exchange')
    expect(outcome(await connect(alice, 'no-scope'))).toBe('scope')
    expect(outcome(await alice.get('/api/integrations/gmail/callback?error=access_denied'))).toBe('cancelled')
    expect(app.db.prepare('SELECT COUNT(*) AS n FROM integration_connections').get()).toEqual({ n: 0 })
  })

  it('disconnect revokes the token with Google and deletes it', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    expect((await alice.post('/api/integrations/gmail/disconnect')).status).toBe(200)
    expect(gmail.state.revoked).toEqual(['refresh-1-SECRET'])
    expect(app.db.prepare('SELECT COUNT(*) AS n FROM integration_connections').get()).toEqual({ n: 0 })
    expect((await alice.get('/api/integrations/gmail')).body.connected).toBe(false)
  })

  it('a sealed token moved to another account cannot be used', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const bob = await signedIn('Bob', 'bob@example.com')
    await connect(alice)
    const bobId = (await bob.get('/api/auth/me')).body.user.id
    app.db.prepare("UPDATE integration_connections SET user_id = ? WHERE provider = 'gmail'").run(bobId)
    const { payload } = await saveApprovedCase(bob)
    const res = await bob.post('/api/integrations/gmail/send', payload)
    expect(res.body.code).toBe('gmail_reconnect')
    expect(gmail.state.sent).toHaveLength(0)
  })
})

describe('sending a recovery request from Gmail', () => {
  it('works on Free: sends the approved email once and reports Gmail’s message id', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    expect((await alice.get('/api/account/entitlements')).body).toMatchObject({ plan: 'free', limits: { gmailSending: true, fullLetters: true, aiDrafts: false } })
    await connect(alice)
    const { payload } = await saveApprovedCase(alice)
    const res = await alice.post('/api/integrations/gmail/send', payload)
    expect(res.status).toBe(200)
    expect(res.body.send).toMatchObject({ messageId: 'msg-1', from: 'owner@gmail.com', to: 'ap@sierra.test', cc: [] })
    expect(res.body.send.sentAt).toBeGreaterThan(0)
    expect(res.text).not.toMatch(/SECRET/)
    expect(gmail.state.calls).toContain('send:fresh-access-SECRET')
    const mime = Buffer.from(gmail.state.sent[0], 'base64url').toString('utf8')
    expect(mime).toContain('From: "Alice Test" <owner@gmail.com>')
    expect(mime).toContain('To: ap@sierra.test')
    expect(mime).not.toContain('Cc:')

    // A second click (or a client that never recorded the first) gets the first send back, not a second email.
    const again = await alice.post('/api/integrations/gmail/send', payload)
    expect(again.status).toBe(409)
    expect(again.body).toMatchObject({ code: 'gmail_already_sent', send: { messageId: 'msg-1', to: 'ap@sierra.test' } })
    expect(gmail.state.sent).toHaveLength(1)
  })

  it('two sends at once still email the vendor once', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const { payload } = await saveApprovedCase(alice)
    const results = await Promise.all([alice.post('/api/integrations/gmail/send', payload), alice.post('/api/integrations/gmail/send', payload)])
    expect(results.map((r) => r.status).sort()).toEqual([200, 409])
    expect(gmail.state.sent).toHaveLength(1)
  })

  it('uses a separate receipt for a newly approved request generation', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const { payload, project, findingId } = await saveApprovedCase(alice)
    const first = await alice.post('/api/integrations/gmail/send', payload)
    expect(first.body.send.messageId).toBe('msg-1')
    Object.assign(project.environment.caseStates[findingId], { activeRequestGeneration: 2, recoveryRecipientEmail: 'billing@sierra.test' })
    await seedCase(alice, project)
    expect((await alice.post('/api/integrations/gmail/send', payload)).body.code).toBe('request_generation_changed')
    const second = await alice.post('/api/integrations/gmail/send', { ...payload, generation: 2, to: 'billing@sierra.test' })
    expect(second.body.send).toMatchObject({ messageId: 'msg-2', to: 'billing@sierra.test' })
    expect(gmail.state.sent).toHaveLength(2)
  })

  it('preserves pre-generation Gmail receipts in generation one', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const { payload } = await saveApprovedCase(alice)
    expect((await alice.post('/api/integrations/gmail/send', payload)).status).toBe(200)
    app.db.exec(`
      ALTER TABLE gmail_sends RENAME TO test_receipts;
      CREATE TABLE gmail_sends AS SELECT user_id, project_id, finding_id, status, message_id, thread_id,
        from_email, to_email, cc, amount_minor, created_at, sent_at FROM test_receipts;
      DROP TABLE test_receipts;
    `)
    createGmailRoutes({ db: app.db, appOrigin: 'http://localhost', production: false, gmail: null, userFor: () => null, getProject: () => null, allowSend: () => false })
    expect(app.db.prepare('SELECT generation, message_id FROM gmail_sends').get()).toEqual({ generation: 1, message_id: 'msg-1' })
    expect((await alice.post('/api/integrations/gmail/send', payload)).body.code).toBe('gmail_already_sent')
  })

  it('sends only what the customer approved, for a case that passed the checks', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const { payload } = await saveApprovedCase(alice)
    expect((await alice.post('/api/integrations/gmail/send', { ...payload, body: `${LETTER.body}\nP.S. edited after approval` })).body.code).toBe('not_approved_version')
    expect((await alice.post('/api/integrations/gmail/send', { ...payload, subject: 'Different' })).body.code).toBe('not_approved_version')
    expect((await alice.post('/api/integrations/gmail/send', { ...payload, to: 'someone@else.test' })).body.code).toBe('not_approved_version')
    expect((await alice.post('/api/integrations/gmail/send', { ...payload, cc: ['someone@else.test'] })).body.code).toBe('not_approved_version')
    expect((await alice.post('/api/integrations/gmail/send', { ...payload, evidenceAttachment: 'Unapproved addition' })).body.code).toBe('not_approved_version')
    expect((await alice.post('/api/integrations/gmail/send', { ...payload, amountRequested: 5000 })).body.code).toBe('recovery_not_authorized')
    expect((await alice.post('/api/integrations/gmail/send', { ...payload, projectId: 'missing' })).body.code).toBe('recovery_not_authorized')

    await saveApprovedCase(alice, 's2', { approvedAt: null })
    expect((await alice.post('/api/integrations/gmail/send', { ...payload, projectId: 's2' })).body.code).toBe('recovery_not_authorized')
    await saveApprovedCase(alice, 's3', { contactHold: 'Strategic supplier' })
    expect((await alice.post('/api/integrations/gmail/send', { ...payload, projectId: 's3' })).body.code).toBe('recovery_not_authorized')
    await saveApprovedCase(alice, 's4', { recoveryStage: 'requested' })
    expect((await alice.post('/api/integrations/gmail/send', { ...payload, projectId: 's4' })).body.code).toBe('recovery_not_authorized')

    const bad = await alice.post('/api/integrations/gmail/send', { ...payload, to: 'not an address', cc: ['x'], subject: 'a\nBcc: evil@x.test' })
    expect(bad.status).toBe(400)
    expect(Object.keys(bad.body.fields).sort()).toEqual(['cc', 'subject', 'to'])
    expect(gmail.state.sent).toHaveLength(0)
  })

  it('blocks external mail on sample projects even with an approved package', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const { project, payload } = await saveApprovedCase(alice)
    const user = app.auth.findUserByEmail('alice@example.com')!
    new ProjectStore(app.db, null).upsert(user.id, { ...project, mode: 'sample' })
    expect((await alice.post('/api/integrations/gmail/send', payload)).body.code).toBe('sample_outreach_disabled')
    expect(gmail.state.sent).toHaveLength(0)
  })

  it('another account cannot send from a case it does not own', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const bob = await signedIn('Bob', 'bob@example.com')
    const { payload } = await saveApprovedCase(alice)
    await connect(bob)
    expect((await bob.post('/api/integrations/gmail/send', payload)).body.code).toBe('recovery_not_authorized')
    expect((await bob.get(`/api/integrations/gmail/attempts?projectId=${payload.projectId}&findingId=${payload.findingId}`)).status).toBe(404)
    expect(gmail.state.sent).toHaveLength(0)
  })

  it('needs a connection, and asks to reconnect when Google refuses the stored grant', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const { payload } = await saveApprovedCase(alice)
    expect((await alice.post('/api/integrations/gmail/send', payload)).body.code).toBe('gmail_not_connected')
    await connect(alice)
    gmail.state.refreshRefused = true
    expect((await alice.post('/api/integrations/gmail/send', payload)).body.code).toBe('gmail_reconnect')
    expect((await alice.get('/api/integrations/gmail')).body.connected).toBe(false)
    // Nothing was sent, so nothing is held back: reconnecting lets the same case go out.
    gmail.state.refreshRefused = false
    await connect(alice)
    expect((await alice.post('/api/integrations/gmail/send', payload)).status).toBe(200)
  })

  it('a refused send can be retried; an unknown outcome needs the customer to check first', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const { payload } = await saveApprovedCase(alice)
    gmail.state.sendFailure = 'rejected'
    expect((await alice.post('/api/integrations/gmail/send', payload)).body.code).toBe('gmail_rejected')
    expect(app.db.prepare('SELECT COUNT(*) AS n FROM gmail_sends').get()).toEqual({ n: 0 })

    gmail.state.sendFailure = 'uncertain'
    const unsure = await alice.post('/api/integrations/gmail/send', payload)
    expect(unsure.status).toBe(502)
    expect(unsure.body.code).toBe('gmail_send_uncertain')
    expect(unsure.body.message).toMatch(/Sent folder/)
    gmail.state.sendFailure = null
    expect((await alice.post('/api/integrations/gmail/send', payload)).body.code).toBe('gmail_send_uncertain')
    expect(gmail.state.sent).toHaveLength(0)
    const retried = await alice.post('/api/integrations/gmail/send', { ...payload, retryUncertain: true })
    expect(retried.status).toBe(200)
    expect(gmail.state.sent).toHaveLength(1)
    const activity = await alice.get(`/api/integrations/gmail/attempts?projectId=${payload.projectId}&findingId=${payload.findingId}`)
    expect(activity.body.attempts).toMatchObject([{ status: 'sent', actor: 'Alice Test' }, { status: 'uncertain' }, { status: 'failed' }])
  })
})

describe('following up from Gmail', () => {
  /** A request sent from Gmail and recorded on the saved case, the way the browser records it. */
  async function sentCase(c: Client) {
    await connect(c)
    const saved = await saveApprovedCase(c)
    const res = await c.post('/api/integrations/gmail/send', saved.payload)
    expect(res.status).toBe(200)
    Object.assign(saved.project.environment.caseStates[saved.findingId], { recoveryStage: 'requested', recoveryRequestedAt: res.body.send.sentAt })
    await seedCase(c, saved.project)
    const followUp = (sequence: number, extra: Record<string, unknown> = {}) => c.post('/api/integrations/gmail/follow-up', {
      projectId: 's1', findingId: saved.findingId, sequence, to: 'ap@sierra.test', cc: [], subject: `Re: ${LETTER.subject}`, body: 'Hello again, following up on my email. Thanks, Alice', ...extra,
    })
    return { ...saved, followUp }
  }

  it('sends a confirmed follow-up in the same Gmail conversation, once per number', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const { followUp } = await sentCase(alice)
    expect((await followUp(1)).body.code).toBe('gmail_follow_up_too_soon')

    clock += 7 * DAY
    expect((await followUp(1, { to: 'other@vendor.test' })).body.code).toBe('not_approved_version')
    const first = await followUp(1)
    expect(first.status).toBe(200)
    expect(first.body.send).toMatchObject({ messageId: 'msg-2', to: 'ap@sierra.test', sequence: 1 })
    expect(gmail.state.threads).toEqual([null, 'thread-1'])
    expect(Buffer.from(gmail.state.sent[1], 'base64url').toString('utf8')).toContain(`Subject: Re: ${LETTER.subject}`)

    // A double click, or a browser that never recorded it, gets the same follow-up back.
    expect((await followUp(1)).body).toMatchObject({ code: 'gmail_already_sent', send: { messageId: 'msg-2', sequence: 1 } })
    expect((await followUp(3)).body.code).toBe('gmail_follow_up_stale')
    expect((await followUp(2)).body.code).toBe('gmail_follow_up_too_soon')
    clock += 2 * DAY
    expect((await followUp(2)).status).toBe(200)
    expect(gmail.state.sent).toHaveLength(3)
  })

  it('stops at the limit, and never follows up a case that isn’t open', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const { project, findingId, followUp } = await sentCase(alice)
    for (let n = 1; n <= 5; n++) {
      clock += 2 * DAY
      expect((await followUp(n)).status).toBe(200)
    }
    clock += 2 * DAY
    expect((await followUp(6)).body.code).toBe('gmail_follow_up_limit')

    const state = project.environment.caseStates[findingId] as Record<string, unknown>
    for (const change of [{ contactHold: 'Paused by the CFO' }, { recoveryStage: 'recovered' }, { recoveryStage: 'confirmed' }]) {
      Object.assign(state, { recoveryStage: 'requested', contactHold: null }, change)
      await seedCase(alice, project)
      expect((await followUp(6)).body.code).toBe('recovery_not_authorized')
    }
    expect(gmail.state.sent).toHaveLength(6)
  })

  it('does not send a follow-up for an open legacy case that still needs revalidation', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const { project, findingId, followUp } = await sentCase(alice)
    Object.assign(project.environment.caseStates[findingId], { requiresRevalidation: true })
    await seedCase(alice, project)
    clock += 7 * DAY
    expect((await followUp(1)).body.code).toBe('recovery_not_authorized')
    expect(gmail.state.sent).toHaveLength(1)
  })

  it('a request sent by hand can be followed up from Gmail, timed from when it was recorded as sent', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const { findingId } = await saveApprovedCase(alice, 's1', { recoveryStage: 'requested', recoveryRequestedAt: clock - DAY / 2 })
    const payload = { projectId: 's1', findingId, sequence: 1, to: 'ap@sierra.test', cc: [], subject: 'Following up', body: 'Hello again.' }
    expect((await alice.post('/api/integrations/gmail/follow-up', payload)).body.code).toBe('gmail_follow_up_too_soon')
    clock += DAY
    expect((await alice.post('/api/integrations/gmail/follow-up', payload)).status).toBe(200)
    expect(gmail.state.threads).toEqual([null])
  })

  it('a refused follow-up can be retried; an unconfirmed one needs the Sent folder checked', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const { followUp } = await sentCase(alice)
    clock += 7 * DAY
    gmail.state.sendFailure = 'rejected'
    expect((await followUp(1)).body.code).toBe('gmail_rejected')
    gmail.state.sendFailure = 'uncertain'
    expect((await followUp(1)).body.code).toBe('gmail_send_uncertain')
    gmail.state.sendFailure = null
    expect((await followUp(1)).body.code).toBe('gmail_send_uncertain')
    expect((await followUp(1, { retryUncertain: true })).status).toBe(200)
    expect(gmail.state.sent).toHaveLength(2)
  })
})

describe('a send cut off by a crash', () => {
  /** The same database, opened again by a new server process. */
  async function restart() {
    const db = app.db
    await app.close()
    app = createApp({ config, db, mailer: new DevMailer(db), google: null, drafts: null, quickbooks: null, gmail: gmail.client, now: () => clock })
    base = `http://127.0.0.1:${await app.listen(0)}`
  }
  /** Leaves the case exactly as a process killed while Gmail was answering would. */
  function interrupt(payload: { projectId: string; findingId: string }, userId: string) {
    app.db.prepare("INSERT INTO gmail_sends (user_id, project_id, finding_id, generation, status, from_email, to_email, cc, amount_minor, created_at) VALUES (?, ?, ?, 1, 'sending', 'owner@gmail.com', 'ap@sierra.test', '', 680000, ?)").run(userId, payload.projectId, payload.findingId, clock)
    app.db.prepare("INSERT INTO gmail_attempts (user_id, project_id, finding_id, kind, actor, status, at) VALUES (?, ?, ?, 'request', 'Alice Test', 'sending', ?)").run(userId, payload.projectId, payload.findingId, clock)
  }

  it('becomes "uncertain" at the next start, and the customer can finish it after checking Sent', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const { payload } = await saveApprovedCase(alice)
    const userId = (await alice.get('/api/auth/me')).body.user.id as string
    interrupt(payload, userId)
    expect((await alice.post('/api/integrations/gmail/send', payload)).body.code).toBe('gmail_send_in_progress')
    await restart()
    // Seeded rather than approved through commands, so the restart treats the case as legacy; approve it again.
    await saveApprovedCase(alice)
    expect((await alice.get(`/api/integrations/gmail/attempts?projectId=${payload.projectId}&findingId=${payload.findingId}`)).body.attempts).toMatchObject([{ status: 'uncertain' }])
    expect((await alice.post('/api/integrations/gmail/send', payload)).body.code).toBe('gmail_send_uncertain')
    expect(gmail.state.sent).toHaveLength(0)
    expect((await alice.post('/api/integrations/gmail/send', { ...payload, retryUncertain: true })).status).toBe(200)
    expect(gmail.state.sent).toHaveLength(1)
  })

  it('a follow-up cut off the same way recovers too', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    const { payload } = await saveApprovedCase(alice)
    const userId = (await alice.get('/api/auth/me')).body.user.id as string
    app.db.prepare("INSERT INTO gmail_follow_ups (user_id, project_id, finding_id, generation, seq, status, from_email, to_email, cc, created_at) VALUES (?, ?, ?, 1, 1, 'sending', 'owner@gmail.com', 'ap@sierra.test', '', ?)").run(userId, payload.projectId, payload.findingId, clock)
    await restart()
    expect(app.db.prepare('SELECT status FROM gmail_follow_ups').get()).toEqual({ status: 'uncertain' })
  })

  it('without a restart, a send that never settled stops blocking the case after ten minutes', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const { payload } = await saveApprovedCase(alice)
    interrupt(payload, (await alice.get('/api/auth/me')).body.user.id as string)
    clock += 9 * 60 * 1000
    expect((await alice.post('/api/integrations/gmail/send', payload)).body.code).toBe('gmail_send_in_progress')
    clock += 2 * 60 * 1000
    expect((await alice.post('/api/integrations/gmail/send', payload)).body.code).toBe('gmail_send_uncertain')
  })
})

describe('the same payments in two audits', () => {
  /** The same ledger uploaded again: a different audit id, the same payments. */
  async function copyOf(c: Client, id: string, options: { vendor?: string; to?: string; days?: [string, string] } = {}) {
    const { project, findingId } = authorizedProject(id, { vendor: options.vendor ?? 'Sierra Coffee Supply', invoice: 'INV-77', amount: 6800, requested: 6800 })
    if (options.days) options.days.forEach((day, i) => (project.environment.records[i].paymentDate = day))
    Object.assign(project.environment.caseStates[findingId], { recoverySubject: LETTER.subject, recoveryDraft: LETTER.body, recoveryRecipientEmail: options.to ?? 'ap@sierra.test' })
    await seedCase(c, project)
    return { project, findingId, payload: { projectId: id, findingId, to: options.to ?? 'ap@sierra.test', cc: [], subject: LETTER.subject, body: LETTER.body, amountRequested: 6800 } }
  }
  const send = (c: Client, payload: Record<string, unknown>) => c.post('/api/integrations/gmail/send', payload)

  it('are asked for once: the second audit is refused until the customer confirms', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    expect((await send(alice, (await copyOf(alice, 'a1')).payload)).status).toBe(200)
    const second = await copyOf(alice, 'a2')
    const refused = await send(alice, second.payload)
    expect(refused.status).toBe(409)
    expect(refused.body).toMatchObject({ code: 'gmail_payments_already_requested', earlier: { projectId: 'a1', to: 'ap@sierra.test' } })
    expect(gmail.state.sent).toHaveLength(1)
    expect((await send(alice, { ...second.payload, confirmRepeat: true })).status).toBe(200)
    expect(gmail.state.sent).toHaveLength(2)
  })

  it('are recognised after the first audit is deleted, and under another spelling of the vendor', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    await send(alice, (await copyOf(alice, 'a1')).payload)
    await alice.call('/api/projects/a1', { method: 'DELETE' })
    expect((await send(alice, (await copyOf(alice, 'a2', { vendor: 'SIERRA COFFEE SUPPLY, ' })).payload)).body.code).toBe('gmail_payments_already_requested')
    // Named differently, but the same payments and the same address.
    expect((await send(alice, (await copyOf(alice, 'a3', { vendor: 'Sierra Coffee Holdings' })).payload)).body.code).toBe('gmail_payments_already_requested')
  })

  it('are recognised when the first request was recorded by hand, or its send is unconfirmed', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const byHand = await copyOf(alice, 'a1')
    const states = byHand.project.environment.caseStates as Record<string, Record<string, unknown>>
    states[byHand.findingId] = { ...states[byHand.findingId], recoveryStage: 'requested', recoveryRequestedAt: clock }
    await seedCase(alice, byHand.project)
    const second = await copyOf(alice, 'a2')
    expect((await send(alice, second.payload)).body.code).toBe('gmail_payments_already_requested')
    gmail.state.sendFailure = 'uncertain'
    expect((await send(alice, { ...second.payload, confirmRepeat: true })).body.code).toBe('gmail_send_uncertain')
    gmail.state.sendFailure = null
    states[byHand.findingId] = { ...states[byHand.findingId], recoveryStage: 'confirmed', recoveryRequestedAt: null }
    await seedCase(alice, byHand.project)
    expect((await send(alice, (await copyOf(alice, 'a3')).payload)).body).toMatchObject({ code: 'gmail_payments_already_requested', earlier: { projectId: 'a2' } })
  })

  it('does not stop another account, another vendor, or a new duplicate that shares only the original payment', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    expect((await send(alice, (await copyOf(alice, 'a1')).payload)).status).toBe(200)
    expect((await send(alice, (await copyOf(alice, 'a2', { vendor: 'Other Vendor', to: 'ap@other.test' })).payload)).status).toBe(200)
    expect((await send(alice, (await copyOf(alice, 'a3', { days: ['2025-01-05', '2025-03-20'] })).payload)).status).toBe(200)
    const bob = await signedIn('Bob', 'bob@example.com')
    await connect(bob)
    expect((await send(bob, (await copyOf(bob, 'b1')).payload)).status).toBe(200)
  })

  it('two audits sent at the same moment still email the vendor once', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const [a, b] = [await copyOf(alice, 'a1'), await copyOf(alice, 'a2')]
    const statuses = (await Promise.all([send(alice, a.payload), send(alice, b.payload)])).map((r) => r.status).sort()
    expect(statuses).toEqual([200, 409])
    expect(gmail.state.sent).toHaveLength(1)
  })
})

describe('Gmail and the account', () => {
  it('sends from an audit encrypted at rest', async () => {
    const keyed = loadConfig({
      NODE_ENV: 'test', DATABASE_PATH: ':memory:', APP_ORIGIN: 'http://localhost:0', DATA_KEY: randomBytes(32).toString('base64'),
      GOOGLE_CLIENT_ID: 'test-client', GOOGLE_CLIENT_SECRET: 'test-secret', GMAIL_TOKEN_KEY: tokenKey.toString('base64'),
    })
    await app.close()
    app.db.close()
    const db = openDatabase(':memory:')
    activeDataKeys = keyed.dataKeys
    app = createApp({ config: keyed, db, mailer: new DevMailer(db), google: null, drafts: null, quickbooks: null, gmail: gmail.client })
    base = `http://127.0.0.1:${await app.listen(0)}`
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const { payload } = await saveApprovedCase(alice)
    expect((db.prepare('SELECT payload FROM projects').get() as { payload: string }).payload).toMatch(/^v1\./)
    expect((await alice.post('/api/integrations/gmail/send', payload)).status).toBe(200)
  })

  it('deleting the account revokes Gmail with Google; the export lists what was sent, never tokens', async () => {
    const alice = await signedIn('Alice', 'alice@example.com')
    await connect(alice)
    const { payload } = await saveApprovedCase(alice)
    await alice.post('/api/integrations/gmail/send', payload)
    const exported = await alice.get('/api/account/export')
    expect(exported.body.gmail).toMatchObject({ connectedAddress: 'owner@gmail.com', sent: [{ kind: 'request', gmailMessageId: 'msg-1', to: 'ap@sierra.test' }] })
    expect(exported.text).not.toMatch(/SECRET/)
    expect((await alice.post('/api/account/delete', { confirmEmail: 'alice@example.com', password: 'correct-horse-battery' })).status).toBe(200)
    expect(gmail.state.revoked).toEqual(['refresh-1-SECRET'])
    expect(app.db.prepare('SELECT COUNT(*) AS n FROM gmail_sends').get()).toEqual({ n: 0 })
  })
})
