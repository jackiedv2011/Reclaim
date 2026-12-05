/**
 * Teams: more than one person working in one business's workspace.
 *
 * A workspace is an organisation from server/tenancy.ts (Sid's primitives).
 * Every account already owns a personal one, and that is the workspace a
 * team shares: its audits stay stored under the owner's account id
 * (`organizations.personal_user_id`), so nothing saved before teams existed
 * is moved or sealed again. A teammate acts *in* the owner's workspace; what
 * they do is recorded under their own name.
 *
 * Which workspace a request acts in is chosen by the browser (the
 * `X-Reclaim-Workspace` header) and checked here against an active
 * membership every time; it is never trusted on its own. Requests that
 * cannot carry the header (redirects back from Google or Intuit) use the
 * workspace the person last switched to.
 *
 * Roles (labels as the app shows them):
 * - owner: everything, including the team and the account's plan.
 * - admin: everything except ownership; can approve recovery requests.
 * - member ("Bookkeeper"): imports files and works cases; prepares requests
 *   and sends them for approval, but cannot approve one.
 * - viewer: reads only.
 */
import { randomUUID } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import { z } from 'zod'
import { HttpError, json, type Request, type Response } from './http.ts'
import { hashToken, newToken } from './crypto.ts'
import { normalizeEmail } from './auth.ts'
import { mailErrorCode, type Mailer } from './mailer.ts'
import type { UserRow } from './db.ts'
import { PERMISSIONS, tenantForUser, type Permission, type TenantContext } from './tenant.ts'
import { personalOrganizationId, revokeMember, setMemberRole, TenantAccessError, tenantContextFor } from './tenancy.ts'
import type { TenantRole } from '../src/contracts/financial.ts'

export type TeamRole = TenantRole
export const INVITABLE_ROLES = ['admin', 'member', 'viewer'] as const
export const WORKSPACE_HEADER = 'x-reclaim-workspace'
const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000
const ORG_ID = /^[\w-]{1,100}$/

export interface Workspace {
  orgId: string
  name: string
  /** The person is acting in the workspace their own account owns. */
  personal: boolean
  role: TeamRole
  /** The account the workspace's audits are stored under (its owner). */
  dataUserId: string
  /** The owner's account: its plan is the workspace's plan. */
  owner: UserRow
  /** The signed-in person. */
  actor: UserRow
  /** A request must be approved by someone other than the person who prepared it. */
  secondApprover: boolean
  /** Active members, the actor included. */
  memberCount: number
}

export const canWrite = (role: TeamRole) => role !== 'viewer'
export const canApprove = (role: TeamRole) => role === 'owner' || role === 'admin'
export const canManageTeam = (role: TeamRole) => role === 'owner' || role === 'admin'
export const canManageIntegrations = (role: TeamRole) => role === 'owner' || role === 'admin'
export const canDeleteAudits = (role: TeamRole) => role === 'owner' || role === 'admin'

const forbidden = (message: string) => new HttpError(403, message, 'forbidden')
export function requireWrite(ws: Workspace): void {
  if (!canWrite(ws.role)) throw forbidden('You can look at this workspace but not change it. Ask its owner for edit access.')
}

/** Workstream permissions (server/tenant.ts) for a role. */
const WORKSTREAM_PERMISSIONS: Record<TeamRole, readonly Permission[]> = {
  owner: PERMISSIONS,
  admin: PERMISSIONS,
  member: ['case.read', 'case.propose', 'ai.invoke', 'documents.write', 'inbound.read'],
  viewer: ['case.read', 'inbound.read'],
}

export function ensureTeamSchema(db: DatabaseSync): void {
  db.exec(`CREATE TABLE IF NOT EXISTS team_invites (
    id TEXT PRIMARY KEY,
    token_hash TEXT NOT NULL UNIQUE,
    org_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'member', 'viewer')),
    invited_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    accepted_at INTEGER,
    accepted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    revoked_at INTEGER
  );
  CREATE INDEX IF NOT EXISTS team_invites_org ON team_invites(org_id, accepted_at, revoked_at);`)
  const columns = (table: string) => new Set((db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>).map((c) => c.name))
  if (!columns('organizations').has('second_approver')) db.exec('ALTER TABLE organizations ADD COLUMN second_approver INTEGER NOT NULL DEFAULT 0')
  if (!columns('users').has('workspace_org_id')) db.exec('ALTER TABLE users ADD COLUMN workspace_org_id TEXT')
}

