// The owner's private dashboard (/admin), drawn with the workspace's own system: its sidebar, band, cards, tables and
// panels (src/v4). Only an account in ADMIN_EMAILS gets an answer from the server; anyone else sees the site's
// "Page not found", so the page doesn't give itself away. Not linked from anywhere.
import '@/v4/styles/system.css'
import '@/v4/styles/tokens.css'
import '@/v4/styles/base.css'
import '@/v4/styles/shell.css'
import '@/v4/styles/table.css'
import '@/v4/styles/drawer.css'
import '@/v4/styles/home.css'
import '@/v4/styles/motion.css'
import '@/v4/styles/responsive.css'
import './admin.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { AdminDashboard } from '@/contracts/admin'
import { NotFoundPage } from '@/components/NotFoundPage'
import { useAuth } from '@/lib/auth/AuthContext'
import { Icon, type IconName } from '@/v4/components/Icon'
import { BrandMark, Button, Chip, IconButton, Tabs } from '@/v4/components/primitives'
import { useTheme, type ThemeChoice } from '@/workspace/theme'
import { loadDashboard } from './api'
import { Overview, Visitors } from './Traffic'
import { People, Revenue } from './Accounts'
import { Testers } from './Testers'
import { ago, counted } from './words'

const REFRESH_MS = 60_000
const PAGES: Array<{ id: string; label: string; icon: IconName }> = [
  { id: 'overview', label: 'Overview', icon: 'home' },
  { id: 'visitors', label: 'Visitors', icon: 'globe' },
  { id: 'people', label: 'People', icon: 'person' },
  { id: 'revenue', label: 'Revenue', icon: 'coins' },
  { id: 'testers', label: 'Possible testers', icon: 'chat' },
]
const THEMES: ThemeChoice[] = ['system', 'light', 'dark']

export interface ScreenProps {
  data: AdminDashboard
  /** Whether our own accounts are counted. */
  team: boolean
  /** The rest of the address: which person or tab is open. */
  query: URLSearchParams
  reload(): Promise<void>
}

function useHash() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const [path, query] = hash.replace(/^#\/?/, '').split('?')
  return { page: PAGES.find((p) => p.id === path)?.id ?? 'overview', query: new URLSearchParams(query) }
}

export function AdminPage() {
  const { user } = useAuth()
  // A guest has no account the server could know; asking would only return the same "not found".
  return user && !user.isGuest ? <Dashboard /> : <NotFoundPage />
}

function Dashboard() {
  const { choice, choose } = useTheme()
  const { page, query } = useHash()
  const [days, setDays] = useState(30)
  const [team, setTeam] = useState(false)
  const [data, setData] = useState<AdminDashboard | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [denied, setDenied] = useState(false)
  const [loading, setLoading] = useState(true)
  const [navOpen, setNavOpen] = useState(false)
  const asked = useRef(0)
  const known = data !== null && !denied

  const load = useCallback(async () => {
    const turn = ++asked.current
    setLoading(true)
    const result = await loadDashboard(days, team)
    if (turn !== asked.current) return // a newer request is on its way
    setLoading(false)
    if (result.ok) {
      setData(result.value)
      setProblem(null)
    } else if (result.status === 404) setDenied(true)
    else setProblem(result.message)
  }, [days, team])

  useEffect(() => {
    void load()
    const refresh = () => { if (document.visibilityState === 'visible') void load() }
    const timer = setInterval(refresh, REFRESH_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      asked.current += 1
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [load])

  useEffect(() => setNavOpen(false), [page])
  useEffect(() => {
    if (!navOpen) return
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setNavOpen(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [navOpen])
  useEffect(() => {
    if (!known) return
    const before = document.title
    document.title = `${PAGES.find((p) => p.id === page)!.label} · Reclaim admin`
    return () => { document.title = before }
  }, [page, known])

  if (denied) return <NotFoundPage />
  // Until the server has said yes, nothing here may say what this page is.
  if (!data) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-[#fcfbf7] text-[#08100c] [[data-theme=dark]_&]:bg-[#0f1011] [[data-theme=dark]_&]:text-[#f7f8f8]" aria-busy={loading}>
        <div className="v4 adm-wait">{problem ? <><p role="alert">{problem}</p><Button onClick={() => void load()}>Try again</Button></> : <p>Loading Reclaim…</p>}</div>
      </main>
    )
  }

  const badges: Record<string, number | undefined> = { visitors: data.hereNow || undefined, people: counted(data, team).length, testers: data.leads.length || undefined }
  const nextTheme = THEMES[(THEMES.indexOf(choice) + 1) % THEMES.length]
  const Screen = { overview: Overview, visitors: Visitors, people: People, revenue: Revenue, testers: Testers }[page]!

  return (
    <div className="v4 adm">
      <div className={`app ${navOpen ? 'nav-open' : ''}`}>
        <button type="button" className="nav-btn" aria-label="Menu" aria-expanded={navOpen} onClick={() => setNavOpen((o) => !o)}>
          <Icon name={navOpen ? 'x' : 'panel'} />
        </button>
        {navOpen && <div className="nav-scrim" aria-hidden="true" onClick={() => setNavOpen(false)} />}
        <aside className="side">
          <div className="switch adm-brand">
            <span className="ws-mark" aria-hidden="true"><BrandMark size={22} /></span>
            <span className="nm">Reclaim</span>
            <span className="side-plan">Admin</span>
          </div>
          <nav aria-label="Dashboard">
            <ul className="nav">
              {PAGES.map((p) => (
                <li key={p.id}>
                  <a className={`nav-item ${p.id === page ? 'on' : ''}`} href={`#/${p.id}`} aria-current={p.id === page ? 'page' : undefined}>
                    <Icon name={p.icon} />{p.label}
                    {badges[p.id] !== undefined && <span className="ct">{p.id === 'visitors' ? `${badges[p.id]} now` : badges[p.id]}</span>}
                  </a>
                </li>
              ))}
              <li className="nav-group">Reclaim</li>
              <li><a className="nav-item" href="/audit"><Icon name="arrowL" />Back to the app</a></li>
            </ul>
          </nav>
          <p className="adm-private"><Icon name="lock" />Only you and the admins you add can open this page.</p>
        </aside>
        <div className="band">
          <div className="band-in">
            <Tabs label="Date range" className="adm-range" current={String(days)} onSelect={(id) => setDays(Number(id))}
              items={[7, 30, 90].map((d) => ({ id: String(d), label: <>{d}<span className="adm-wide"> days</span></> }))} />
            <Chip icon="team" caret={false} on={team} onClick={() => setTeam((t) => !t)} title="Count your own team’s and test accounts too"><span><span className="adm-wide">Include </span>team</span></Chip>
            <span className="adm-fresh" aria-live="off">Updated {ago(data.generatedAt, Date.now()).toLowerCase()}</span>
            <IconButton icon="refresh" label="Refresh" disabled={loading} onClick={() => void load()} />
            <IconButton icon="sun" label={`Appearance: ${choice}. Switch to ${nextTheme}`} onClick={() => choose(nextTheme)} />
          </div>
        </div>
        <main className="main" key={page}>
          {problem && (
            <div className="adm-problem" role="alert">
              <span>{problem} These are the last figures that loaded.</span>
              <Button onClick={() => void load()}>Try again</Button>
            </div>
          )}
          <div className={`page adm-page ${loading && data.days !== days ? 'adm-stale' : ''}`} aria-busy={loading}>
            <Screen data={data} team={team} query={query} reload={load} />
          </div>
        </main>
      </div>
    </div>
  )
}
