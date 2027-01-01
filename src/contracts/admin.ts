/** What /api/admin sends the owner's dashboard (server/admin.ts builds it, src/admin draws it). Counts and account details only: never anything from inside an audit. */

/** How far an account has got, furthest first. */
export type PersonStage = 'paying' | 'real_data' | 'tried_sample' | 'signed_up' | 'unconfirmed'
export type BillingMode = 'live' | 'test' | 'off'
export const LEAD_STATUSES = ['considering', 'contacted', 'testing', 'passed'] as const
export type LeadStatus = (typeof LEAD_STATUSES)[number]

export interface Period {
  visitors: number
  visits: number
  views: number
  signups: number
}
export interface NamedCount {
  name: string
  visitors: number
  views: number
}
export interface VisitSummary {
  id: string
  /** The account, when the visitor was signed in during this visit. */
  userId: string | null
  /** The account's name, or a short label for a visitor who never signed in. */
  who: string
  startedAt: number
  lastAt: number
  pages: string[]
  triedSample: boolean
  source: string
  device: string
  browser: string
  zone: string
}
export interface Person {
  id: string
  name: string
  email: string
  company: string
  stage: PersonStage
  plan: 'free' | 'growth' | 'flat'
  joinedAt: number
  /** Last page opened, sign-in or sign-up, whichever is latest. */
  lastSeenAt: number
  visits: number
  /** Audits saved now, and payment rows ever uploaded that are not Reclaim's own sample or demo rows. */
  audits: number
  realRows: number
  demoRows: number
  lastUploadAt: number | null
  integrations: string[]
  /** Other people's workspaces this person works in. */
  memberOf: string[]
  role: string | null
  /** One of ours: an admin, a .test address, or marked as team on the dashboard. */
  internal: boolean
  markedTeam: boolean
  /** Paid monthly in US dollars; 0 when nothing is charged. */
  monthlyUsd: number
  subscription: { status: string; renewsAt: number | null; cancelling: boolean } | null
}
export interface Lead {
  id: string
  name: string
  email: string
  company: string
  role: string
  source: 'contact_form' | 'added' | 'import'
  status: LeadStatus
  note: string
  message: string
  createdAt: number
  updatedAt: number
  /** The account with the same email, if they have signed up. */
  accountStage: PersonStage | null
}
export interface AdminDashboard {
  generatedAt: number
  days: number
  zone: string
  /** Null until the first visit is recorded: earlier visits were never counted. */
  trackingSince: number | null
  hereNow: number
  current: Period
  previous: Period
  daily: Array<{ day: string; visitors: number; views: number; signups: number }>
  /** [weekday, Sunday first][hour]: people active in that hour, added over the range. */
  hours: number[][]
  pages: NamedCount[]
  sources: NamedCount[]
  devices: NamedCount[]
  zones: NamedCount[]
  /** Newest first, at most 200. */
  visits: VisitSummary[]
  people: Person[]
  leads: Lead[]
  billing: { mode: BillingMode; quickbooks: 'sandbox' | 'production' | 'off' }
}
