/**
 * Which workspace this tab works in (server/team.ts).
 *
 * The server checks every request's choice against the person's memberships;
 * this module only remembers the choice for the tab and puts it on each
 * request, so two tabs open in different workspaces never write into each
 * other's. With no choice yet (the first request after a page load) the
 * server uses the workspace the person last opened.
 */
export type TeamRole = 'owner' | 'admin' | 'member' | 'viewer'

export interface WorkspaceInfo {
  id: string
  name: string
  role: TeamRole
  /** The person's own workspace (their account owns it). */
  personal: boolean
  ownerName: string
  /** A recovery request must be approved by someone other than the person who prepared it. */
  secondApprover: boolean
  memberCount: number
  can: { write: boolean; approve: boolean; manageTeam: boolean; manageIntegrations: boolean; deleteAudits: boolean }
}

export interface WorkspaceChoice {
  id: string
  name: string
  role: TeamRole
  personal: boolean
}

export const ROLE_LABEL: Record<TeamRole, string> = { owner: 'Owner', admin: 'Admin', member: 'Bookkeeper', viewer: 'Viewer' }
/** The role an invitation offers, in a sentence: "as a bookkeeper". */
export const ROLE_PHRASE: Record<Exclude<TeamRole, 'owner'>, string> = { admin: 'an admin', member: 'a bookkeeper', viewer: 'a viewer' }
export const ROLE_HINT: Record<Exclude<TeamRole, 'owner'>, string> = {
  admin: 'Everything the owner can do, including approving requests and managing the team.',
  member: 'Uploads files and works the findings. Sends requests for approval but can’t approve them.',
  viewer: 'Can look at everything and change nothing.',
}

export const WORKSPACE_HEADER = 'X-Reclaim-Workspace'
let active: string | null = null

export function setActiveWorkspace(id: string | null): void {
  active = id
}

export function activeWorkspace(): string | null {
  return active
}

/** The same request, naming the workspace this tab has open. */
export function withWorkspace(init: RequestInit = {}): RequestInit {
  if (!active) return init
  const headers = new Headers(init.headers)
  headers.set(WORKSPACE_HEADER, active)
  return { ...init, headers }
}

/**
 * Where this browser caches a workspace's audits. One's own workspace keeps
 * the account's original cache name, so nothing cached before teams is lost.
 */
export function cacheScopeFor(user: { id: string; workspace?: WorkspaceInfo | null }): string {
  return user.workspace && !user.workspace.personal ? `${user.id}~${user.workspace.id}` : user.id
}

/** An invitation opened before signing in, kept until the person has an account to accept it with. */
const PENDING_INVITE_KEY = 'reclaim.pending-invite.v1'
export function rememberInvite(token: string): void {
  try {
    window.localStorage.setItem(PENDING_INVITE_KEY, token)
  } catch {
    /* storage refused: the link still works if opened again */
  }
}
export function pendingInvite(): string | null {
  try {
    return window.localStorage.getItem(PENDING_INVITE_KEY)
  } catch {
    return null
  }
}
export function forgetInvite(): void {
  try {
    window.localStorage.removeItem(PENDING_INVITE_KEY)
  } catch {
    /* nothing to forget */
  }
}
