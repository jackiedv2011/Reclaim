// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { randomUUID } from 'node:crypto'
import { createApp, type App } from './app.ts'
import { loadConfig } from './config.ts'
import { openDatabase } from './db.ts'
import { DevMailer } from './mailer.ts'
import { authorizedProject } from './testProject.ts'
import { ProjectStore } from './projectStore.ts'

const config = loadConfig({ NODE_ENV: 'test', DATABASE_PATH: ':memory:', APP_ORIGIN: 'http://localhost:0', SESSION_DAYS: '1', REMEMBER_ME_DAYS: '30' })

let app: App
let base: string

/** One browser: its cookies, and the workspace it has open (sent as X-Reclaim-Workspace). */
class Browser {
  cookies = new Map<string, string>()
  workspace: string | null = null
  async call(path: string, init: RequestInit & { json?: unknown } = {}) {
    const headers = new Headers(init.headers)
    if (init.json !== undefined) headers.set('Content-Type', 'application/json')
    if (this.cookies.size) headers.set('Cookie', [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; '))
    if (this.workspace) headers.set('X-Reclaim-Workspace', this.workspace)
    const res = await fetch(base + path, { ...init, headers, body: init.json !== undefined ? JSON.stringify(init.json) : init.body, redirect: 'manual' })
    for (const line of res.headers.getSetCookie()) {
      const [pair, ...attrs] = line.split(';')
      const [name, value] = pair.split('=')
      if (attrs.some((a) => a.trim() === 'Max-Age=0')) this.cookies.delete(name)
      else this.cookies.set(name, value)
    }
    const text = await res.text()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let body: any = null
    try {
      body = text ? JSON.parse(text) : null
    } catch {
      body = text
    }
    return { status: res.status, body }
  }
  get = (p: string) => this.call(p)
  post = (p: string, json: unknown = {}) => this.call(p, { method: 'POST', json })
  put = (p: string, json: unknown) => this.call(p, { method: 'PUT', json })
  del = (p: string) => this.call(p, { method: 'DELETE' })
}

const person = (firstName: string, email: string, company: string) => ({ firstName, lastName: 'Test', email, company, password: 'correct-horse-battery', confirmPassword: 'correct-horse-battery', acceptedTerms: true, termsVersion: '2026-01' })
const ALICE = person('Alice', 'alice@example.com', 'Ng Hardware')
const BOB = person('Bob', 'bob@example.com', 'Bob Books')
const CARA = person('Cara', 'cara@example.com', 'Cara Co')

async function inbox(email: string) {
  const res = await new Browser().get(`/api/dev/mailbox?to=${encodeURIComponent(email)}`)
  return res.body.messages as Array<{ subject: string; link: string | null; body: string }>
}
const tokenFrom = (link: string | null) => new URL(link!).searchParams.get('token')!

async function signedIn(input: ReturnType<typeof person>) {
  const browser = new Browser()
  expect((await browser.post('/api/auth/signup', input)).status).toBe(201)
  const [mail] = await inbox(input.email)
  const verified = await browser.post('/api/auth/verify-email', { token: tokenFrom(mail.link), password: 'correct-horse-battery' })
  expect(verified.status).toBe(200)
  return { browser, id: verified.body.user.id as string }
}

/** Alice invites someone; they accept from their own signed-in browser. */
async function join(owner: Browser, input: ReturnType<typeof person>, role: 'admin' | 'member' | 'viewer') {
  const invited = await owner.post('/api/team/invites', { email: input.email, role })
  expect(invited.status).toBe(201)
  const mail = (await inbox(input.email)).find((m) => m.subject.includes('invited you'))!
  const teammate = await signedIn(input)
  const accepted = await teammate.browser.post('/api/team/invites/accept', { token: tokenFrom(mail.link) })
  expect(accepted.status).toBe(200)
  teammate.browser.workspace = accepted.body.workspace.id
  return teammate
}

function seedAudit(ownerId: string) {
  const { project, findingId } = authorizedProject('shared-audit', { vendor: 'Acme Supply', invoice: 'INV-7', amount: 120, requested: 120 })
  // Reviewed and confirmed, but not yet approved: the step a team splits between two people.
  project.environment.caseStates[findingId] = { decision: 'confirmed', approvedAt: null, requestedAmount: 120, requestedResolution: 'refund', recoveryStage: 'confirmed' } as never
  new ProjectStore(app.db, config.dataKeys).upsert(ownerId, project)
  return { projectId: project.id, findingId }
}

const pkg = { subject: 'Duplicate payment of INV-7', body: 'We paid invoice INV-7 twice. Please refund the second payment.', recipientEmail: 'ar@acme.test', recipientConfirmed: true, requestedAmount: 120, method: 'refund' }
const approvalInput = { package: pkg, knownBeforeReclaim: false, knownBeforeNote: null }

async function command(browser: Browser, projectId: string, findingId: string, type: string, input: unknown) {
  const current = await browser.get(`/api/projects/${projectId}`)
  return browser.post(`/api/projects/${projectId}/case-commands`, { commandId: randomUUID(), expectedRevision: current.body.revision, findingId, type, input })
}
const stateOf = (res: { body: { project: { environment: { caseStates: Record<string, Record<string, unknown>> } } } }, findingId: string) => res.body.project.environment.caseStates[findingId]

beforeEach(async () => {
  const db = openDatabase(':memory:')
  app = createApp({ config, db, mailer: new DevMailer(db) })
  base = `http://127.0.0.1:${await app.listen(0)}`
})
afterEach(async () => {
  await app.close()
  app.db.close()
})

describe('teams', () => {
  it('an invited bookkeeper works in the owner’s audits under the owner’s plan', async () => {
    const alice = await signedIn(ALICE)
    const { projectId } = seedAudit(alice.id)

    const me = await alice.browser.get('/api/auth/me')
    expect(me.body.workspace).toMatchObject({ name: 'Ng Hardware', role: 'owner', personal: true, memberCount: 1, can: { approve: true, manageTeam: true } })

    const bob = await join(alice.browser, BOB, 'member')
    const preview = await new Browser().get('/api/team/invites/preview?token=nope-nope-nope-nope-nope')
    expect(preview.status).toBe(404)

    const bobMe = await bob.browser.get('/api/auth/me')
    expect(bobMe.body.workspace).toMatchObject({ name: 'Ng Hardware', role: 'member', personal: false, ownerName: 'Alice Test', can: { write: true, approve: false, manageTeam: false, deleteAudits: false } })
    expect(bobMe.body.workspaces.map((w: { name: string }) => w.name)).toEqual(['Bob Books', 'Ng Hardware'])

    // Bob sees Alice's audit, not his own empty account.
    const list = await bob.browser.get('/api/projects')
    expect(list.body.projects.map((p: { id: string }) => p.id)).toEqual([projectId])
    // The same browser without the header opens the workspace he last chose (accepting chose it).
    bob.browser.workspace = null
    expect((await bob.browser.get('/api/projects')).body.projects).toHaveLength(1)
    // His own workspace is still his, and empty.
    const own = bobMe.body.workspaces.find((w: { personal: boolean }) => w.personal).id
    bob.browser.workspace = own
    expect((await bob.browser.get('/api/projects')).body.projects).toHaveLength(0)
    bob.browser.workspace = me.body.workspace.id

    // A bookkeeper cannot delete an audit; the owner can see the team.
    expect((await bob.browser.del(`/api/projects/${projectId}`)).status).toBe(403)
    const team = await alice.browser.get('/api/team')
    expect(team.body.members.map((m: { email: string; role: string }) => [m.email, m.role])).toEqual([['alice@example.com', 'owner'], ['bob@example.com', 'member']])

    // Entitlements are the workspace owner's.
    app.auth.setPlan(alice.id, 'growth')
    expect((await bob.browser.get('/api/account/entitlements')).body.plan).toBe('growth')
  })

  it('a viewer reads but cannot change anything', async () => {
    const alice = await signedIn(ALICE)
    const { projectId, findingId } = seedAudit(alice.id)
    const cara = await join(alice.browser, CARA, 'viewer')
    const audit = await cara.browser.get(`/api/projects/${projectId}`)
    expect(audit.status).toBe(200)
    expect((await cara.browser.put(`/api/projects/${projectId}`, audit.body.project)).status).toBe(403)
    expect((await command(cara.browser, projectId, findingId, 'decision', { decision: 'expected', reason: 'Looks fine' })).status).toBe(403)
    expect((await cara.browser.post('/api/team/invites', { email: 'dan@example.com', role: 'viewer' })).status).toBe(403)
  })

  it('a bookkeeper sends a request for approval; an owner approves exactly that, and who did what is recorded', async () => {
    const alice = await signedIn(ALICE)
    const { projectId, findingId } = seedAudit(alice.id)
    const bob = await join(alice.browser, BOB, 'member')

    const refused = await command(bob.browser, projectId, findingId, 'approve', approvalInput)
    expect(refused.status).toBe(403)
    expect(refused.body.code).toBe('approval_not_allowed')

    const sent = await command(bob.browser, projectId, findingId, 'submit_for_approval', approvalInput)
    expect(sent.status).toBe(200)
    expect(stateOf(sent, findingId).approvalRequest).toMatchObject({ preparedBy: 'bob@example.com', preparedById: bob.id, requestedAmount: 120, subject: pkg.subject })
    expect(stateOf(sent, findingId).approvedAt ?? null).toBeNull()

    // A second approver is now required: Alice may not approve a version Bob didn't send.
    expect((await alice.browser.put('/api/team/policy', { secondApprover: true })).status).toBe(200)
    const changed = await command(alice.browser, projectId, findingId, 'approve', { ...approvalInput, package: { ...pkg, requestedAmount: 100 } })
    expect(changed.status).toBe(409)
    expect(changed.body.code).toBe('approval_request_changed')

    const approved = await command(alice.browser, projectId, findingId, 'approve', approvalInput)
    expect(approved.status).toBe(200)
    const state = stateOf(approved, findingId)
    expect(state).toMatchObject({ approvedBy: 'alice@example.com', approvalRequest: null })
    expect(state.approvedAt).toEqual(expect.any(Number))
    const history = (state.history as Array<{ action: string; actor: string }>).map((e) => [e.action, e.actor])
    expect(history).toEqual(expect.arrayContaining([['approval:requested', 'bob@example.com'], ['recovery:approved', 'alice@example.com']]))
    // The bookkeeper may send what was approved.
    expect((await command(bob.browser, projectId, findingId, 'request', pkg)).status).toBe(200)
  })

  it('with a second approver required, nobody approves their own request, and it can be sent back', async () => {
    const alice = await signedIn(ALICE)
    const { projectId, findingId } = seedAudit(alice.id)
    const bob = await join(alice.browser, BOB, 'admin')
    expect((await alice.browser.put('/api/team/policy', { secondApprover: true })).status).toBe(200)

    // Straight to approve, with nothing prepared: refused.
    expect((await command(alice.browser, projectId, findingId, 'approve', approvalInput)).body.code).toBe('approval_request_required')
    expect((await command(alice.browser, projectId, findingId, 'submit_for_approval', approvalInput)).status).toBe(200)
    const own = await command(alice.browser, projectId, findingId, 'approve', approvalInput)
    expect(own.status).toBe(403)
    expect(own.body.code).toBe('separation_of_duties')

    // Bob, an admin, sends it back with a note.
    const back = await command(bob.browser, projectId, findingId, 'cancel_approval_request', { note: 'Attach the second remittance first.' })
    expect(back.status).toBe(200)
    expect(stateOf(back, findingId)).toMatchObject({ approvalRequest: null, approvalReturned: { by: 'bob@example.com', note: 'Attach the second remittance first.' } })

    // Sent again, Bob can approve it.
    expect((await command(alice.browser, projectId, findingId, 'submit_for_approval', approvalInput)).status).toBe(200)
    expect((await command(bob.browser, projectId, findingId, 'approve', approvalInput)).status).toBe(200)
  })

  it('without a teammate a second approver cannot be required, and one person alone works as before', async () => {
    const alice = await signedIn(ALICE)
    const { projectId, findingId } = seedAudit(alice.id)
    const policy = await alice.browser.put('/api/team/policy', { secondApprover: true })
    expect(policy.status).toBe(409)
    expect(policy.body.code).toBe('needs_teammate')
    expect((await command(alice.browser, projectId, findingId, 'approve_and_request', approvalInput)).status).toBe(200)
  })

  it('invitations go only to the address they were sent to, once, and a removed teammate loses access', async () => {
    const alice = await signedIn(ALICE)
    const { projectId } = seedAudit(alice.id)
    expect((await alice.browser.post('/api/team/invites', { email: BOB.email, role: 'member' })).status).toBe(201)
    const mail = (await inbox(BOB.email)).find((m) => m.subject.includes('invited you'))!
    const preview = await new Browser().get(`/api/team/invites/preview?token=${tokenFrom(mail.link)}`)
    expect(preview.body).toMatchObject({ workspaceName: 'Ng Hardware', invitedBy: 'Alice Test', role: 'member', email: BOB.email })

    const cara = await signedIn(CARA)
    const wrong = await cara.browser.post('/api/team/invites/accept', { token: tokenFrom(mail.link) })
    expect(wrong.status).toBe(403)
    expect(wrong.body.code).toBe('invite_wrong_account')
    // Cara can't reach Alice's workspace by naming it either.
    const aliceWorkspace = (await alice.browser.get('/api/auth/me')).body.workspace.id
    cara.browser.workspace = aliceWorkspace
    expect((await cara.browser.get('/api/projects')).status).toBe(409)

    const bob = await signedIn(BOB)
    expect((await bob.browser.post('/api/team/invites/accept', { token: tokenFrom(mail.link) })).status).toBe(200)
    expect((await bob.browser.post('/api/team/invites/accept', { token: tokenFrom(mail.link) })).body.code).toBe('invite_used')
    bob.browser.workspace = aliceWorkspace
    expect((await bob.browser.get(`/api/projects/${projectId}`)).status).toBe(200)

    expect((await alice.browser.del(`/api/team/members/${bob.id}`)).status).toBe(200)
    expect((await bob.browser.get(`/api/projects/${projectId}`)).status).toBe(409)
    const me = await bob.browser.get('/api/auth/me')
    expect(me.body).toMatchObject({ workspaceReset: true, workspace: { personal: true } })
    // The owner can't be removed from their own workspace.
    expect((await alice.browser.del(`/api/team/members/${alice.id}`)).status).toBe(403)
  })

  // QA Q24: the sign-up page shows these answers, so each must say plainly what happened, before and after sign-up.
  it('an expired or cancelled invitation is refused when previewed and when accepted, each with its own reason', async () => {
    const alice = await signedIn(ALICE)
    expect((await alice.browser.post('/api/team/invites', { email: BOB.email, role: 'member' })).status).toBe(201)
    expect((await alice.browser.post('/api/team/invites', { email: CARA.email, role: 'viewer' })).status).toBe(201)
    const bobToken = tokenFrom((await inbox(BOB.email)).find((m) => m.subject.includes('invited you'))!.link)
    const caraToken = tokenFrom((await inbox(CARA.email)).find((m) => m.subject.includes('invited you'))!.link)

    // Bob's invitation runs out (seven days); Alice cancels Cara's.
    app.db.prepare('UPDATE team_invites SET expires_at = ? WHERE email = ?').run(Date.now() - 1, BOB.email)
    const caraInvite = (await alice.browser.get('/api/team')).body.invites.find((i: { email: string }) => i.email === CARA.email)
    expect((await alice.browser.del(`/api/team/invites/${caraInvite.id}`)).status).toBe(200)

    const expired = await new Browser().get(`/api/team/invites/preview?token=${bobToken}`)
    expect([expired.status, expired.body.code, expired.body.message]).toEqual([410, 'invite_expired', 'This invitation has expired. Ask for a new one.'])
    const cancelled = await new Browser().get(`/api/team/invites/preview?token=${caraToken}`)
    expect([cancelled.status, cancelled.body.code, cancelled.body.message]).toEqual([404, 'invite_invalid', 'This invitation is no longer valid. Ask for a new one.'])
    // Neither preview says whose workspace it was.
    expect(JSON.stringify([expired.body, cancelled.body])).not.toContain('Ng Hardware')

    // Signing up anyway works, and gives no way in: accepting is refused for the same reasons.
    const bob = await signedIn(BOB)
    expect((await bob.browser.post('/api/team/invites/accept', { token: bobToken })).body.code).toBe('invite_expired')
    const cara = await signedIn(CARA)
    expect((await cara.browser.post('/api/team/invites/accept', { token: caraToken })).body.code).toBe('invite_invalid')
    expect((await bob.browser.get('/api/auth/me')).body.workspace).toMatchObject({ personal: true })
    expect((await cara.browser.get('/api/auth/me')).body.workspace).toMatchObject({ personal: true })
  })

  describe('what a teammate cannot do, however they shape the request', () => {
    it('a member cannot record money as received: that bills the success fee', async () => {
      const alice = await signedIn(ALICE)
      const { projectId, findingId } = seedAudit(alice.id)
      const bob = await join(alice.browser, BOB, 'member')
      const settled = { amount: 120, method: 'refund', source: 'manual', reference: 'ACH-1', settledAt: Date.now() }
      const res = await command(bob.browser, projectId, findingId, 'settlement', settled)
      expect(res.status).toBe(403)
      expect(res.body.code).toBe('approval_not_allowed')
      expect((await command(bob.browser, projectId, findingId, 'historical_settlement', { ...settled, generation: 1 })).status).toBe(403)
    })

    it('an admin cannot switch the second approver off; only the owner can', async () => {
      const alice = await signedIn(ALICE)
      const bob = await join(alice.browser, BOB, 'admin')
      expect((await alice.browser.put('/api/team/policy', { secondApprover: true })).status).toBe(200)
      expect((await bob.browser.put('/api/team/policy', { secondApprover: false })).status).toBe(403)
      expect((await alice.browser.put('/api/team/policy', { secondApprover: false })).status).toBe(200)
    })

    it('a member cannot send a follow-up straight from the owner’s Gmail', async () => {
      const alice = await signedIn(ALICE)
      const bob = await join(alice.browser, BOB, 'member')
      const res = await bob.browser.post('/api/integrations/gmail/follow-up', { projectId: 'p', findingId: 'f', to: 'ar@acme.test', subject: 's', body: 'b' })
      expect(res.status).toBe(403)
    })

    it('nobody reaches another organisation’s ledger by naming it in ?tenant=', async () => {
      // With the server ledger and the intelligence API switched on, as a pilot would run them.
      await app.close()
      app.db.close()
      const db = openDatabase(':memory:')
      app = createApp({ config: { ...config, serverLedger: true, intelligenceApi: true }, db, mailer: new DevMailer(db) })
      base = `http://127.0.0.1:${await app.listen(0)}`
      const alice = await signedIn(ALICE)
      const cara = await signedIn(CARA)
      const bob = await join(alice.browser, BOB, 'member')
      const caraOrg = (await cara.browser.get('/api/team')).body.workspace.id as string
      // Alice also helps out in Cara's workspace. Bob works in Alice's, so his requests act for Alice's data:
      // that must not stretch to every other workspace Alice belongs to.
      expect((await cara.browser.post('/api/team/invites', { email: ALICE.email, role: 'member' })).status).toBe(201)
      const invite = (await inbox(ALICE.email)).find((m) => m.subject.includes('invited you'))!
      expect((await alice.browser.post('/api/team/invites/accept', { token: tokenFrom(invite.link) })).status).toBe(200)
      // Bob's own workspace answers; Cara's, named outright, does not exist as far as he can tell.
      expect((await bob.browser.get('/api/ledger/imports')).status).toBe(200)
      for (const path of [`/api/ledger/imports?tenant=${caraOrg}`, `/api/intelligence/insights?tenant=${caraOrg}`]) {
        expect((await bob.browser.get(path)).status).toBe(404)
      }
    })
  })
})