export interface TeamDeps {
  db: DatabaseSync
  mailer: Mailer
  appOrigin: string
  findUser(id: string): UserRow | null
  /** The signed-in person (401 otherwise). */
  requireUser(req: Request): UserRow
  /** Throws 429 when an inviter sends too many invitations. */
  limitInvites(userId: string): void
  now?: () => number
}

type OrgRow = { id: string; name: string; personal_user_id: string | null; second_approver: number; role: TeamRole }

export interface Team {
  ensure(): void
  /** The workspace this request acts in. Throws 409 `workspace_unavailable` when the browser asks for one the person is no longer in. */
  workspaceFor(user: UserRow, requested: string | null): Workspace
  requestedWorkspace(req: Request): string | null
  /** Every workspace the person can switch to, theirs first. */
  workspacesOf(user: UserRow): Array<{ id: string; name: string; role: TeamRole; personal: boolean }>
  /** What /api/auth/me tells the browser. */
  describe(ws: Workspace): WorkspaceView
  /**
   * The account a data-keyed module (Gmail, the workstream, the server ledger)
   * should act as: the owner's id and plan, the signed-in person's name and email.
   */
  dataUser(ws: Workspace): UserRow
  /** The workstream's tenant context for a `dataUser`. */
  tenantFor(user: UserRow): TenantContext
  route(req: Request): Promise<Response | null>
}

export interface WorkspaceView {
  id: string
  name: string
  role: TeamRole
  personal: boolean
  ownerName: string
  secondApprover: boolean
  memberCount: number
  can: { write: boolean; approve: boolean; manageTeam: boolean; manageIntegrations: boolean; deleteAudits: boolean }
}

const fullName = (u: Pick<UserRow, 'first_name' | 'last_name' | 'email'>) => `${u.first_name} ${u.last_name}`.trim() || u.email

