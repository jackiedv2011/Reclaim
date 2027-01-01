/** The browser side of the owner's dashboard (server/admin.ts). The server decides who may see it; none of these calls throws. */
import type { AdminDashboard, LeadStatus } from '@/contracts/admin'
import { call } from '@/lib/auth/apiAuthService'

export type Result<T> = { ok: true; value: T } | { ok: false; status: number; message: string }

async function ask<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<Result<T>> {
  try {
    const { status, body } = await call(path, init)
    if (status >= 200 && status < 300 && body && typeof body === 'object') return { ok: true, value: body as T }
    const message = (body as { message?: unknown } | null)?.message
    return { ok: false, status, message: typeof message === 'string' ? message : 'Reclaim is having trouble right now. Try again in a minute.' }
  } catch {
    return { ok: false, status: 0, message: 'Couldn’t reach Reclaim. Check your connection and try again.' }
  }
}

export interface LeadInput {
  name: string
  email: string
  company: string
  role?: string
  status?: LeadStatus
  note?: string
}

export const loadDashboard = (days: number, team: boolean) =>
  ask<AdminDashboard>(`/api/admin/dashboard?${new URLSearchParams({ days: String(days), zone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC', ...(team ? { team: '1' } : {}) })}`)
export const addLead = (lead: LeadInput) => ask<{ id: string }>('/api/admin/leads', { method: 'POST', json: lead })
export const importLeads = (rows: LeadInput[]) => ask<{ added: number; skipped: number }>('/api/admin/leads/import', { method: 'POST', json: { rows } })
export const updateLead = (id: string, change: { status?: LeadStatus; note?: string }) => ask(`/api/admin/leads/${id}`, { method: 'PATCH', json: change })
export const deleteLead = (id: string) => ask(`/api/admin/leads/${id}`, { method: 'DELETE' })
export const markTeam = (userId: string, team: boolean) => ask(`/api/admin/people/${userId}/team`, { method: 'POST', json: { team } })
