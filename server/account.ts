import type { DatabaseSync } from 'node:sqlite'
import { TERMS_VERSION } from '../src/legal/terms.ts'
import { normalizeEmail, type PublicUser } from './auth.ts'
import type { UserRow } from './db.ts'
import { HttpError, RateLimiter, json, type Request, type Response } from './http.ts'
import { checkpointWal, type ProjectStore } from './projectStore.ts'
import { exportBilling } from './billing.ts'
import { exportGmail } from './gmail.ts'
import { readProfile } from './onboarding.ts'

/** An export decrypts every audit on the account: plenty for a person, not a loop. */
const exportLimiter = new RateLimiter(10, 60 * 60 * 1000)

/** What the account routes need from the app; app.ts builds it once. */
export interface AccountContext {
  db: DatabaseSync
  projects: ProjectStore
  requireUser(req: Request): UserRow
  publicUser(row: UserRow): PublicUser
  clearSessionCookie(): string
  /** Cancels the account's QuickBooks and Gmail grants with Intuit and Google, if any. Never throws. */
  revokeIntegrations(userId: string): Promise<void>
  /** Ends a paid subscription (billing.ts closeAccount). Throws when it can't, which stops the deletion. */
  endSubscription(userId: string): Promise<void>
  /** Throws unless the request proves it's the account holder (password, or a fresh Google sign-in). */
  confirmIdentity(req: Request, user: UserRow, password: unknown): Promise<void>
}

/**
 * The account holder's own data rights: export everything, delete everything,
 * and accept changed terms. Returns null for any other path.
 */
export async function accountRoutes(req: Request, ctx: AccountContext): Promise<Response | null> {
  const path = req.url.pathname
  const method = req.method

  if (path === '/api/account/export' && method === 'GET') {
    const user = ctx.requireUser(req)
    if (!exportLimiter.check(user.id)) throw new HttpError(429, 'Too many exports. Try again in an hour.', 'rate_limited')
    const day = new Date().toISOString().slice(0, 10)
    return json(200, exportAccount(ctx.db, ctx.projects, user), { 'Content-Disposition': `attachment; filename="reclaim-export-${day}.json"` })
  }

  if (path === '/api/account/delete' && method === 'POST') {
    const user = ctx.requireUser(req)
    if (!(req.headers['content-type'] ?? '').includes('application/json')) throw new HttpError(415, 'Send JSON.')
    const { confirmEmail, password } = await req.json<{ confirmEmail?: unknown; password?: unknown }>()
    if (typeof confirmEmail !== 'string' || normalizeEmail(confirmEmail) !== normalizeEmail(user.email)) {
      throw new HttpError(400, 'Type the email address on this account to confirm.', 'validation', { confirmEmail: 'This doesn’t match the email on this account.' })
    }
    // Deleting can't be undone, so a session cookie on its own isn't enough.
    await ctx.confirmIdentity(req, user, password)
    // Stripe first: an account that can't stop its subscription isn't deleted.
    await ctx.endSubscription(user.id)
    // Intuit and Google next, while the sealed tokens still exist to name the grants.
    await ctx.revokeIntegrations(user.id)
    deleteAccount(ctx.db, user)
    return json(200, { ok: true }, { 'Set-Cookie': ctx.clearSessionCookie() })
  }

  if (path === '/api/account/accept-terms' && method === 'POST') {
    const user = ctx.requireUser(req)
    if (!(req.headers['content-type'] ?? '').includes('application/json')) throw new HttpError(415, 'Send JSON.')
    const { termsVersion } = await req.json<{ termsVersion?: unknown }>()
    // Only the current text can be accepted: a stale tab must reload and show it first.
    if (termsVersion !== TERMS_VERSION) throw new HttpError(409, 'The Terms have changed again. Reload to see the current version.', 'terms_outdated')
    ctx.db.prepare('UPDATE users SET terms_accepted_at = ?, terms_version = ? WHERE id = ?').run(Date.now(), TERMS_VERSION, user.id)
    return json(200, { user: ctx.publicUser({ ...user, terms_accepted_at: Date.now(), terms_version: TERMS_VERSION }) })
  }

  return null
}

