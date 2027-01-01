import { readFileSync } from 'node:fs'
import type { DatabaseSync } from 'node:sqlite'
import Papa from 'papaparse'
import { LEAD_STATUSES, type AdminDashboard, type BillingMode, type Lead, type LeadStatus, type NamedCount, type Period, type Person, type PersonStage, type VisitSummary } from '../src/contracts/admin.ts'
import { isValidEmail, normalizeEmail } from './auth.ts'
import { newId } from './crypto.ts'
import type { UserRow } from './db.ts'
import { HttpError, json, type Request, type Response } from './http.ts'
import { readProfile } from './onboarding.ts'
import { planOf, PLAN_PRICE_USD } from './plans.ts'
import { REPEAT_UPLOAD_SHARE, rowFingerprint } from './uploads.ts'
import { groupVisits, localClock, shiftDay, type Visit, type VisitRow } from './visits.ts'

/**
 * The owner's private dashboard: who visits, who signed up, who uploaded their
 * own payments, who pays, and who might test Reclaim. Only a confirmed account
 * whose email is in ADMIN_EMAILS gets an answer; everyone else gets the same
 * 404 as an address that doesn't exist. It reads account details and counts,
 * and never opens an audit.
 */
export function ensureAdminSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_leads (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT NOT NULL,
      role TEXT NOT NULL,
      source TEXT NOT NULL,
      status TEXT NOT NULL,
      note TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS admin_leads_email ON admin_leads(email);
    -- Accounts marked as our own team, left out of the dashboard's figures.
    CREATE TABLE IF NOT EXISTS admin_team_accounts (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE);
  `)
}

/** The files Reclaim itself hands out. Uploading one of these is trying the demo, not real data. */
const DEMO_FILES = ['../src/data/sample-ledger-source.csv', '../public/Reclaim_Demo_Ledger_Recovery_Case.csv', '../dist/Reclaim_Demo_Ledger_Recovery_Case.csv']

export function demoFingerprints(): string[] {
  const found = new Set<string>()
  for (const file of DEMO_FILES) {
    let text: string
    try {
      text = readFileSync(new URL(file, import.meta.url), 'utf8')
    } catch {
      continue // public/ in development, dist/ in production: only one of them is there.
    }
    for (const row of Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true }).data) {
      found.add(rowFingerprint({ vendor: row.vendor, invoiceNumber: row.invoice_number || null, paymentDate: row.payment_date, amountPaid: Number(row.amount_paid) }))
    }
  }
  return [...found]
}

export interface AdminDependencies {
  db: DatabaseSync
  /** Lower-case. Empty turns the dashboard off. */
  adminEmails: string[]
  userFor(req: Request): UserRow | null
  billingMode: BillingMode
  quickbooks: AdminDashboard['billing']['quickbooks']
  now?: () => number
}

const HERE_NOW_MS = 5 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000
const RANGES = [7, 30, 90]
const MAX_VISITS_SENT = 200

export function createAdmin({ db, adminEmails, userFor, billingMode, quickbooks, now = Date.now }: AdminDependencies) {
  const demo = JSON.stringify(demoFingerprints())
  const notFound = () => new HttpError(404, 'Not found.')

  const requireAdmin = (req: Request): UserRow => {
    const user = userFor(req)
    // Confirmed only: typing an admin's address into the sign-up form must not open this.
    if (!user || user.email_verified !== 1 || !adminEmails.includes(normalizeEmail(user.email))) throw notFound()
    return user
  }

  // ---------- people ----------

  const grouped = <T extends { user_id: string }>(sql: string, ...params: Array<string | number>) => new Map((db.prepare(sql).all(...params) as unknown as T[]).map((r) => [r.user_id, r]))

  function people(visitsBy: Map<string, number>): Person[] {
    const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all() as unknown as UserRow[]
    const uploads = grouped<{ user_id: string; total: number; demo: number; last: number }>(
      'SELECT user_id, COUNT(*) AS total, SUM(fingerprint IN (SELECT value FROM json_each(?))) AS demo, MAX(first_seen) AS last FROM upload_rows GROUP BY user_id', demo)
    const audits = grouped<{ user_id: string; n: number }>("SELECT user_id, COUNT(*) AS n FROM projects WHERE mode = 'upload' GROUP BY user_id")
    const subs = grouped<{ user_id: string; plan: string | null; status: string | null; ends: number | null; cancelling: number }>(
      'SELECT user_id, subscription_plan AS plan, subscription_status AS status, current_period_end AS ends, cancel_at_period_end AS cancelling FROM billing_accounts WHERE subscription_status IS NOT NULL')
    const seen = grouped<{ user_id: string; at: number }>('SELECT user_id, MAX(at) AS at FROM site_visits WHERE user_id IS NOT NULL GROUP BY user_id')
    const signIns = grouped<{ user_id: string; at: number }>('SELECT user_id, MAX(created_at) AS at FROM sessions GROUP BY user_id')
    // Opened the sample signed in, or as a guest on the same device within a day of being signed in, when only one account it could be.
    const sampled = new Set((db.prepare(`
      SELECT user_id FROM site_visits WHERE kind = 'sample' AND user_id IS NOT NULL
      UNION
      SELECT MIN(u.user_id) FROM site_visits s JOIN site_visits u ON u.visitor = s.visitor AND u.user_id IS NOT NULL AND ABS(u.at - s.at) < ${DAY_MS}
        WHERE s.kind = 'sample' AND s.user_id IS NULL GROUP BY s.id HAVING COUNT(DISTINCT u.user_id) = 1`).all() as Array<{ user_id: string }>).map((r) => r.user_id))
    const team = new Set((db.prepare('SELECT user_id FROM admin_team_accounts').all() as Array<{ user_id: string }>).map((r) => r.user_id))
    const listed = (sql: string) => {
      const out = new Map<string, string[]>()
      for (const r of db.prepare(sql).all() as Array<{ user_id: string; name: string }>) out.set(r.user_id, [...(out.get(r.user_id) ?? []), r.name])
      return out
    }
    const integrations = listed('SELECT user_id, provider AS name FROM integration_connections ORDER BY provider')
    const memberOf = listed('SELECT m.user_id AS user_id, o.name AS name FROM memberships m JOIN organizations o ON o.id = m.org_id WHERE m.revoked_at IS NULL AND (o.personal_user_id IS NULL OR o.personal_user_id != m.user_id)')

    return users.map((u) => {
      const up = uploads.get(u.id)
      const demoRows = up?.demo ?? 0
      const realRows = (up?.total ?? 0) - demoRows
      const sub = subs.get(u.id)
      // Money actually coming in: not a test key, and not a card that failed.
      const charged = billingMode === 'live' && sub?.status === 'active'
      const email = normalizeEmail(u.email)
      // A sample file with a few cells changed is still the sample: their own rows have to be most of what they sent.
      const real = realRows > 0 && demoRows / (realRows + demoRows) < REPEAT_UPLOAD_SHARE
      const stage: PersonStage = charged ? 'paying' : real ? 'real_data' : sampled.has(u.id) || demoRows > 0 ? 'tried_sample' : u.email_verified === 1 ? 'signed_up' : 'unconfirmed'
      return {
        id: u.id, name: `${u.first_name} ${u.last_name}`.trim() || email, email, company: u.company, stage,
        plan: planOf(u.plan), joinedAt: u.created_at,
        lastSeenAt: Math.max(u.created_at, seen.get(u.id)?.at ?? 0, signIns.get(u.id)?.at ?? 0),
        visits: visitsBy.get(u.id) ?? 0, audits: audits.get(u.id)?.n ?? 0, realRows: real ? realRows : 0, demoRows: real ? demoRows : demoRows + realRows, lastUploadAt: up?.last ?? null,
        integrations: integrations.get(u.id) ?? [], memberOf: memberOf.get(u.id) ?? [], role: roleOf(u),
        internal: adminEmails.includes(email) || /\.test$/.test(email) || team.has(u.id), markedTeam: team.has(u.id),
        monthlyUsd: charged ? PLAN_PRICE_USD[planOf(sub?.plan)] : 0,
        subscription: sub?.status ? { status: sub.status, renewsAt: sub.ends, cancelling: sub.cancelling === 1 } : null,
      }
    })
  }

  // ---------- the dashboard ----------

  function dashboard(days: number, zone: string, includeTeam: boolean): AdminDashboard {
    const at = now()
    const clock = localClock(zone)
    const dayList = Array.from({ length: days }, (_, i) => shiftDay(clock(at).day, i - days + 1))
    const inRange = new Set(dayList)
    // Two ranges and a day's slack for the time zone. Read whole: fine for a young site; move to daily roll-ups if this grows past a few hundred thousand rows.
    const rows = db.prepare('SELECT at, kind, visitor, user_id, path, source, device, browser, zone FROM site_visits WHERE at >= ? ORDER BY at').all(at - (2 * days + 1) * DAY_MS) as unknown as VisitRow[]
    const all = people(new Map())
    const internal = new Set(all.filter((p) => p.internal).map((p) => p.id))
    const visits = groupVisits(rows).filter((v) => includeTeam || !v.userId || !internal.has(v.userId))

    const daily = new Map(dayList.map((day) => [day, { day, visitors: new Set<string>(), views: 0, signups: 0 }]))
    const hours = Array.from({ length: 7 }, () => new Array<number>(24).fill(0))
    const activeHours = new Set<string>()
    const tallies = { pages: new Tally(), sources: new Tally(), devices: new Tally(), zones: new Tally() }
    const current = { visitors: new Set<string>(), visits: 0, views: 0, signups: 0 }
    const previous = { visitors: new Set<string>(), visits: 0, views: 0, signups: 0 }
    // The earlier range stops at this time of day, so today's part-day is compared with the same part-day.
    const inPrevious = (t: number) => t <= at - days * DAY_MS && clock(t).day >= shiftDay(dayList[0], -days)
    const visitsBy = new Map<string, number>()
    const sent: Visit[] = []

    for (const v of visits) {
      const inside = v.rows.filter((r) => inRange.has(clock(r.at).day))
      const before = v.rows.filter((r) => inPrevious(r.at))
      if (before.length) {
        previous.visitors.add(v.person)
        previous.visits += 1
        previous.views += before.filter((r) => r.kind === 'view').length
      }
      if (!inside.length) continue
      current.visitors.add(v.person)
      current.visits += 1
      sent.push({ ...v, rows: inside })
      if (v.userId) visitsBy.set(v.userId, (visitsBy.get(v.userId) ?? 0) + 1)
      tallies.sources.add(sourceOf(v), v.person)
      tallies.devices.add(inside[0].device, v.person)
      tallies.zones.add(inside[0].zone || 'Unknown', v.person)
      for (const r of inside) {
        const local = clock(r.at)
        const day = daily.get(local.day)!
        day.visitors.add(v.person)
        const slot = `${v.person}|${local.day}|${local.hour}`
        if (!activeHours.has(slot)) {
          activeHours.add(slot)
          hours[local.weekday][local.hour] += 1
        }
        if (r.kind !== 'view') continue
        day.views += 1
        current.views += 1
        tallies.pages.add(r.path, v.person)
      }
    }

    const persons = all.map((p) => ({ ...p, visits: visitsBy.get(p.id) ?? 0 }))
    for (const p of persons) {
      if (p.internal && !includeTeam) continue
      const day = daily.get(clock(p.joinedAt).day)
      if (day) {
        day.signups += 1
        current.signups += 1
      } else if (inPrevious(p.joinedAt)) previous.signups += 1
    }

    const names = new Map(persons.map((p) => [p.id, p.name]))
    const since = (db.prepare('SELECT MIN(at) AS at FROM site_visits').get() as { at: number | null }).at
    const lastAt = (v: Visit) => v.rows[v.rows.length - 1].at
    const period = (p: typeof current): Period => ({ visitors: p.visitors.size, visits: p.visits, views: p.views, signups: p.signups })
    return {
      generatedAt: at, days, zone, trackingSince: since,
      hereNow: new Set(visits.filter((v) => at - lastAt(v) <= HERE_NOW_MS).map((v) => v.person)).size,
      current: period(current), previous: period(previous),
      daily: [...daily.values()].map((d) => ({ ...d, visitors: d.visitors.size })),
      hours,
      pages: tallies.pages.top(12), sources: tallies.sources.top(10), devices: tallies.devices.top(3), zones: tallies.zones.top(10),
      visits: sent.sort((a, b) => lastAt(b) - lastAt(a)).slice(0, MAX_VISITS_SENT).map((v): VisitSummary => ({
        id: `${v.visitor}-${v.rows[0].at}-${v.userId ?? ''}`, userId: v.userId,
        who: (v.userId && names.get(v.userId)) || `Visitor ${v.visitor.replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase()}`,
        startedAt: v.rows[0].at, lastAt: lastAt(v),
        pages: v.rows.filter((r) => r.kind === 'view').map((r) => r.path).filter((p, i, list) => p !== list[i - 1]).slice(0, 30),
        triedSample: v.rows.some((r) => r.kind === 'sample'),
        source: sourceOf(v), device: v.rows[0].device, browser: v.rows[0].browser, zone: v.rows[0].zone,
      })),
      people: persons, leads: leads(new Map(persons.map((p) => [p.email, p.stage]))),
      billing: { mode: billingMode, quickbooks },
    }
  }

  // ---------- people who may test Reclaim ----------

  type LeadRow = { id: string; name: string; email: string; company: string; role: string; source: Lead['source']; status: LeadStatus; note: string; message: string; created_at: number; updated_at: number }

  function leads(stages: Map<string, PersonStage>): Lead[] {
    return (db.prepare('SELECT * FROM admin_leads ORDER BY updated_at DESC, id').all() as unknown as LeadRow[]).map(({ created_at, updated_at, ...lead }) => ({
      ...lead, createdAt: created_at, updatedAt: updated_at, accountStage: (lead.email && stages.get(lead.email)) || null,
    }))
  }

  /** What a lead's fields may hold, trimmed. `null` when there is nothing to know them by. */
  function leadFields(body: Record<string, unknown>) {
    const text = (key: string, max: number) => (typeof body[key] === 'string' ? (body[key] as string).trim().slice(0, max) : '')
    const email = normalizeEmail(text('email', 254))
    const fields = { name: text('name', 120), email: isValidEmail(email) ? email : '', company: text('company', 200), role: text('role', 80), note: text('note', 2000) }
    return fields.name || fields.email || fields.company ? { ...fields, status: LEAD_STATUSES.find((s) => s === body.status) ?? 'considering' } : null
  }

  function addLead(lead: NonNullable<ReturnType<typeof leadFields>>, source: Lead['source'], message = ''): string {
    const id = newId('lead')
    db.prepare('INSERT INTO admin_leads (id, name, email, company, role, source, status, note, message, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(id, lead.name, lead.email, lead.company, lead.role, source, lead.status, lead.note, message, now(), now())
    return id
  }

  const known = (lead: { name: string; email: string; company: string }) =>
    (lead.email ? db.prepare('SELECT id FROM admin_leads WHERE email = ?').get(lead.email)
      : db.prepare("SELECT id FROM admin_leads WHERE email = '' AND name = ? AND company = ?").get(lead.name, lead.company)) as { id: string } | undefined

  return {
    /** Someone wrote through the site's contact form. Writing again updates the same entry. */
    recordContact(contact: { name: string; email: string; role: string; message: string }): void {
      if (!adminEmails.length) return
      const lead = leadFields(contact)
      if (!lead) return
      const existing = known(lead)
      if (existing) db.prepare('UPDATE admin_leads SET message = ?, updated_at = ? WHERE id = ?').run(contact.message, now(), existing.id)
      else addLead(lead, 'contact_form', contact.message)
    },

    /** Handles /api/admin/*; null for every other path. */
    async route(req: Request): Promise<Response | null> {
      const path = req.url.pathname
      if (path !== '/api/admin' && !path.startsWith('/api/admin/')) return null
      requireAdmin(req)
      const body = async () => {
        if (!(req.headers['content-type'] ?? '').includes('application/json')) throw new HttpError(415, 'Send JSON.')
        return req.json<Record<string, unknown>>()
      }

      if (path === '/api/admin/dashboard' && req.method === 'GET') {
        const query = req.url.searchParams
        const days = RANGES.find((d) => d === Number(query.get('days'))) ?? 30
        return json(200, dashboard(days, validZone(query.get('zone')), query.get('team') === '1'))
      }

      if (path === '/api/admin/leads' && req.method === 'POST') {
        const lead = leadFields(await body())
        if (!lead) throw new HttpError(400, 'Enter a name, an email or a company.', 'validation')
        if (known(lead)) throw new HttpError(409, 'That person is already on the list.', 'exists')
        return json(201, { id: addLead(lead, 'added') })
      }

      if (path === '/api/admin/leads/import' && req.method === 'POST') {
        const { rows } = await body()
        if (!Array.isArray(rows) || rows.length > 1000) throw new HttpError(400, 'Send up to 1,000 people at a time.', 'validation')
        let added = 0
        db.exec('BEGIN IMMEDIATE')
        try {
          for (const row of rows) {
            const lead = row && typeof row === 'object' ? leadFields(row as Record<string, unknown>) : null
            if (!lead || known(lead)) continue
            addLead(lead, 'import')
            added += 1
          }
          db.exec('COMMIT')
        } catch (err) {
          db.exec('ROLLBACK')
          throw err
        }
        return json(200, { added, skipped: rows.length - added })
      }

      const leadId = path.match(/^\/api\/admin\/leads\/([\w-]+)$/)?.[1]
      if (leadId && req.method === 'PATCH') {
        const { status, note } = await body()
        const next = LEAD_STATUSES.find((s) => s === status)
        if (status !== undefined && !next) throw new HttpError(400, 'Unknown status.', 'validation')
        const result = db.prepare('UPDATE admin_leads SET status = COALESCE(?, status), note = COALESCE(?, note), updated_at = ? WHERE id = ?')
          .run(next ?? null, typeof note === 'string' ? note.trim().slice(0, 2000) : null, now(), leadId)
        if (!result.changes) throw notFound()
        return json(200, { ok: true })
      }
      if (leadId && req.method === 'DELETE') {
        db.prepare('DELETE FROM admin_leads WHERE id = ?').run(leadId)
        return json(200, { ok: true })
      }

      const personId = path.match(/^\/api\/admin\/people\/([\w-]+)\/team$/)?.[1]
      if (personId && req.method === 'POST') {
        const { team } = await body()
        if (!db.prepare('SELECT 1 FROM users WHERE id = ?').get(personId)) throw notFound()
        if (team === true) db.prepare('INSERT OR IGNORE INTO admin_team_accounts (user_id) VALUES (?)').run(personId)
        else db.prepare('DELETE FROM admin_team_accounts WHERE user_id = ?').run(personId)
        return json(200, { ok: true })
      }
      throw notFound()
    },
  }
}

class Tally {
  private readonly rows = new Map<string, { people: Set<string>; n: number }>()
  add(name: string, person: string) {
    const row = this.rows.get(name) ?? { people: new Set<string>(), n: 0 }
    row.people.add(person)
    row.n += 1
    this.rows.set(name, row)
  }
  top(limit: number): NamedCount[] {
    return [...this.rows].map(([name, r]) => ({ name, visitors: r.people.size, views: r.n })).sort((a, b) => b.visitors - a.visitors || b.views - a.views || (a.name < b.name ? -1 : 1)).slice(0, limit)
  }
}

/** Where the visit came from: the first page that arrived from another site, or a tagged link. */
const sourceOf = (v: Visit) => v.rows.find((r) => r.source)?.source || 'Direct'

function roleOf(user: UserRow): string | null {
  const role = (readProfile(user.onboarding_profile) as { role?: unknown } | null)?.role
  return typeof role === 'string' && role ? role : null
}

function validZone(zone: string | null): string {
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone: zone ?? 'UTC' }).resolvedOptions().timeZone
  } catch {
    return 'UTC'
  }
}
