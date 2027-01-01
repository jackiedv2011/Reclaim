import { useState } from 'react'
import type { AdminDashboard, Person, VisitSummary } from '@/contracts/admin'
import { Button, Tabs, Tag } from '@/v4/components/primitives'
import type { ScreenProps } from './AdminPage'
import { BarList, DailyChart, HourMap } from './charts'
import { Figure, Head, Section, TableBox } from './parts'
import { ago, busiest, canCompareVisits, change, counted, date, dateTime, dayLabel, hourSpan, lasted, n, plural, usd, usesOwnData, WEEKDAYS } from './words'

/** The day counting began, in the browser's time zone, which is the one the dashboard's days are in. */
const countedFrom = (d: AdminDashboard) => (d.trackingSince === null ? null : new Date(d.trackingSince).toLocaleDateString('en-CA'))

function visitChange(d: AdminDashboard, now: number, before: number): string {
  if (d.trackingSince === null) return 'Counting starts with the first visit'
  return canCompareVisits(d) ? change(now, before, d.days) : `Counting since ${date(d.trackingSince)}`
}

function peakLine(d: AdminDashboard): string {
  const peak = busiest(d.hours)
  if (!peak) return 'No visits in this range yet.'
  return `Busiest: ${WEEKDAYS[peak.weekday]} ${hourSpan(peak.hour)}. Across the week, the busiest hour is ${hourSpan(peak.dayHour)}. In your time zone.`
}

export function Overview({ data, team }: ScreenProps) {
  const people = counted(data, team)
  const own = people.filter(usesOwnData)
  const paying = people.filter((p) => p.stage === 'paying')
  const mrr = people.reduce((sum, p) => sum + p.monthlyUsd, 0)
  const { current, previous } = data

  return (
    <>
      <Head title="Overview" sub={`Last ${data.days} days${team ? ', your own team included' : ', without your own team’s signed-in visits'}.`} />
      <div className="adm-body">
        <div className="hv-money">
          <Figure href="#/visitors" label="Visitors" value={n(current.visitors)} sub={visitChange(data, current.visitors, previous.visitors)} />
          <Figure href="#/people" label="Sign-ups" value={n(current.signups)} sub={change(current.signups, previous.signups, data.days)} />
          <Figure href="#/people?stage=own" label="Uploaded real data" value={n(own.length)} sub={`Of ${plural(people.length, 'account')}, all time`} />
          <Figure href="#/revenue" label="Paying" value={n(paying.length)} sub={data.billing.mode === 'live' ? `${usd(mrr)} a month` : data.billing.mode === 'test' ? 'Stripe is in test mode' : 'Billing is not set up'} />
        </div>
        <Section className="adm-first" title="Visitors a day" cap={data.trackingSince === null ? 'Nothing recorded yet. The first visit to the site starts this chart.' : `${plural(current.visitors, 'visitor')}, ${plural(current.visits, 'visit')} and ${plural(current.views, 'page')} opened.`}>
          <DailyChart daily={data.daily} countedFrom={countedFrom(data)} />
          <DailyNumbers data={data} />
        </Section>
        <Section title="When people visit" cap={peakLine(data)}><HourMap hours={data.hours} /></Section>
        <div className="hv-grid adm-pair">
          <Section title="From visit to paying" cap={`Accounts opened in the last ${data.days} days, by how far they have got.`}><Funnel data={data} people={people} /></Section>
          <Section title="Where visits come from" cap="The site or tagged link each visit arrived from."><BarList rows={data.sources.slice(0, 6)} empty="No visits in this range yet." /></Section>
        </div>
        <Section title="Latest visits" action={<a className="h-link" href="#/visitors">All visits</a>}><Visits visits={data.visits.slice(0, 6)} now={data.generatedAt} /></Section>
      </div>
    </>
  )
}

function DailyNumbers({ data }: { data: AdminDashboard }) {
  const from = countedFrom(data)
  return (
    <details className="hv-notes adm-numbers">
      <summary>Show the numbers</summary>
      <TableBox>
        <table className="table dense">
          <thead><tr><th>Day</th><th className="r">Visitors</th><th className="r">Pages opened</th><th className="r">Sign-ups</th></tr></thead>
          <tbody>
            {[...data.daily].reverse().map((d) => {
              const known = from !== null && d.day >= from
              return <tr key={d.day}><td>{dayLabel(d.day, true)}</td><td className="r">{known ? n(d.visitors) : '–'}</td><td className="r">{known ? n(d.views) : '–'}</td><td className="r">{n(d.signups)}</td></tr>
            })}
          </tbody>
        </table>
      </TableBox>
    </details>
  )
}

/** Accounts opened in the range that got at least this far. Each step holds everyone in the steps after it. */
function Funnel({ data, people }: { data: AdminDashboard; people: Person[] }) {
  const from = data.daily[0].day
  const joined = people.filter((p) => new Date(p.joinedAt).toLocaleDateString('en-CA') >= from)
  const own = joined.filter((p) => usesOwnData(p) || p.stage === 'paying')
  const steps = [
    { name: 'Visited', count: data.current.visitors },
    { name: 'Signed up', count: joined.length },
    { name: 'Tried the sample or more', count: joined.filter((p) => p.stage === 'tried_sample' || own.includes(p)).length },
    { name: 'Uploaded real data', count: own.length },
    { name: 'Paying', count: joined.filter((p) => p.stage === 'paying').length },
  ]
  // Visits may be counted for fewer days than sign-ups, so the first step can't stand as a share of anything until they cover the range.
  const complete = data.trackingSince !== null && data.trackingSince <= data.generatedAt - data.days * 86_400_000
  return (
    <BarList empty="" label="person" rows={steps.map((s, i) => {
      const before = steps[i - 1]?.count
      const share = before && (i > 1 || complete) && s.count <= before ? `${Math.round((s.count / before) * 100)}% of the step before` : ''
      return { name: s.name, visitors: s.count, views: 0, note: i === 0 && !complete ? 'Counted for part of this range' : share }
    })} />
  )
}

