import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import App from '@/App'
import type { AdminDashboard, Lead, Person } from '@/contracts/admin'
import { setFetch } from '@/lib/auth/apiAuthService'
import { logOut } from '@/lib/auth/localAuthService'
import { describeVisit } from '@/lib/visit'
import { redirectTo } from '@/pages/authRedirect'
import { TERMS_VERSION } from '@/legal/terms'
import { setupV4Dom } from '@/test/v4'
import { readLeadFile } from './leadFile'
import { busiest, change, hourSpan, niceTop } from './words'

vi.mock('@/pages/authRedirect', async (importOriginal) => ({ ...(await importOriginal<typeof import('@/pages/authRedirect')>()), redirectTo: vi.fn() }))

const NOW = Date.parse('2026-12-30T20:20:00Z')
const person = (id: string, extra: Partial<Person> = {}): Person => ({
  id, name: `${id} Person`, email: `${id}@acme.co`, company: 'Acme', stage: 'signed_up', plan: 'free', joinedAt: NOW - 86_400_000, lastSeenAt: NOW, visits: 0, audits: 0, realRows: 0, demoRows: 0,
  lastUploadAt: null, integrations: [], memberOf: [], role: null, internal: false, markedTeam: false, monthlyUsd: 0, subscription: null, ...extra,
})
const lead: Lead = { id: 'lead_1', name: 'Dana', email: 'dana@acme.co', company: 'Acme', role: '', source: 'contact_form', status: 'considering', note: '', message: 'Can we try it?', createdAt: NOW, updatedAt: NOW, accountStage: null }
const board = (extra: Partial<AdminDashboard> = {}): AdminDashboard => ({
  generatedAt: NOW, days: 30, zone: 'UTC', trackingSince: null, hereNow: 0,
  current: { visitors: 0, visits: 0, views: 0, signups: 0 }, previous: { visitors: 0, visits: 0, views: 0, signups: 0 },
  daily: Array.from({ length: 30 }, (_, i) => ({ day: new Date(NOW - (29 - i) * 86_400_000).toISOString().slice(0, 10), visitors: 0, views: 0, signups: 0 })),
  hours: Array.from({ length: 7 }, () => new Array<number>(24).fill(0)), pages: [], sources: [], devices: [], zones: [], visits: [], people: [], leads: [], billing: { mode: 'off', quickbooks: 'off' }, ...extra,
})

const account = { id: 'user_1', firstName: 'Ada', lastName: 'Test', name: 'Ada Test', email: 'ada@example.com', company: 'Ada Co', createdAt: 1, emailVerified: true, termsAcceptedAt: 1, termsVersion: TERMS_VERSION, methods: ['password'], plan: 'free', onboardingSeenAt: 1, onboardingProfile: null }
const sent: Array<{ path: string; method: string; body: unknown }> = []
function server(answer: AdminDashboard | number, signedIn = true) {
  setFetch((async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = String(input)
    if (path.endsWith('/api/auth/me')) return signedIn ? Response.json({ user: account }) : Response.json({}, { status: 401 })
    if (path.startsWith('/api/admin/dashboard')) return typeof answer === 'number' ? Response.json({ message: 'No.' }, { status: answer }) : Response.json(answer)
    if (path.startsWith('/api/admin/')) {
      sent.push({ path, method: init?.method ?? 'GET', body: init?.body ? JSON.parse(String(init.body)) : null })
      return Response.json({ ok: true })
    }
    return Response.json({}, { status: 404 })
  }) as typeof fetch)
}
const open = (hash = '') => {
  window.history.pushState({}, '', `/admin${hash}`)
  render(<App />)
}

