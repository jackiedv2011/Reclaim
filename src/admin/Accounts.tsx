import { useEffect, useRef, useState } from 'react'
import type { Person, PersonStage } from '@/contracts/admin'
import { Avatar, Button, Fields, IconButton, Tabs, Tag } from '@/v4/components/primitives'
import type { ScreenProps } from './AdminPage'
import { markTeam } from './api'
import { Figure, Head, Section, TableBox } from './parts'
import { ago, counted, date, dateTime, n, PLAN, plural, STAGE, STAGES, usd, usesOwnData } from './words'

const INTEGRATIONS: Record<string, string> = { quickbooks: 'QuickBooks', gmail: 'Gmail' }
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()

export function People({ data, team, query, reload }: ScreenProps) {
  const people = counted(data, team)
  const [stage, setStage] = useState(query.get('stage') ?? 'all')
  const [search, setSearch] = useState('')
  const is = (id: string) => (p: Person) => id === 'all' || (id === 'own' ? usesOwnData(p) : p.stage === id)
  const words = search.trim().toLowerCase()
  const shown = people.filter(is(stage)).filter((p) => !words || `${p.name} ${p.email} ${p.company}`.toLowerCase().includes(words))
  // Looked up among everyone, so marking someone as team doesn't close their panel.
  const open = data.people.find((p) => p.id === query.get('id'))

  const tabs = [
    { id: 'all', label: 'Everyone' },
    { id: 'own', label: 'Uploaded real data' },
    ...(['paying', 'tried_sample', 'signed_up', 'unconfirmed'] as PersonStage[]).map((id) => ({ id: id as string, label: STAGE[id].label })),
  ]
  return (
    <>
      <Head title="People" sub={`Everyone with an account, all time${team ? '' : ', without your own team'}. Visits are from the last ${data.days} days.`} />
      <div className="adm-body">
        <div className="adm-tools">
          <Tabs label="How far they have got" className="adm-tabs" current={stage} onSelect={setStage} items={tabs.map((t) => ({ ...t, count: people.filter(is(t.id)).length }))} />
          <input className="input" type="search" placeholder="Search people" aria-label="Search people" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="h-card adm-table">
          {shown.length ? (
            <TableBox>
              <table className="table">
                <thead><tr><th>Person</th><th>Company</th><th>Stage</th><th className="r">Their own payments</th><th className="r">Visits</th><th>Last seen</th><th>Joined</th></tr></thead>
                <tbody>
                  {shown.map((p) => (
                    <tr key={p.id} aria-selected={p.id === open?.id} className="adm-row" onClick={() => { window.location.hash = `#/people?id=${encodeURIComponent(p.id)}` }}>
                      <td><span className="adm-who"><Avatar initials={initials(p.name)} /><span><a href={`#/people?id=${encodeURIComponent(p.id)}`} onClick={(e) => e.stopPropagation()}>{p.name}</a><small>{p.email}</small></span></span></td>
                      <td>{p.company || <span className="muted">–</span>}</td>
                      <td><Tag tone={STAGE[p.stage].tone}>{STAGE[p.stage].label}</Tag>{p.internal && <> <Tag>Team</Tag></>}</td>
                      <td className="r">{p.realRows ? n(p.realRows) : <span className="muted">–</span>}</td>
                      <td className="r">{n(p.visits)}</td>
                      <td className="nowrap">{ago(p.lastSeenAt, data.generatedAt)}</td>
                      <td className="nowrap">{date(p.joinedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableBox>
          ) : <p className="adm-none adm-pad">{people.length ? 'Nobody matches.' : 'Nobody has signed up yet.'}</p>}
        </div>
      </div>
      {open && <PersonPanel key={open.id} person={open} now={data.generatedAt} visits={data.visits.filter((v) => v.userId === open.id).slice(0, 8)} reload={reload} />}
    </>
  )
}

function PersonPanel({ person: p, now, visits, reload }: { person: Person; now: number; visits: ScreenProps['data']['visits']; reload: ScreenProps['reload'] }) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const panel = useRef<HTMLElement>(null)
  const close = () => { window.location.hash = '#/people' }
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    panel.current?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      before?.focus?.()
    }
  }, [])
  const toggleTeam = async () => {
    setBusy(true)
    const result = await markTeam(p.id, !p.markedTeam)
    setProblem(result.ok ? '' : result.message)
    if (result.ok) await reload()
    setBusy(false)
  }
  const plan = p.stage === 'paying' ? `${PLAN[p.plan]}, ${usd(p.monthlyUsd)} a month` : p.plan === 'free' ? 'Free' : `${PLAN[p.plan]}, ${p.subscription?.status === 'past_due' ? 'payment failed' : 'not paying'}`
  return (
    <aside className="panel drawer adm-panel" aria-label={p.name} ref={panel} tabIndex={-1}>
      <div className="panel-head"><h2 className="panel-title">{p.name}</h2><IconButton icon="x" label="Close" onClick={close} /></div>
      <div className="panel-body">
        <p className="adm-tags"><Tag tone={STAGE[p.stage].tone}>{STAGE[p.stage].label}</Tag>{p.internal && <Tag>Team</Tag>}</p>
        <Fields rows={[
          ['Email', <a key="e" className="link" href={`mailto:${p.email}`}>{p.email}</a>],
          ['Company', p.company || '–'],
          ['Role', p.role ?? '–'],
          ['Plan', plan],
          ['Joined', date(p.joinedAt)],
          ['Last seen', ago(p.lastSeenAt, now)],
          ['Own payments', p.realRows ? `${plural(p.realRows, 'row')} uploaded` : 'None uploaded'],
          ['Sample rows', p.demoRows ? plural(p.demoRows, 'row') : 'None'],
          ['Last upload', p.lastUploadAt ? dateTime(p.lastUploadAt) : '–'],
          ['Saved audits', n(p.audits)],
          ['Connected', p.integrations.map((i) => INTEGRATIONS[i] ?? i).join(', ') || 'Nothing'],
          ...(p.memberOf.length ? [['Works in', p.memberOf.join(', ')] as [string, string]] : []),
        ]} />
        <h3 className="adm-h3">Latest visits while signed in</h3>
        {visits.length ? <ul className="adm-seen">{visits.map((v) => <li key={v.id}><b>{ago(v.lastAt, now)}</b><span title={v.pages.join(' → ')}>{v.pages.slice(0, 4).join(' → ')}</span></li>)}</ul> : <p className="adm-none">None among the latest visits in this range.</p>}
        {(!p.internal || p.markedTeam) && (
          <div className="adm-foot">
            <Button disabled={busy} onClick={() => void toggleTeam()}>{p.markedTeam ? 'Count as a customer' : 'Mark as our team'}</Button>
            <p className="hv-cap">{p.markedTeam ? 'Left out of every figure for now.' : 'Leaves this person out of every figure.'}</p>
          </div>
        )}
        {problem && <p role="alert" className="ink-risk">{problem}</p>}
      </div>
    </aside>
  )
}

const SUBSCRIPTION: Record<string, string> = { active: 'Active', past_due: 'Payment failed', canceled: 'Cancelled', unpaid: 'Unpaid', incomplete: 'Not finished', incomplete_expired: 'Expired', trialing: 'Trial', paused: 'Paused' }

export function Revenue({ data, team }: ScreenProps) {
  const people = counted(data, team)
  const { mode } = data.billing
  const live = mode === 'live'
  const mrr = people.reduce((sum, p) => sum + p.monthlyUsd, 0)
  const subscribed = people.filter((p) => p.subscription)
  const active = people.filter((p) => p.stage === 'paying')
  const late = subscribed.filter((p) => p.subscription!.status === 'past_due')
  const given = people.filter((p) => p.plan !== 'free' && !['active', 'past_due', 'trialing'].includes(p.subscription?.status ?? ''))
  const byStage = STAGES.map((s) => people.filter((p) => p.stage === s).length)
  return (
    <>
      <Head title="Revenue" sub="Subscriptions, read from Stripe’s updates to Reclaim." />
      <div className="adm-body">
        {!live && (
          <p className="hv-sample"><b>{mode === 'test' ? 'Stripe is in test mode, so nobody has been charged.' : 'Billing is not set up, so nobody can pay yet.'}</b> {mode === 'test' ? 'Subscriptions below are tests and count as $0.' : 'This page fills in once Stripe is connected.'}</p>
        )}
        <div className="hv-money">
          <Figure label="Monthly revenue" value={usd(mrr)} sub={live ? 'From active subscriptions, before fees' : 'Counts real charges only'} />
          <Figure label="Paying" value={n(active.length)} sub={people.length ? `Of ${plural(people.length, 'account')}` : 'No accounts yet'} />
          <Figure label="Payment failed" value={n(live ? late.length : 0)} sub="Stripe is retrying their card" />
          <Figure label="On a paid plan free" value={n(given.length)} sub="Plan given without a subscription" />
        </div>
        <Section className="adm-first" title="Subscriptions" cap={live ? undefined : mode === 'test' ? 'Tests only.' : undefined}>
          {subscribed.length ? (
            <TableBox>
              <table className="table list">
                <thead><tr><th>Person</th><th>Plan</th><th>Status</th><th className="r">A month</th><th>Next</th></tr></thead>
                <tbody>
                  {subscribed.map((p) => {
                    const s = p.subscription!
                    return (
                      <tr key={p.id}>
                        <td><a className="link" href={`#/people?id=${encodeURIComponent(p.id)}`}>{p.name}</a></td>
                        <td>{PLAN[p.plan]}</td>
                        <td><Tag tone={s.status === 'past_due' || s.status === 'unpaid' ? 'risk' : s.status === 'active' ? 'positive' : 'neutral'}>{SUBSCRIPTION[s.status] ?? s.status}</Tag>{!live && <> <Tag tone="caution">Test</Tag></>}</td>
                        <td className="r">{usd(p.monthlyUsd)}</td>
                        <td className="nowrap">{s.renewsAt ? `${s.cancelling ? 'Ends' : 'Renews'} ${date(s.renewsAt)}` : '–'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </TableBox>
          ) : <p className="adm-none">No subscriptions yet.</p>}
        </Section>
        <div className="hv-grid adm-pair">
          <Section title="Closest to paying" cap="Uploaded their own payments and don’t pay yet, most recent first.">
            <PersonList people={people.filter((p) => p.stage === 'real_data').sort((a, b) => b.lastSeenAt - a.lastSeenAt).slice(0, 6)} empty="Nobody yet. They show here after uploading their own payments." note={(p) => `${plural(p.realRows, 'payment')} uploaded`} />
          </Section>
          <Section title="Accounts by stage" cap="Each account counted once, at the furthest it has got.">
            <ul className="adm-stages">{STAGES.map((s, i) => <li key={s}><span>{STAGE[s].label}</span><b>{n(byStage[i])}</b></li>)}</ul>
          </Section>
        </div>
      </div>
    </>
  )
}

export function PersonList({ people, empty, note }: { people: Person[]; empty: string; note(p: Person): string }) {
  if (!people.length) return <p className="adm-none">{empty}</p>
  return (
    <ul className="hv-rows">
      {people.map((p) => <li key={p.id}><a href={`#/people?id=${encodeURIComponent(p.id)}`}><Avatar initials={initials(p.name)} /><span className="tx"><b>{p.name}</b><span>{p.company || p.email}</span></span><span className="hv-n">{note(p)}</span></a></li>)}
    </ul>
  )
}