export function createTeam(deps: TeamDeps): Team {
  const { db } = deps
  const now = () => (deps.now ?? Date.now)()
  /** A dataUser's workspace, so the workstream can tell who is really acting. */
  const viewed = new WeakMap<UserRow, Workspace>()

  const orgFor = (userId: string, orgId: string) =>
    db.prepare(`SELECT o.id, o.name, o.personal_user_id, o.second_approver, m.role FROM organizations o
      JOIN memberships m ON m.org_id = o.id AND m.user_id = ? AND m.revoked_at IS NULL
      WHERE o.id = ? AND o.personal_user_id IS NOT NULL`).get(userId, orgId) as OrgRow | undefined
  const memberCount = (orgId: string) => (db.prepare('SELECT COUNT(*) AS n FROM memberships WHERE org_id = ? AND revoked_at IS NULL').get(orgId) as { n: number }).n
  const lastChosen = (userId: string) => (db.prepare('SELECT workspace_org_id FROM users WHERE id = ?').get(userId) as { workspace_org_id: string | null } | undefined)?.workspace_org_id ?? null

  function workspaceFor(user: UserRow, requested: string | null): Workspace {
    const personalId = personalOrganizationId(db, user.id)
    let row = requested ? orgFor(user.id, requested) : undefined
    if (requested && !row) throw new HttpError(409, 'You are no longer part of that workspace. Reload to open your own.', 'workspace_unavailable')
    if (!row) {
      const chosen = lastChosen(user.id)
      row = (chosen && orgFor(user.id, chosen)) || orgFor(user.id, personalId)
    }
    if (!row) throw new HttpError(500, 'Your workspace could not be opened.', 'workspace_missing')
    const owner = row.personal_user_id === user.id ? user : deps.findUser(row.personal_user_id!)
    if (!owner) throw new HttpError(409, 'That workspace no longer exists. Reload to open your own.', 'workspace_unavailable')
    return { orgId: row.id, name: row.name, personal: row.personal_user_id === user.id, role: row.role, dataUserId: owner.id, owner, actor: user, secondApprover: row.second_approver === 1, memberCount: memberCount(row.id) }
  }

  function requestedWorkspace(req: Request): string | null {
    const raw = req.headers[WORKSPACE_HEADER]
    return typeof raw === 'string' && ORG_ID.test(raw) ? raw : null
  }

  function workspacesOf(user: UserRow) {
    personalOrganizationId(db, user.id)
    const rows = db.prepare(`SELECT o.id, o.name, o.personal_user_id, m.role FROM organizations o
      JOIN memberships m ON m.org_id = o.id AND m.user_id = ? AND m.revoked_at IS NULL
      WHERE o.personal_user_id IS NOT NULL ORDER BY (o.personal_user_id = ?) DESC, m.created_at`).all(user.id, user.id) as Array<{ id: string; name: string; personal_user_id: string; role: TeamRole }>
    return rows.map((r) => ({ id: r.id, name: r.name, role: r.role, personal: r.personal_user_id === user.id }))
  }

  function describe(ws: Workspace): WorkspaceView {
    return {
      id: ws.orgId, name: ws.name, role: ws.role, personal: ws.personal, ownerName: fullName(ws.owner), secondApprover: ws.secondApprover, memberCount: ws.memberCount,
      can: { write: canWrite(ws.role), approve: canApprove(ws.role), manageTeam: canManageTeam(ws.role), manageIntegrations: canManageIntegrations(ws.role), deleteAudits: canDeleteAudits(ws.role) },
    }
  }

  function dataUser(ws: Workspace): UserRow {
    const view: UserRow = { ...ws.owner, id: ws.dataUserId, email: ws.actor.email, first_name: ws.actor.first_name, last_name: ws.actor.last_name }
    viewed.set(view, ws)
    return view
  }

  function tenantFor(user: UserRow): TenantContext {
    const ws = viewed.get(user)
    // One person alone in their own workspace: the single-user context, unchanged.
    if (!ws || (ws.personal && ws.memberCount <= 1)) return tenantForUser(user)
    return {
      tenantId: ws.dataUserId, actorId: ws.actor.id, actorLabel: ws.actor.email,
      permissions: new Set(WORKSTREAM_PERMISSIONS[ws.role]), source: 'workspace_member', distinctApprover: ws.secondApprover,
    }
  }

  // ---------- routes ----------
  const managerContext = (ws: Workspace) => tenantContextFor(db, ws.actor.id, ws.orgId)
  const tenancyError = (err: unknown): never => {
    if (err instanceof TenantAccessError) throw new HttpError(err.status, err.message, err.code)
    throw err
  }
  const requireJson = (req: Request) => {
    if (!(req.headers['content-type'] ?? '').includes('application/json')) throw new HttpError(415, 'Send JSON.')
  }
  async function body<T>(req: Request, schema: z.ZodType<T>, message: string): Promise<T> {
    requireJson(req)
    const parsed = schema.safeParse(await req.json())
    if (!parsed.success) throw new HttpError(400, message, 'validation')
    return parsed.data
  }
  type InviteRow = { id: string; org_id: string; email: string; role: TeamRole; invited_by: string | null; created_at: number; expires_at: number; accepted_at: number | null; revoked_at: number | null }
  const pendingInvites = (orgId: string) =>
    (db.prepare('SELECT id, email, role, invited_by, created_at, expires_at FROM team_invites WHERE org_id = ? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > ? ORDER BY created_at').all(orgId, now()) as Array<Pick<InviteRow, 'id' | 'email' | 'role' | 'invited_by' | 'created_at' | 'expires_at'>>)
      .map((i) => ({ id: i.id, email: i.email, role: i.role, createdAt: i.created_at, expiresAt: i.expires_at }))
  const inviteByToken = (token: unknown) => {
    if (typeof token !== 'string' || token.length < 20 || token.length > 200) return undefined
    return db.prepare('SELECT id, org_id, email, role, invited_by, created_at, expires_at, accepted_at, revoked_at FROM team_invites WHERE token_hash = ?').get(hashToken(token)) as InviteRow | undefined
  }
  const usableInvite = (invite: InviteRow | undefined): InviteRow => {
    if (!invite || invite.revoked_at !== null) throw new HttpError(404, 'This invitation is no longer valid. Ask for a new one.', 'invite_invalid')
    if (invite.accepted_at !== null) throw new HttpError(409, 'This invitation was already used.', 'invite_used')
    if (invite.expires_at <= now()) throw new HttpError(410, 'This invitation has expired. Ask for a new one.', 'invite_expired')
    return invite
  }

  function teamView(ws: Workspace) {
    const members = (db.prepare(`SELECT u.id, u.first_name, u.last_name, u.email, m.role, m.created_at FROM memberships m JOIN users u ON u.id = m.user_id
      WHERE m.org_id = ? AND m.revoked_at IS NULL ORDER BY (m.role = 'owner') DESC, m.created_at`).all(ws.orgId) as Array<{ id: string; first_name: string; last_name: string; email: string; role: TeamRole; created_at: number }>)
      .map((m) => ({ userId: m.id, name: fullName(m), email: m.email, role: m.role, joinedAt: m.created_at, you: m.id === ws.actor.id }))
    return { workspace: describe(ws), workspaces: workspacesOf(ws.actor), members, invites: canManageTeam(ws.role) ? pendingInvites(ws.orgId) : [] }
  }

  async function route(req: Request): Promise<Response | null> {
    const path = req.url.pathname
    const method = req.method
    if (path !== '/api/team' && !path.startsWith('/api/team/')) return null

    // Anyone holding the link may see who is inviting them, before signing in or up.
    if (path === '/api/team/invites/preview' && method === 'GET') {
      const invite = usableInvite(inviteByToken(req.url.searchParams.get('token')))
      const org = db.prepare('SELECT name FROM organizations WHERE id = ?').get(invite.org_id) as { name: string } | undefined
      const inviter = invite.invited_by ? deps.findUser(invite.invited_by) : null
      return json(200, { workspaceName: org?.name ?? 'A Reclaim workspace', invitedBy: inviter ? fullName(inviter) : null, role: invite.role, email: invite.email })
    }

    const user = deps.requireUser(req)

    if (path === '/api/team/invites/accept' && method === 'POST') {
      const { token } = await body(req, z.object({ token: z.string().min(20).max(200) }), 'Open the link from the invitation email again.')
      const invite = usableInvite(inviteByToken(token))
      if (normalizeEmail(user.email) !== invite.email) {
        throw new HttpError(403, `This invitation was sent to ${invite.email}. Log in with that address to accept it.`, 'invite_wrong_account')
      }
      const at = now()
      db.exec('BEGIN IMMEDIATE')
      try {
        const current = db.prepare('SELECT role, revoked_at FROM memberships WHERE org_id = ? AND user_id = ?').get(invite.org_id, user.id) as { role: TeamRole; revoked_at: number | null } | undefined
        // Someone already in the workspace keeps the role they have; an invitation never lowers or raises it.
        if (!current || current.revoked_at !== null) {
          db.prepare(`INSERT INTO memberships (org_id, user_id, role, created_at) VALUES (?, ?, ?, ?)
            ON CONFLICT (org_id, user_id) DO UPDATE SET role = excluded.role, created_at = excluded.created_at, revoked_at = NULL`).run(invite.org_id, user.id, invite.role, at)
        }
        db.prepare('UPDATE team_invites SET accepted_at = ?, accepted_by = ? WHERE id = ?').run(at, user.id, invite.id)
        db.prepare('UPDATE users SET workspace_org_id = ? WHERE id = ?').run(invite.org_id, user.id)
        db.exec('COMMIT')
      } catch (err) {
        db.exec('ROLLBACK')
        throw err
      }
      return json(200, teamView(workspaceFor(user, invite.org_id)))
    }

    if (path === '/api/team/switch' && method === 'POST') {
      const { workspaceId } = await body(req, z.object({ workspaceId: z.string().regex(ORG_ID) }), 'Choose a workspace.')
      if (!orgFor(user.id, workspaceId)) throw new HttpError(404, 'That workspace was not found.', 'workspace_not_found')
      db.prepare('UPDATE users SET workspace_org_id = ? WHERE id = ?').run(workspaceId, user.id)
      const ws = workspaceFor(user, workspaceId)
      return json(200, { workspace: describe(ws), workspaces: workspacesOf(user) })
    }

    const ws = workspaceFor(user, requestedWorkspace(req))

    if (path === '/api/team' && method === 'GET') return json(200, teamView(ws))

    if (path === '/api/team/invites' && method === 'POST') {
      if (!canManageTeam(ws.role)) throw forbidden('Only the owner or an admin can invite people.')
      const input = await body(req, z.object({ email: z.string().trim().min(3).max(254), role: z.enum(INVITABLE_ROLES) }).strict(), 'Enter an email address and choose a role.')
      const email = normalizeEmail(input.email)
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new HttpError(400, 'Enter a valid email address.', 'validation', { email: 'Enter a valid email address.' })
      const already = db.prepare('SELECT 1 FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.org_id = ? AND m.revoked_at IS NULL AND u.email = ?').get(ws.orgId, email)
      if (already) throw new HttpError(409, `${email} is already in this workspace.`, 'already_member')
      deps.limitInvites(user.id)
      const { token, hash } = newToken()
      const at = now()
      const id = `inv_${randomUUID()}`
      db.exec('BEGIN IMMEDIATE')
      try {
        // A fresh invitation replaces an earlier one to the same address.
        db.prepare('UPDATE team_invites SET revoked_at = ? WHERE org_id = ? AND email = ? AND accepted_at IS NULL AND revoked_at IS NULL').run(at, ws.orgId, email)
        db.prepare('INSERT INTO team_invites (id, token_hash, org_id, email, role, invited_by, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(id, hash, ws.orgId, email, input.role, user.id, at, at + INVITE_TTL_MS)
        db.exec('COMMIT')
      } catch (err) {
        db.exec('ROLLBACK')
        throw err
      }
      const link = `${deps.appOrigin}/invite?token=${token}`
      const roleLabel = input.role === 'member' ? 'a bookkeeper' : input.role === 'admin' ? 'an admin' : 'a viewer'
      try {
        await deps.mailer.send({
          to: email,
          subject: `${fullName(user)} invited you to ${ws.name} on Reclaim`,
          body: `Hi,\n\n${fullName(user)} invited you to join ${ws.name} on Reclaim as ${roleLabel}.\n\nAccept the invitation here:\n\n${link}\n\nThe link works for 7 days. If you weren't expecting this, you can ignore it.`,
          link,
        })
      } catch (err) {
        db.prepare('UPDATE team_invites SET revoked_at = ? WHERE id = ?').run(now(), id)
        console.error('invite email failed:', mailErrorCode(err))
        throw new HttpError(503, 'The invitation email could not be sent just now. Nothing was saved. Try again in a few minutes.', 'mail_unavailable')
      }
      return json(201, teamView(ws))
    }

    const inviteMatch = path.match(/^\/api\/team\/invites\/(inv_[\w-]{1,100})$/)
    if (inviteMatch && method === 'DELETE') {
      if (!canManageTeam(ws.role)) throw forbidden('Only the owner or an admin can cancel invitations.')
      db.prepare('UPDATE team_invites SET revoked_at = ? WHERE id = ? AND org_id = ? AND accepted_at IS NULL AND revoked_at IS NULL').run(now(), inviteMatch[1], ws.orgId)
      return json(200, teamView(ws))
    }

    const memberMatch = path.match(/^\/api\/team\/members\/([\w-]{1,100})$/)
    if (memberMatch && method === 'PUT') {
      const { role } = await body(req, z.object({ role: z.enum(INVITABLE_ROLES) }).strict(), 'Choose a role.')
      if (memberMatch[1] === user.id) throw forbidden('You can’t change your own role.')
      try {
        if (!db.prepare('SELECT 1 FROM memberships WHERE org_id = ? AND user_id = ? AND revoked_at IS NULL').get(ws.orgId, memberMatch[1])) throw new HttpError(404, 'That person is not in this workspace.', 'member_not_found')
        setMemberRole(db, managerContext(ws), memberMatch[1], role, now())
      } catch (err) {
        tenancyError(err)
      }
      return json(200, teamView(workspaceFor(user, ws.orgId)))
    }
    if (memberMatch && method === 'DELETE') {
      const leaving = memberMatch[1] === user.id
      try {
        if (leaving) {
          if (ws.personal) throw forbidden('You can’t leave your own workspace.')
          db.prepare('UPDATE memberships SET revoked_at = ? WHERE org_id = ? AND user_id = ? AND revoked_at IS NULL').run(now(), ws.orgId, user.id)
          db.prepare('UPDATE users SET workspace_org_id = NULL WHERE id = ?').run(user.id)
          const home = workspaceFor(user, null)
          return json(200, { ...teamView(home), left: true })
        }
        revokeMember(db, managerContext(ws), memberMatch[1], now())
      } catch (err) {
        tenancyError(err)
      }
      return json(200, teamView(workspaceFor(user, ws.orgId)))
    }

    if (path === '/api/team/policy' && method === 'PUT') {
      if (!canManageTeam(ws.role)) throw forbidden('Only the owner or an admin can change who approves requests.')
      const { secondApprover } = await body(req, z.object({ secondApprover: z.boolean() }).strict(), 'Choose whether a second person must approve.')
      // The rule exists to check admins, so an admin can't lift it, approve their own request, and put it back.
      if (!secondApprover && ws.secondApprover && ws.role !== 'owner') throw forbidden('Only the owner can turn off the second approver.')
      if (secondApprover) {
        const approvers = (db.prepare("SELECT COUNT(*) AS n FROM memberships WHERE org_id = ? AND revoked_at IS NULL AND role IN ('owner', 'admin')").get(ws.orgId) as { n: number }).n
        if (ws.memberCount < 2) throw new HttpError(409, 'Invite someone first. A second approver needs a second person.', 'needs_teammate')
        if (approvers < 1) throw new HttpError(409, 'Someone in the workspace has to be able to approve.', 'needs_approver')
      }
      db.prepare('UPDATE organizations SET second_approver = ? WHERE id = ?').run(secondApprover ? 1 : 0, ws.orgId)
      return json(200, teamView(workspaceFor(user, ws.orgId)))
    }

    throw new HttpError(404, 'Not found.')
  }

  return { ensure: () => ensureTeamSchema(db), workspaceFor, requestedWorkspace, workspacesOf, describe, dataUser, tenantFor, route }
}