describe('the owner’s dashboard', () => {
  beforeAll(setupV4Dom)
  beforeEach(() => { sent.length = 0 })
  afterEach(() => {
    cleanup()
    logOut()
    setFetch(fetch)
    vi.mocked(redirectTo).mockClear()
  })

  it('shows anyone the server refuses the ordinary "not found" page, and nothing about a dashboard', async () => {
    server(404)
    open()
    expect(await screen.findByText(/Error 404/, undefined, { timeout: 5000 })).toBeInTheDocument()
    expect(document.body.textContent + document.title).not.toMatch(/admin|visitors/i)
  }, 10_000)

  it('sends a signed-out visitor to log in and back', async () => {
    server(404, false)
    open()
    await waitFor(() => expect(redirectTo).toHaveBeenCalledWith('/login?next=%2Fadmin'))
  })

  it('says nothing is counted yet, rather than showing zeros as facts, before the first visit', async () => {
    server(board())
    open()
    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' }, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.getByText(/Nothing recorded yet/)).toBeInTheDocument()
    expect(screen.getByText('Counting starts with the first visit')).toBeInTheDocument()
    expect(screen.getByText('Billing is not set up')).toBeInTheDocument()
  }, 10_000)

  it('separates people using their own data from people on the sample, and leaves the team out', async () => {
    server(board({ people: [person('real', { stage: 'real_data', realRows: 1240 }), person('demo', { stage: 'tried_sample', demoRows: 80 }), person('us', { internal: true })] }))
    open('#/people')
    const table = await screen.findByRole('table', undefined, { timeout: 5000 })
    expect(within(table).getByText('real Person').closest('tr')).toHaveTextContent('1,240')
    expect(within(table).queryByText('us Person')).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: /Uploaded real data/ }))
    expect(within(screen.getByRole('table')).queryByText('demo Person')).toBeNull()
  }, 10_000)

  it('saves a tester’s status, and asks before removing them', async () => {
    server(board({ leads: [lead] }))
    open('#/testers')
    fireEvent.change(await screen.findByLabelText('Status of Dana', undefined, { timeout: 5000 }), { target: { value: 'testing' } })
    await waitFor(() => expect(sent).toEqual([{ path: '/api/admin/leads/lead_1', method: 'PATCH', body: { status: 'testing' } }]))
    await waitFor(() => expect(screen.getByLabelText('Status of Dana')).toBeEnabled())
    fireEvent.click(screen.getByRole('button', { name: 'Remove Dana' }))
    expect(sent).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    await waitFor(() => expect(sent[1]).toMatchObject({ method: 'DELETE' }))
  }, 10_000)
})

describe('words and numbers', () => {
  it('names hours, peaks and changes plainly', () => {
    expect([0, 11, 12, 15, 23].map(hourSpan)).toEqual(['12–1 am', '11 am–12 pm', '12–1 pm', '3–4 pm', '11 pm–12 am'])
    const hours = Array.from({ length: 7 }, () => new Array<number>(24).fill(0))
    expect(busiest(hours)).toBeNull()
    hours[2][15] = 5
    hours[3][9] = 3
    hours[4][9] = 3
    expect(busiest(hours)).toEqual({ weekday: 2, hour: 15, count: 5, dayHour: 9 })
    expect([change(12, 10, 30), change(5, 10, 7), change(3, 0, 7), change(0, 0, 7)]).toEqual(['+20% vs previous 30 days', '−50% vs previous 7 days', 'None in the previous 7 days', 'Same as previous 7 days'])
    for (const max of [0, 3, 5, 13, 21, 99, 130, 4321]) expect(niceTop(max)).toBeGreaterThanOrEqual(Math.max(max, 4))
    expect([0, 5, 13, 130, 4321].every((v) => Number.isInteger(niceTop(v) / 2))).toBe(true)
  })

  it('reads the outreach tracker’s columns', () => {
    const rows = readLeadFile('\uFEFFID,Type,Firm,Contact,Email / form,Status,Notes\nB1,Bookkeeper,Fern Books,Mia,mia@example.com,Scheduled in Gmail,Call back\nB2,CPA,Oak CPA,,https://oak.example/contact,,\n,,,,,,\n')
    expect(rows).toEqual([
      { name: 'Mia', email: 'mia@example.com', company: 'Fern Books', role: 'Bookkeeper', status: 'contacted', note: 'Scheduled in Gmail. Call back' },
      { name: '', email: '', company: 'Oak CPA', role: 'CPA', status: 'considering', note: 'https://oak.example/contact' },
    ])
  })

  it('reports a page without the private parts of its address', () => {
    const at = { pathname: '/reset-password', search: '?token=SECRET&utm_source=growatl', host: 'reclaim-ap.com' }
    expect(describeVisit(at, 'https://reclaim-ap.com/')).toMatchObject({ path: '/reset-password', source: 'growatl' })
    expect(JSON.stringify(describeVisit({ ...at, search: '?token=SECRET' }, 'https://www.google.com/search?q=private'))).not.toMatch(/SECRET|private/)
  })
})