export function Visitors({ data, team }: ScreenProps) {
  const [show, setShow] = useState('all')
  const [whole, setWhole] = useState(false)
  const kinds: Record<string, (v: VisitSummary) => boolean> = { all: () => true, signed: (v) => v.userId !== null, sample: (v) => v.triedSample }
  const { current, previous } = data
  const visits = data.visits.filter(kinds[show])
  const perVisit = current.visits ? (current.views / current.visits).toFixed(1) : '0'
  const zones = data.zones.map((z) => ({ ...z, name: z.name.replace(/^.*\//, '').replace(/_/g, ' ') }))
  return (
    <>
      <Head title="Visitors" sub={`Last ${data.days} days. A visitor who never signs in shows as a short code, because nobody has told us their name.`} />
      <div className="adm-body">
        <div className="hv-money">
          <Figure live={data.hereNow > 0} label="Here now" value={n(data.hereNow)} sub="Opened a page in the last 5 minutes" />
          <Figure label="Visitors" value={n(current.visitors)} sub={visitChange(data, current.visitors, previous.visitors)} />
          <Figure label="Visits" value={n(current.visits)} sub={visitChange(data, current.visits, previous.visits)} />
          <Figure label="Pages a visit" value={perVisit} sub={`${plural(current.views, 'page')} opened`} />
        </div>
        <Section className="adm-first" title="Who visited" cap={data.visits.length === 200 ? 'The latest 200 visits.' : `${plural(data.visits.length, 'visit')}${team ? '' : ', without your own team’s signed-in visits'}.`}>
          <Tabs label="Which visits" className="adm-tabs" current={show} onSelect={setShow} items={[
            { id: 'all', label: 'Everyone', count: data.visits.length },
            { id: 'signed', label: 'Signed in', count: data.visits.filter(kinds.signed).length },
            { id: 'sample', label: 'Tried the sample', count: data.visits.filter(kinds.sample).length },
          ]} />
          <Visits visits={whole ? visits : visits.slice(0, FIRST_VISITS)} now={data.generatedAt} full />
          {!whole && visits.length > FIRST_VISITS && <p className="adm-more"><Button onClick={() => setWhole(true)}>Show all {visits.length}</Button></p>}
        </Section>
        <Section title="When people visit" cap={peakLine(data)}><HourMap hours={data.hours} /></Section>
        <div className="hv-grid adm-pair">
          <Section title="Pages" cap="Visitors who opened each page."><BarList rows={data.pages.map((p) => ({ ...p, name: PAGE_NAMES[p.name] ?? p.name }))} empty="No pages opened in this range yet." /></Section>
          <Section title="Where visits come from" cap="The site or tagged link each visit arrived from. Direct means neither."><BarList rows={data.sources} empty="No visits in this range yet." /></Section>
          <Section title="Devices"><BarList rows={data.devices} empty="No visits in this range yet." /></Section>
          <Section title="Time zones" cap="The time zone each visitor’s browser is set to. Reclaim doesn’t look up where they are."><BarList rows={zones} empty="No visits in this range yet." /></Section>
        </div>
        <details className="hv-notes">
          <summary>How visits are counted</summary>
          <p>Visitors are an estimate. Reclaim sets no tracking cookie, so it tells people apart by their network and browser for up to a calendar month. Two people in one office with the same browser can count as one, and one person on a phone and a laptop counts as two.</p>
          <p>A name is shown only for pages opened while that person was signed in. Your own visits count as a visitor’s when you are signed out. Known robots are left out.</p>
        </details>
      </div>
    </>
  )
}

const FIRST_VISITS = 15
const PAGE_NAMES: Record<string, string> = { '/': 'Home page', '/audit': 'The app', '/login': 'Log in', '/signup': 'Sign up', '/pricing': 'Pricing' }

function Visits({ visits, now, full = false }: { visits: VisitSummary[]; now: number; full?: boolean }) {
  if (!visits.length) return <p className="adm-none">No visits to show yet.</p>
  return (
    <TableBox>
      <table className="table list adm-visits">
        <thead><tr><th>Who</th><th>When</th><th>Pages</th><th>From</th><th>Device</th>{full && <th>Time zone</th>}</tr></thead>
        <tbody>
          {visits.map((v) => {
            const shown = v.pages.slice(0, 3).join(' → ')
            const more = v.pages.length - 3
            const length = lasted(v.startedAt, v.lastAt)
            return (
              <tr key={v.id}>
                <td>{v.userId ? <a className="link" href={`#/people?id=${encodeURIComponent(v.userId)}`}>{v.who}</a> : <span className="muted">{v.who}</span>}{v.triedSample && <> <Tag>Sample</Tag></>}</td>
                <td className="nowrap" title={dateTime(v.startedAt)}>{ago(v.lastAt, now)}{length && <span className="muted"> · {length}</span>}</td>
                <td className="adm-path" title={v.pages.join(' → ')}>{shown || '–'}{more > 0 && <span className="muted"> +{more} more</span>}</td>
                <td>{v.source}</td>
                <td className="nowrap">{v.device}<span className="muted"> · {v.browser}</span></td>
                {full && <td className="muted nowrap">{v.zone.replace(/^.*\//, '').replace(/_/g, ' ') || '–'}</td>}
              </tr>
            )
          })}
        </tbody>
      </table>
    </TableBox>
  )
}