/** Everything Reclaim holds about the account, readable. Never tokens, hashes or fingerprints. */
export function exportAccount(db: DatabaseSync, projects: ProjectStore, user: UserRow) {
  const qbo = db
    .prepare("SELECT company_name, connected_at, last_sync_at FROM integration_connections WHERE user_id = ? AND provider = 'quickbooks'")
    .get(user.id) as { company_name: string; connected_at: number; last_sync_at: number | null } | undefined
  const methods = (db.prepare('SELECT provider FROM identities WHERE user_id = ?').all(user.id) as Array<{ provider: string }>).map((r) => r.provider)
  return {
    format: 'reclaim-export-v1',
    exportedAt: new Date().toISOString(),
    account: {
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      company: user.company,
      createdAt: new Date(user.created_at).toISOString(),
      emailVerified: user.email_verified === 1,
      plan: user.plan,
      signInMethods: [...(user.password_hash ? ['password'] : []), ...methods],
      termsVersion: user.terms_version,
      termsAcceptedAt: user.terms_accepted_at ? new Date(user.terms_accepted_at).toISOString() : null,
    },
    onboarding: { answers: readProfile(user.onboarding_profile), seenAt: iso(user.onboarding_seen_at) },
    billing: exportBilling(db, user),
    quickbooks: qbo
      ? { companyName: qbo.company_name, connectedAt: new Date(qbo.connected_at).toISOString(), lastSyncAt: qbo.last_sync_at ? new Date(qbo.last_sync_at).toISOString() : null }
      : null,
    gmail: exportGmail(db, user.id),
    caseEvents: caseEvents(db, user.id),
    siteVisits: siteVisits(db, user.id),
    ...stored(projects, user.id),
  }
}

const iso = (at: number | null | undefined) => (at ? new Date(at).toISOString() : null)

/** Every decision recorded on the account's cases: what was done, by whom, when, and from which rows. */
function caseEvents(db: DatabaseSync, userId: string) {
  const rows = db.prepare('SELECT project_id, finding_id, action, actor, at, prior_revision, revision, source_refs FROM case_events WHERE user_id = ? ORDER BY at, revision').all(userId) as Array<{ project_id: string; finding_id: string; action: string; actor: string | null; at: number; prior_revision: number; revision: number; source_refs: string }>
  return rows.map((r) => ({ auditId: r.project_id, findingId: r.finding_id, action: r.action, by: r.actor, at: iso(r.at), priorRevision: r.prior_revision, revision: r.revision, sourceRows: parsed(r.source_refs) }))
}

/** The pages this account opened while signed in (visits.ts). */
function siteVisits(db: DatabaseSync, userId: string) {
  const rows = db.prepare('SELECT at, kind, path, source, device, browser, zone FROM site_visits WHERE user_id = ? ORDER BY at').all(userId) as Array<{ at: number; kind: string; path: string; source: string; device: string; browser: string; zone: string }>
  return rows.map((r) => ({ at: iso(r.at), what: r.kind === 'sample' ? 'opened the sample audit' : 'opened a page', page: r.path, cameFrom: r.source || null, device: r.device, browser: r.browser, timeZone: r.zone || null }))
}

function parsed(json: string): unknown {
  try {
    return JSON.parse(json)
  } catch {
    return []
  }
}

/** The audits, and the ids of any the server holds but can't open (they are kept, not dropped silently). */
function stored(projects: ProjectStore, userId: string) {
  const { projects: audits, unreadable } = projects.listAll(userId)
  return { audits, ...(unreadable.length ? { unreadableAudits: unreadable.map((u) => ({ id: u.id, createdAt: new Date(u.createdAt).toISOString(), updatedAt: new Date(u.updatedAt).toISOString() })) } : {}) }
}

/**
 * Removes the account and every row tied to it, in one transaction: any table
 * with a `user_id` column (sessions, tokens, identities, projects, upload
 * rows, audit starts, integration connections, site visits, and tables added later), the
 * dev mailbox's copies of its email, then the user. The freed space is
 * zeroed (secure_delete) and the WAL's older copies of those pages truncated
 * away, so the deleted data doesn't linger in the database files.
 */
export function deleteAccount(db: DatabaseSync, user: Pick<UserRow, 'id' | 'email'>): void {
  const tables = (db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name != 'users'").all() as Array<{ name: string }>)
    .map((t) => t.name)
    .filter((name) => (db.prepare(`PRAGMA table_info("${name.replace(/"/g, '""')}")`).all() as Array<{ name: string }>).some((c) => c.name === 'user_id'))
  db.exec('BEGIN IMMEDIATE')
  try {
    for (const name of tables) db.prepare(`DELETE FROM "${name.replace(/"/g, '""')}" WHERE user_id = ?`).run(user.id)
    db.prepare('DELETE FROM mailbox WHERE to_email = ?').run(normalizeEmail(user.email))
    // Their contact-form message and our note about them, on the owner's dashboard.
    db.prepare('DELETE FROM admin_leads WHERE email = ?').run(normalizeEmail(user.email))
    db.prepare('DELETE FROM users WHERE id = ?').run(user.id)
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
  checkpointWal(db)
}
