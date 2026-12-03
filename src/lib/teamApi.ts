/**
 * The browser side of teams (server/team.ts): who is in the workspace, who is
 * invited, and the rule for who approves. Every answer is the server's; none
 * of these calls throws.
 */
import { call } from '@/lib/auth/apiAuthService'
import type { TeamRole, WorkspaceChoice, WorkspaceInfo } from '@/lib/workspace'

export interface TeamMember {
  userId: string
  name: string
  email: string
  role: TeamRole
  joinedAt: number
  you: boolean
}

export interface TeamInvite {
  id: string
  email: string
  role: Exclude<TeamRole, 'owner'>
  createdAt: number
  expiresAt: number
}

export interface TeamView {
  workspace: WorkspaceInfo
  workspaces: WorkspaceChoice[]
  members: TeamMember[]
  invites: TeamInvite[]
}

export interface InvitePreview {
  workspaceName: string
  invitedBy: string | null
  role: Exclude<TeamRole, 'owner'>
  email: string
}

export type TeamResult<T> = { ok: true; value: T } | { ok: false; message: string; code?: string; fields?: Record<string, string> }

const UNREACHABLE = 'Couldn’t reach Reclaim. Check your connection and try again.'
const TROUBLE = 'Reclaim is having trouble right now. Try again in a minute.'

async function ask<T>(path: string, init: RequestInit & { json?: unknown } = {}, okStatus: number[] = [200]): Promise<TeamResult<T>> {
  let answer: { status: number; body: (T & { message?: string; code?: string; fields?: Record<string, string> }) | null }
  try {
    answer = await call(path, init)
  } catch {
    return { ok: false, message: UNREACHABLE, code: 'network' }
  }
  const { status, body } = answer
  if (body === null || typeof body !== 'object') return { ok: false, message: TROUBLE, code: 'server_error' }
  if (okStatus.includes(status)) return { ok: true, value: body }
  return { ok: false, message: typeof body.message === 'string' && body.message ? body.message : TROUBLE, code: body.code, fields: body.fields }
}

export const fetchTeam = () => ask<TeamView>('/api/team')
export const inviteTeammate = (email: string, role: TeamInvite['role']) => ask<TeamView>('/api/team/invites', { method: 'POST', json: { email, role } }, [201])
export const cancelInvite = (id: string) => ask<TeamView>(`/api/team/invites/${encodeURIComponent(id)}`, { method: 'DELETE' })
export const changeRole = (userId: string, role: TeamInvite['role']) => ask<TeamView>(`/api/team/members/${encodeURIComponent(userId)}`, { method: 'PUT', json: { role } })
export const removeTeammate = (userId: string) => ask<TeamView & { left?: boolean }>(`/api/team/members/${encodeURIComponent(userId)}`, { method: 'DELETE' })
export const setSecondApprover = (secondApprover: boolean) => ask<TeamView>('/api/team/policy', { method: 'PUT', json: { secondApprover } })
export const previewInvite = (token: string) => ask<InvitePreview>(`/api/team/invites/preview?token=${encodeURIComponent(token)}`)
export const acceptInvite = (token: string) => ask<TeamView>('/api/team/invites/accept', { method: 'POST', json: { token } })

export async function switchWorkspace(workspaceId: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const result = await ask<{ workspace: WorkspaceInfo }>('/api/team/switch', { method: 'POST', json: { workspaceId } })
  return result.ok ? { ok: true } : { ok: false, message: result.message }
}
