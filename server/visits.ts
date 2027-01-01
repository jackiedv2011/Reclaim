import { createHmac, randomBytes } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import type { Request } from './http.ts'

/**
 * First-party visit counting for the owner's dashboard (server/admin.ts). No
 * cookie, nothing stored in the browser, no outside service. The visitor's
 * address and browser string are only ever used to make a keyed hash, under a
 * random key that is replaced each calendar month and then deleted, so a
 * stored visit can't be turned back into an address or followed across months.
 * Off (nothing recorded) unless ADMIN_EMAILS is set.
 */
export function ensureVisitSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      at INTEGER NOT NULL,
      kind TEXT NOT NULL,
      visitor TEXT NOT NULL,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      path TEXT NOT NULL,
      source TEXT NOT NULL,
      device TEXT NOT NULL,
      browser TEXT NOT NULL,
      zone TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS site_visits_at ON site_visits(at);
    CREATE INDEX IF NOT EXISTS site_visits_user ON site_visits(user_id, at);
    CREATE INDEX IF NOT EXISTS site_visits_visitor ON site_visits(visitor, at);
    CREATE TABLE IF NOT EXISTS visit_keys (month TEXT PRIMARY KEY, key TEXT NOT NULL);
  `)
}

export const VISIT_RETENTION_MS = 365 * 24 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

export interface VisitRow {
  at: number
  kind: 'view' | 'sample'
  visitor: string
  user_id: string | null
  path: string
  source: string
  device: string
  browser: string
  zone: string
}

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|uptime|curl|wget|python|axios|node-fetch|go-http|java\/|facebookexternalhit|embedly|scan/i

export const isBot = (userAgent: string) => !userAgent || BOT.test(userAgent)

export function deviceOf(ua: string): string {
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)) return 'Tablet'
  return /Mobi|iPhone|Android/i.test(ua) ? 'Phone' : 'Computer'
}

export function browserOf(ua: string): string {
  if (/Edg(e|A|iOS)?\//.test(ua)) return 'Edge'
  if (/OPR\//.test(ua)) return 'Opera'
  if (/Firefox\/|FxiOS\//.test(ua)) return 'Firefox'
  if (/Chrome\/|CriOS\//.test(ua)) return 'Chrome'
  if (/Safari\//.test(ua)) return 'Safari'
  return 'Other'
}

/** An IPv6 device changes the last half of its address daily; the network half stays. */
const network = (ip: string) => (ip.includes(':') && !ip.includes('.') ? ip.split(':').slice(0, 4).join(':') : ip)

export function createVisitRecorder(db: DatabaseSync, now: () => number = Date.now) {
  let current: { month: string; key: string } | null = null
  let nextPrune = 0

  const keyFor = (at: number): string => {
    const month = new Date(at).toISOString().slice(0, 7)
    if (current?.month === month) return current.key
    db.prepare('INSERT OR IGNORE INTO visit_keys (month, key) VALUES (?, ?)').run(month, randomBytes(32).toString('base64'))
    // Last month's key goes, and with it any way to link its visits to an address.
    db.prepare('DELETE FROM visit_keys WHERE month != ?').run(month)
    const { key } = db.prepare('SELECT key FROM visit_keys WHERE month = ?').get(month) as { key: string }
    current = { month, key }
    return key
  }

  /** Records one page view, or that the sample audit was opened. Anything malformed is ignored: a visitor never sees an error for this. */
  return function record(req: Request, body: Record<string, unknown>, userId: string | null): boolean {
    const ua = String(req.headers['user-agent'] ?? '')
    if (isBot(ua)) return false
    const path = typeof body.path === 'string' ? body.path.replace(/(.)\/+$/, '$1') : ''
    // The path only: an address's query can hold a reset or invitation token, so it is never accepted.
    if (!/^\/[\w\-./]{0,120}$/.test(path) || path === '/admin') return false
    const kind = body.kind === 'sample' ? 'sample' : 'view'
    const source = typeof body.source === 'string' && /^[\w\-. ]{1,60}$/.test(body.source) ? body.source.toLowerCase().replace(/^www\./, '') : ''
    const zone = typeof body.zone === 'string' && /^[\w+\-/]{1,60}$/.test(body.zone) ? body.zone : ''
    const at = now()
    const visitor = createHmac('sha256', Buffer.from(keyFor(at), 'base64')).update(`${network(req.ip)}|${ua}`).digest('base64url').slice(0, 22)
    db.prepare('INSERT INTO site_visits (at, kind, visitor, user_id, path, source, device, browser, zone) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(at, kind, visitor, userId, path, source, deviceOf(ua), browserOf(ua), zone)
    if (at >= nextPrune) {
      db.prepare('DELETE FROM site_visits WHERE at < ?').run(at - VISIT_RETENTION_MS)
      nextPrune = at + DAY_MS
    }
    return true
  }
}

/** Someone quiet for half an hour who comes back is on a new visit. */
const VISIT_GAP_MS = 30 * 60 * 1000

export interface Visit {
  /** Who it counts as: the account signed in during the visit, else the hashed visitor. */
  person: string
  userId: string | null
  visitor: string
  rows: VisitRow[]
}

/**
 * Groups rows into visits. A visit belongs to an account only when that one
 * account was signed in during it; other visits from the same address stay
 * anonymous, because an office or a school shares one address.
 */
export function groupVisits(rows: VisitRow[]): Visit[] {
  const sorted = [...rows].sort((a, b) => (a.visitor < b.visitor ? -1 : a.visitor > b.visitor ? 1 : a.at - b.at))
  const visits: Visit[] = []
  let open: VisitRow[] = []
  const close = () => {
    if (!open.length) return
    const users = [...new Set(open.flatMap((r) => (r.user_id ? [r.user_id] : [])))]
    if (users.length <= 1) visits.push({ person: users[0] ?? open[0].visitor, userId: users[0] ?? null, visitor: open[0].visitor, rows: open })
    // Two accounts at once behind one address: each keeps its own pages, and signed-out pages stay nobody's.
    else for (const id of [...users, null]) {
      const own = open.filter((r) => r.user_id === id)
      if (own.length) visits.push({ person: id ?? own[0].visitor, userId: id, visitor: own[0].visitor, rows: own })
    }
    open = []
  }
  for (const row of sorted) {
    const last = open[open.length - 1]
    if (last && (last.visitor !== row.visitor || row.at - last.at > VISIT_GAP_MS)) close()
    open.push(row)
  }
  close()
  return visits
}

/** Local calendar day, weekday and hour in a time zone. Cached per quarter hour, the finest step any zone's offset uses. */
export function localClock(zone: string): (at: number) => { day: string; weekday: number; hour: number } {
  const format = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' })
  const cache = new Map<number, { day: string; weekday: number; hour: number }>()
  return (at) => {
    const slot = Math.floor(at / 900_000)
    const known = cache.get(slot)
    if (known) return known
    const part = Object.fromEntries(format.formatToParts(slot * 900_000).map((p) => [p.type, p.value]))
    const day = `${part.year}-${part.month}-${part.day}`
    const value = { day, weekday: new Date(`${day}T00:00:00Z`).getUTCDay(), hour: Number(part.hour) }
    cache.set(slot, value)
    return value
  }
}

/** `days` calendar days earlier than an ISO day. */
export const shiftDay = (day: string, days: number) => new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
