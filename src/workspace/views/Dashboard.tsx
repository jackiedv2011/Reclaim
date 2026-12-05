import { REDACTED_MONEY, REDACTED_VENDOR } from '../planGates'
import { ArrowRight, Banknote, CalendarClock, Check, CircleHelp, Clock, Info, Lock, MessageSquare, Pause, Send, X } from 'lucide-react'
import { formatDate, plural } from '@/lib/format'
import { getCaseState, type LedgerEnvironment } from '@/ledger/store'
import type { CaseEvent, VendorUpdateStatus } from '@/ledger/caseState'
import { useEntitlements } from '@/lib/auth/AuthContext'
import { Locked } from '@/components/plan/Locked'
import { caseAmount, checkCoverage, internalReviews, ladder, opportunities, recentReturns, recordedRootCauses, recoveries, recoveryAging, requestsNote, rootCauses, vendorCommitments, vendors, type Opportunity } from '../selectors'
import { exposureCurrencyOf, otherCurrencies } from '../money'
import { recoveryNextAction, requiresCustomerAction } from '@/recovery/model'
import { dueStatus, vendorTone, type StatusTone } from '@/recovery/status'
import { usePreferences, useHeadlineMoney, type OverviewSectionId } from '../preferences'
import type { WorkspaceMode } from '../WorkspaceShell'
import { KindChip } from './KindChip'
import { StatusChip } from './StatusChip'
import { CountUp } from './CountUp'
import { findingReference } from './findingText'
import { formatCauseValue } from './amounts'
import { CoverageNote } from './CoverageNote'
import { DecidedRing, FlaggedShare, PaymentsChart } from './PaymentsChart'
import { FlagTape, KindDonut, PaymentHeatmap } from './OverviewBento'
import { uploadPatterns } from '../prevention'

interface DashboardProps {
  env: LedgerEnvironment
  visible: Set<string>
  auditLabel: string
  onOpenCase: (findingId: string) => void
  onSeeAllFindings: () => void
  onSeeFindingsKind: (kind: 'recoverable' | 'review' | 'opportunity') => void
  onSearchFindings: (query: string) => void
  onNavigate: (mode: WorkspaceMode) => void
  /** Opens the file picker for another file in this audit; absent where adding is not allowed. */
  onAddRecords?: () => void
}

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })

function ago(at: number, now: number): string {
  const minutes = Math.round((now - at) / 60_000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  return days < 7 ? `${days}d ago` : shortDate.format(at)
}

/** An activity row's icon, tinted by the status family the event moved the case into. */
function eventIcon(event: CaseEvent): { icon: typeof Clock; tone: StatusTone } {
  if (event.action.startsWith('vendor:')) return { icon: MessageSquare, tone: vendorTone(event.action.slice('vendor:'.length) as VendorUpdateStatus) }
  if (event.action === 'outcome:recovered' || event.action === 'recovery:settlement_recorded' || event.action === 'accounting:reconciled') return { icon: Banknote, tone: 'back' }
  if (event.action === 'outcome:not_recovered') return { icon: X, tone: 'neutral' }
  if (event.action === 'recovery:contact_held') return { icon: Pause, tone: 'paused' }
  if (event.action === 'stage:requested') return { icon: Send, tone: 'waiting' }
  if (event.action === 'recovery:approved') return { icon: Check, tone: 'action' }
  if (event.action.startsWith('decision:')) {
    if (event.to.decision === 'confirmed') return { icon: Check, tone: 'action' }
    if (event.to.decision === 'expected') return { icon: X, tone: 'neutral' }
    if (event.to.decision === 'needs_info') return { icon: CircleHelp, tone: 'action' }
  }
  return { icon: Clock, tone: 'neutral' }
}

export function Dashboard({ env, visible, auditLabel, onOpenCase, onSeeAllFindings, onSeeFindingsKind, onSearchFindings, onNavigate, onAddRecords }: DashboardProps) {
  const { prefs } = usePreferences()
  const money = useHeadlineMoney()
  const moneyOf = (o: Pick<Opportunity, 'finding'>, value: number) => money(value, exposureCurrencyOf(o.finding))
  const entitlements = useEntitlements()
  const now = Date.now()

  const l = ladder(env)
  const coverage = checkCoverage(env)
  const flaggedElsewhere = otherCurrencies(l.flaggedByCurrency)
  const all = opportunities(env)
  const inPlay = (o: Opportunity) => o.state.decision !== 'expected' && o.state.recoveryStage !== 'recovered' && o.state.recoveryStage !== 'not_recovered'
  // Undecided, or parked as "needs more detail": both are waiting on a person.
  const undecided = all.filter((o) => (o.state.decision === null || o.state.decision === 'needs_info') && inPlay(o))
  // The same flagged-for-review total (isFlaggedForReview) that Findings and Reports show.
  const needsContextValue = l.flagged
  // The five worth the most attention, plus, on Free, the ones this plan can open,
  // so the list is honest about the big money and still gives you something to do.
  const top = undecided.slice(0, 5)
  const openable = undecided.filter((o) => visible.has(o.finding.id) && !top.includes(o)).slice(0, Math.max(0, 2 - top.filter((o) => visible.has(o.finding.id)).length))
  const next = [...top, ...openable]
  const firstOpenable = undecided.find((o) => visible.has(o.finding.id))
  // Only duplicates can become recovery candidates, once their evidence is confirmed.
  const duplicates = undecided.filter((o) => o.finding.type === 'exact_duplicate' || o.finding.type === 'near_duplicate')
  const firstDuplicate = duplicates.find((o) => visible.has(o.finding.id))
  const candidatesNote = l.counts.verified > 0
    ? `${l.counts.verified} ${plural(l.counts.verified, 'finding')} with confirmed evidence · USD only`
    : duplicates.length
      ? 'Confirm a duplicate\'s records and it counts here'
      : 'Nothing with confirmed evidence yet'
  // The plain-words lead for an audit nobody has worked through yet: what looks paid twice or
  // paid over the bill, and how much, before the careful "not money owed yet" detail.
  const paidTwice = duplicates.filter((o) => visible.has(o.finding.id))
  const paidOver = undecided.filter((o) => o.finding.type === 'overpayment' && visible.has(o.finding.id))
  const leadParts = [
    paidTwice.length ? `${paidTwice.length} ${plural(paidTwice.length, 'bill')} ${paidTwice.length === 1 ? 'looks' : 'look'} paid twice (${money(paidTwice.reduce((sum, o) => sum + o.finding.dollarImpact, 0))})` : null,
    paidOver.length ? `${paidOver.length} ${paidOver.length === 1 ? 'payment looks' : 'payments look'} bigger than the bill (${money(paidOver.reduce((sum, o) => sum + o.finding.dollarImpact, 0))})` : null,
  ].filter((part): part is string => part !== null)
  const leadCount = paidTwice.length + paidOver.length
  const restCount = undecided.length - leadCount
  const plainLead = leadParts.length
    ? `${leadParts.join(', and ')}. Check ${leadCount === 1 ? 'it' : 'those'} first. Nothing counts as owed until you confirm the records behind it.${restCount > 0 ? ` ${restCount} more ${plural(restCount, 'finding')} to look at.` : ''}`
    : null
  const causes = rootCauses(env)
  const topVendors = vendors(env).filter((v) => v.potential > 0).slice(0, 5)
  const vendorCount = new Set(env.records.map((r) => r.vendor.trim().toLowerCase())).size
  const times = env.records.map((r) => r.paymentDate.getTime()).filter(Number.isFinite)
  const range = times.length ? `${formatDate(new Date(Math.min(...times)))} – ${formatDate(new Date(Math.max(...times)))}` : null
  const source = env.imports.at(-1)

  const stageCounts = {
    found: all.filter((o) => o.finding.class === 'recoverable' && o.state.decision === null && inPlay(o)).length,
    confirmed: all.filter((o) => o.finding.class === 'recoverable' && o.state.recoveryStage === 'confirmed').length,
    // An approval is not a request until it goes out; approved cases are still in the stage before.
    requested: l.requestsSent,
    recovered: l.counts.recovered,
  }
  const notRecovered = all.filter((o) => o.finding.class === 'recoverable' && o.state.recoveryStage === 'not_recovered').length
  const commitments = vendorCommitments(env)
  const aging = recoveryAging(env, now).filter((bucket) => bucket.count > 0)
  const confirmedCauses = recordedRootCauses(env)
  const patterns = uploadPatterns(env)
  const latestReturns = recentReturns(env).slice(0, 3)

  // Recovery work that is waiting on the customer, soonest due first; internal reviews after.
  const tasks = [
    ...recoveries(env)
      .filter(({ state }) => requiresCustomerAction(state, now))
      .map((o) => ({ o, action: recoveryNextAction(o.state, now), internal: false })),
    ...internalReviews(env).map((o) => ({ o, action: recoveryNextAction(o.state, now, true), internal: true })),
  ].sort((a, b) => Number(a.internal) - Number(b.internal) || (a.action.dueAt ?? Infinity) - (b.action.dueAt ?? Infinity) || b.o.finding.dollarImpact - a.o.finding.dollarImpact)
  const leadTask = tasks.find((task) => visible.has(task.o.finding.id))

  const events = env.result.findings
    .flatMap((finding) => (getCaseState(env, finding.id).history ?? []).map((event) => ({ event, finding })))
    .sort((a, b) => b.event.at - a.event.at)
    .slice(0, 6)

  const openFindings = all.filter(inPlay).map((o) => o.finding)
  const paidTotal = env.records.reduce((sum, r) => sum + r.amountPaid, 0)
  const byClass = (kind: 'recoverable' | 'review' | 'opportunity') => openFindings.filter((f) => f.class === kind).reduce((sum, f) => sum + f.dollarImpact, 0)
  const decided = all.filter((o) => o.state.decision !== null && o.state.decision !== 'needs_info').length

  const shown = prefs.sections.filter((s) => s.visible).map((s) => s.id)
  const wide: OverviewSectionId[] = ['tasks', 'next', 'types', 'prevent', 'activity']
  const side: OverviewSectionId[] = ['pipeline', 'vendors']

  const sections: Record<OverviewSectionId, () => React.ReactNode> = {
    totals: () => (
      <section className="wk-totals" aria-label="Totals" key="totals">
        <button type="button" className="wk-total" data-total="ready" data-amount={l.verified} data-emphasis={l.verified > 0 || undefined} onClick={() => (l.verified === 0 && firstDuplicate ? onOpenCase(firstDuplicate.finding.id) : onSeeFindingsKind('recoverable'))}>
          <span className="wk-total-label"><span className="wk-label">Ready to claim</span><ArrowRight aria-hidden="true" /></span>
          <strong className="wk-total-value"><CountUp value={l.verified} format={money} /></strong>
          <span className="wk-total-note">{candidatesNote}</span>
        </button>
        <button type="button" className="wk-total" data-total="review" data-amount={needsContextValue} onClick={() => onSeeFindingsKind('review')}>
          <span className="wk-total-label"><span className="wk-label">Needs more context</span><ArrowRight aria-hidden="true" /></span>
          <strong className="wk-total-value"><CountUp value={needsContextValue} format={money} /></strong>
          <span className="wk-total-note">{l.flaggedCount} {plural(l.flaggedCount, 'finding')} to check{flaggedElsewhere ? `, plus ${flaggedElsewhere}` : ''} · not money owed yet</span>
        </button>
        <button type="button" className="wk-total" data-total="inRecovery" data-amount={l.inRecovery} data-empty={l.inRecovery === 0 || undefined} onClick={() => onNavigate('recoveries')}>
          <span className="wk-total-label"><span className="wk-label">In recovery</span><ArrowRight aria-hidden="true" /></span>
          <strong className="wk-total-value"><CountUp value={l.inRecovery} format={money} /></strong>
          <span className="wk-total-note">{requestsNote(l)}</span>
        </button>
        <button type="button" className="wk-total" data-total="recovered" data-amount={l.recovered} data-empty={l.recovered === 0 || undefined} data-accent={l.recovered > 0 || undefined} onClick={() => onNavigate('recoveries')}>
          <span className="wk-total-label"><span className="wk-label">Recovered</span><ArrowRight aria-hidden="true" /></span>
          <strong className="wk-total-value" style={l.recovered > 0 ? { color: 'var(--accent-ink)' } : undefined}><CountUp value={l.recovered} format={money} /></strong>
          <span className="wk-total-note">{l.counts.recovered === 0 ? 'No returns recorded yet' : `From ${l.counts.recovered} ${plural(l.counts.recovered, 'case')} · not independently bank-matched`}</span>
        </button>
      </section>
    ),

    tasks: () => {
      if (!tasks.length) return null
      return (
        <section className="wk-panelcard" aria-labelledby="ov-tasks" key="tasks">
          <div className="wk-panelcard-head">
            <div>
              <h2 id="ov-tasks">Recovery tasks</h2>
              <p>{tasks.length} {plural(tasks.length, 'case')} waiting on you, soonest due first</p>
            </div>
            <button type="button" className="wk-more" onClick={() => onNavigate('recoveries')}>Recoveries <ArrowRight aria-hidden="true" /></button>
          </div>
          <div className="wk-queue">
            {tasks.slice(0, 5).map(({ o, action, internal }) => {
              const due = dueStatus(action.dueAt, now, shortDate.format)
              const outstanding = caseAmount(o, env.result.findings).amount
              return (
                <button key={o.finding.id} type="button" className="wk-queue-row" data-amount={outstanding} onClick={() => onOpenCase(o.finding.id)}>
                  <span className="wk-queue-main">
                    <strong>{action.label} · {o.finding.vendor}</strong>
                    <span>
                      <StatusChip state={o.state} internal={internal} now={now} />
                      {due ? <StatusChip status={due} icon={<CalendarClock aria-hidden="true" />} /> : null}
                      {internal ? <em>Internal review</em> : null}
                    </span>
                  </span>
                  <span className="wk-queue-amount">{moneyOf(o, outstanding)}</span>
                  <span className="wk-queue-go">Open<ArrowRight aria-hidden="true" /></span>
                </button>
              )
            })}
          </div>
          {tasks.length > 5 ? <div className="wk-queue-foot"><span>{tasks.length - 5} more in Recoveries</span></div> : null}
        </section>
      )
    },

    next: () => {
      const lockedCount = undecided.filter((o) => !visible.has(o.finding.id)).length
      return (
        <section className="wk-panelcard" aria-labelledby="ov-next" key="next">
          <div className="wk-panelcard-head">
            <div>
              <h2 id="ov-next">Up next</h2>
              <p>{all.length === 0 ? 'Nothing to review.' : undecided.length === 0 ? 'Every finding has a decision.' : `${undecided.length} ${plural(undecided.length, 'finding')} waiting on your decision, most worth your time first`}</p>
            </div>
            <div className="wk-panelcard-tools">
              {all.length ? <DecidedRing done={decided} total={all.length} /> : null}
              <button type="button" className="wk-more" onClick={onSeeAllFindings}>All findings <ArrowRight aria-hidden="true" /></button>
            </div>
          </div>
          {next.length ? (
            <div className="wk-queue">
              {next.map((o) => {
                const locked = !visible.has(o.finding.id)
                return (
                  <button key={o.finding.id} type="button" className="wk-queue-row" data-amount={locked ? undefined : o.finding.dollarImpact} data-locked={locked || undefined} onClick={() => onOpenCase(o.finding.id)} aria-label={locked ? `${o.typeLabel}, part of Growth and Flat` : `${o.finding.vendor}, ${o.typeLabel}, ${moneyOf(o, o.finding.dollarImpact)}`}>
                    <span className="wk-queue-main">
                      <strong>{locked ? o.typeLabel : o.finding.vendor}</strong>
                      {locked ? null : <span><KindChip finding={o.finding} label={o.typeLabel} />{o.state.decision === 'needs_info' ? <StatusChip state={o.state} /> : null}<em>{findingReference(o.finding)}</em></span>}
                    </span>
                    <span className="wk-queue-amount">{locked ? REDACTED_MONEY : moneyOf(o, o.finding.dollarImpact)}</span>
                    <span className="wk-queue-go">{locked ? <Lock aria-hidden="true" /> : <>Review<ArrowRight aria-hidden="true" /></>}</span>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="wk-queue-empty">
              {all.length === 0 ? (
                <p>{coverage.complete ? 'No duplicate payments, overpayments or other problems turned up in these payments.' : 'The checks that could run found no problems in these payments.'} Upload another export any time with Start an audit.</p>
              ) : (
                <>
                  <p>Nothing is waiting on you. Confirmed findings move to Recoveries.</p>
                  <button type="button" className="wk-btn" data-variant="outline" data-size="sm" onClick={() => onNavigate('recoveries')}>Open Recoveries</button>
                </>
              )}
            </div>
          )}
          {lockedCount > 0 ? (
            <div className="wk-upsell">
              <p><Lock aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginRight: 8 }} /><strong>{lockedCount} of {undecided.length}</strong> findings are shown in full on Growth and Flat. Free shows the {entitlements.limits.findingsVisible} lowest-value ones.</p>
              <button type="button" className="wk-btn" data-variant="primary" data-size="sm" onClick={() => onNavigate('plans')}>See plans</button>
            </div>
          ) : null}
        </section>
      )
    },

    pipeline: () => {
      const total = Math.max(1, stageCounts.found + stageCounts.confirmed + stageCounts.requested + stageCounts.recovered)
      const steps = [
        { id: 'found', label: 'To decide', count: stageCounts.found, note: 'Supported, not reviewed' },
        { id: 'confirmed', label: 'Confirmed', count: stageCounts.confirmed, note: 'Request not sent' },
        { id: 'requested', label: 'Requested', count: stageCounts.requested, note: 'Out with the vendor' },
        { id: 'recovered', label: 'Return recorded', count: stageCounts.recovered, note: 'Customer-entered result' },
      ] as const
      return (
        <section className="wk-panelcard" aria-labelledby="ov-pipeline" key="pipeline">
          <div className="wk-panelcard-head">
            <div>
              <h2 id="ov-pipeline">Recovery progress</h2>
              <p>Claimable findings by stage</p>
            </div>
            <button type="button" className="wk-more" onClick={() => onNavigate('recoveries')}>Recoveries <ArrowRight aria-hidden="true" /></button>
          </div>
          <div className="wk-panelcard-body wk-flow">
            <div className="wk-flow-bar" role="img" aria-label={steps.map((s) => `${s.label} ${s.count}`).join(', ')}>
              {steps.filter((s) => s.count > 0).map((s) => <i key={s.id} data-stage={s.id} style={{ flex: s.count / total }} />)}
            </div>
            <div className="wk-flow-steps">
              {steps.map((s) => (
                <div className="wk-flow-step" key={s.id} data-stage={s.id}>
                  <span className="wk-label"><i data-stage={s.id} aria-hidden="true" />{s.label}</span>
                  <strong>{s.count}</strong>
                  <small>{s.note}</small>
                </div>
              ))}
            </div>
            {commitments.confirmed > 0 ? (
              <dl className="wk-kv">
                <div><dt>Vendor agreed</dt><dd>{money(commitments.confirmed)}</dd></div>
                <div><dt>Return pending</dt><dd>{money(commitments.pendingReturn)}</dd></div>
              </dl>
            ) : null}
            {aging.length ? (
              <p className="wk-flow-note"><Clock aria-hidden="true" />Open requests: {aging.map((bucket) => `${bucket.count} ${bucket.label === 'Date unknown' ? 'with no send date' : `at ${bucket.label}`}`).join(' · ')}{notRecovered ? ` · ${notRecovered} closed without money back` : ''}</p>
            ) : notRecovered ? (
              <p className="wk-flow-note"><Info aria-hidden="true" />{notRecovered} {plural(notRecovered, 'case')} closed without money back</p>
            ) : null}
            {latestReturns.length ? (
              <div className="wk-returns">
                <h3 className="wk-subhead">Latest money back</h3>
                <ul>
                  {latestReturns.map((row) => (
                    <li key={row.id}>
                      <button type="button" onClick={() => onOpenCase(row.findingId)}>
                        <span><strong>{row.vendor}</strong><small>{formatDate(new Date(row.settledAt))}{row.partial ? ' · part of the claim' : ''}</small></span>
                        <b>{money(row.amount, row.currency)}</b>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      )
    },

    types: () => {
      if (!causes.length) return null
      const noCurrency = causes.some((cause) => cause.currency === 'Unknown')
      const biggest = Object.fromEntries(causes.map((cause) => [cause.currency, Math.max(1, ...causes.filter((row) => row.currency === cause.currency).map((row) => row.value))]))
      return (
        <section className="wk-panelcard" aria-labelledby="ov-types" key="types">
          <div className="wk-panelcard-head">
            <div>
              <h2 id="ov-types">By finding type</h2>
              <p>{noCurrency ? 'Open findings by the check that raised them · amounts whose rows disagree on currency have no symbol' : 'Open findings by the check that raised them'}</p>
            </div>
            <button type="button" className="wk-more" onClick={() => onNavigate('reports')}>Report <ArrowRight aria-hidden="true" /></button>
          </div>
          <div className="wk-panelcard-body wk-bars" data-chart="main">
            {causes.slice(0, 6).map((cause) => (
              <button type="button" className="wk-bars-row" key={`${cause.type}-${cause.currency}`} data-amount={cause.value} onClick={() => onSearchFindings(cause.label)}>
                <span><em>{cause.currency === 'USD' || cause.currency === 'Unknown' ? cause.label : `${cause.label} · ${cause.currency}`}</em></span>
                <strong>{formatCauseValue(cause.value, cause.currency, money)}</strong>
                <span className="wk-bars-track"><i style={{ width: `${Math.max(2, (cause.value / biggest[cause.currency]) * 100)}%` }} /></span>
                <small>{cause.count} {plural(cause.count, 'finding')}</small>
              </button>
            ))}
          </div>
          {confirmedCauses.length ? (
            <div className="wk-panelcard-body wk-subsection wk-stack">
              <h3 className="wk-subhead">Causes you confirmed when reconciling</h3>
              <dl className="wk-kv">
                {confirmedCauses.map((cause) => <div key={cause.label}><dt>{cause.label} · {cause.count} {plural(cause.count, 'case')}</dt><dd>{money(cause.recovered)} back</dd></div>)}
              </dl>
            </div>
          ) : null}
        </section>
      )
    },

    prevent: () => {
      const uploadCount = patterns.uploads.length
      if (uploadCount === 0 || (uploadCount < 2 && !all.length)) return null
      const first = patterns.uploads[0]
      const latest = patterns.latest!
      const redact = !entitlements.limits.advancedReports
      const warnings = patterns.earlyWarnings.slice(0, 4)
      const repeats = patterns.repeatVendors.slice(0, 5)
      const nothingRepeats = !patterns.repeatVendors.length && !patterns.repeatTypes.length
      const byVendor = (
        <>
          {warnings.length ? (
            <div className="wk-panelcard-body wk-stack" data-testid="prevent-warnings">
              <h3 className="wk-subhead">New in {latest.label}, from vendors flagged before</h3>
              <div className="wk-queue">
                {warnings.map((w, i) => {
                  const locked = redact || !visible.has(w.findingId)
                  return (
                    <button key={redact ? i : w.findingId} type="button" className="wk-queue-row" data-locked={locked || undefined} onClick={locked ? undefined : () => onOpenCase(w.findingId)} aria-label={locked ? `${w.typeLabel}, part of Growth and Flat` : `${w.vendor}, ${w.typeLabel}, ${money(w.amount, w.currency)}, flagged in an earlier upload`}>
                      <span className="wk-queue-main">
                        <strong>{locked ? w.typeLabel : w.vendor}</strong>
                        <span><em>{locked ? null : `${w.typeLabel} · `}{w.confirmedBefore ? 'Confirmed as a mistake before' : w.earlierUploads === 1 ? 'Flagged before' : `Flagged in ${w.earlierUploads} earlier uploads`}</em></span>
                      </span>
                      <span className="wk-queue-amount">{locked ? REDACTED_MONEY : money(w.amount, w.currency)}</span>
                      <span className="wk-queue-go">{locked ? <Lock aria-hidden="true" /> : <>Review<ArrowRight aria-hidden="true" /></>}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}
          {repeats.length ? (
            <div className="wk-panelcard-body wk-stack" data-testid="prevent-vendors">
              <h3 className="wk-subhead">Vendors flagged in more than one upload</h3>
              <div className="wk-bars">
                {repeats.map((v, i) => (
                  <button type="button" className="wk-bars-row" key={redact ? i : v.vendor} onClick={redact ? undefined : () => onSearchFindings(v.vendor)}>
                    <span><em>{redact ? REDACTED_VENDOR : v.vendor}</em></span>
                    <strong>{v.uploads} of {uploadCount} uploads</strong>
                    <span className="wk-bars-track"><i style={{ width: `${(v.uploads / uploadCount) * 100}%` }} /></span>
                    <small>{v.findings} {plural(v.findings, 'finding')} · {v.types.join(', ')}{v.flagged !== null && !redact ? ` · ${money(v.flagged)} flagged` : ''}{v.inLatest ? ' · again in the latest' : ''}</small>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </>
      )
      return (
        <section className="wk-panelcard" aria-labelledby="ov-prevent" key="prevent" data-testid="overview-prevent">
          <div className="wk-panelcard-head">
            <div>
              <h2 id="ov-prevent">Where mistakes keep starting</h2>
              <p>{uploadCount < 2 ? 'Which vendors and mistakes come back from one upload to the next' : uploadCount === 2 ? `Comparing 2 uploads: ${first.label}, then ${latest.label}` : `Comparing ${uploadCount} uploads, from ${first.label} to ${latest.label}`}</p>
            </div>
          </div>
          {uploadCount < 2 ? (
            <div className="wk-queue-empty" data-testid="prevent-one-upload">
              <p>This audit has one upload so far. Add the next month’s payments to it, and this shows which vendors and kinds of mistake come back, so the cause can be fixed where it starts.</p>
              {onAddRecords ? <button type="button" className="wk-btn" data-variant="outline" data-size="sm" onClick={onAddRecords}>Add next month’s payments</button> : null}
            </div>
          ) : nothingRepeats ? (
            <div className="wk-queue-empty" data-testid="prevent-none">
              <p>No vendor or kind of mistake has come up in more than one upload. Each upload’s findings were new ones.</p>
            </div>
          ) : (
            <>
              {warnings.length || repeats.length ? (redact ? <Locked title="Repeat vendors are part of Growth and Flat" note="Which vendors keep coming back, and what is new from them in your latest upload.">{byVendor}</Locked> : byVendor) : null}
              {patterns.repeatTypes.length ? (
                <div className="wk-panelcard-body wk-subsection wk-stack" data-testid="prevent-types">
                  <h3 className="wk-subhead">Mistakes that came back</h3>
                  <dl className="wk-kv">
                    {patterns.repeatTypes.map((t) => <div key={t.type}><dt>{t.label}</dt><dd>{t.uploads} of {uploadCount} uploads · {t.findings} {plural(t.findings, 'finding')}</dd></div>)}
                  </dl>
                </div>
              ) : null}
            </>
          )}
        </section>
      )
    },

    vendors: () => {
      if (!topVendors.length) return null
      const biggest = topVendors[0].potential || 1
      // Locked, the teaser keeps the shape only: vendor names and amounts are not put in the page.
      const redact = !entitlements.limits.advancedReports
      const body = (
        <div className="wk-panelcard-body wk-bars">
          {topVendors.map((v, i) => (
            <button type="button" className="wk-bars-row" key={redact ? i : v.vendor} onClick={redact ? undefined : () => onSearchFindings(v.vendor)}>
              <span><em>{redact ? REDACTED_VENDOR : v.vendor}</em></span>
              <strong>{redact ? REDACTED_MONEY : money(v.potential)}</strong>
              <span className="wk-bars-track"><i style={{ width: `${Math.max(2, (v.potential / biggest) * 100)}%` }} /></span>
              <small>{v.caseCount} {plural(v.caseCount, 'finding')} · {v.recordCount} {plural(v.recordCount, 'payment')}</small>
            </button>
          ))}
        </div>
      )
      return (
        <section className="wk-panelcard" aria-labelledby="ov-vendors" key="vendors">
          <div className="wk-panelcard-head">
            <div>
              <h2 id="ov-vendors">Top vendors</h2>
              <p>Most money still in play</p>
            </div>
          </div>
          {entitlements.limits.advancedReports ? body : <Locked title="Vendor breakdowns are part of Growth and Flat" note="Every vendor, with its findings and money in play.">{body}</Locked>}
        </section>
      )
    },

    activity: () => (
      <section className="wk-panelcard" aria-labelledby="ov-activity" key="activity">
        <div className="wk-panelcard-head">
          <div>
            <h2 id="ov-activity">Recent activity</h2>
            <p>Decisions, requests and money back on this audit</p>
          </div>
        </div>
        <div className="wk-panelcard-body">
          {events.length ? (
            <ul className="wk-feed">
              {events.map(({ event, finding }, index) => {
                const { icon: Icon, tone } = eventIcon(event)
                return (
                  <li key={`${finding.id}-${event.at}-${index}`}>
                    <span className="wk-feed-icon" data-status-tone={tone}><Icon aria-hidden="true" /></span>
                    <span className="wk-feed-text">
                      <button type="button" onClick={() => onOpenCase(finding.id)}>{finding.vendor}</button> · {event.summary}
                      {event.amount != null ? ` · ${moneyOf({ finding }, event.amount)}` : ''}
                      <small>{event.actor ? `By ${event.actor}` : 'In this browser'}{event.note ? ` · ${event.note}` : ''}</small>
                    </span>
                    <time dateTime={new Date(event.at).toISOString()}>{ago(event.at, now)}</time>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="wk-feed-empty">Nothing yet. When you review a finding, it shows up here.</p>
          )}
        </div>
      </section>
    ),
  }

  // Keep the viewer's order, but split into the two columns the layout has room for.
  const mainIds = shown.filter((id) => wide.includes(id))
  const sideIds = shown.filter((id) => side.includes(id))
  const totalsShown = shown.includes('totals')
  const totalsFirst = totalsShown && shown.indexOf('totals') <= Math.min(...[...mainIds, ...sideIds].map((id) => shown.indexOf(id)), Infinity)

  return (
    <div className="wk-ov" data-potential={l.potential} data-flagged={l.flagged} data-open-findings={l.openCount}>
      <header className="wk-head">
        <div className="wk-head-copy">
          <div className="wk-head-meta">
            <span>{source?.mode === 'sample' ? 'Sample data' : source?.sourceLabel ?? 'Payment ledger'}</span>
            <span>{env.records.length} payments</span>
            <span>{vendorCount} vendors</span>
            {range ? <span>{range}</span> : null}
          </div>
          <h1>Overview</h1>
          <p>
            {l.counts.potential === 0
              ? undecided.length
                ? plainLead ?? `${coverage.summary} against ${auditLabel}. ${undecided.length} ${plural(undecided.length, 'finding')} ${undecided.length === 1 ? 'is' : 'are'} waiting on your review; none is a confirmed recovery candidate yet.`
                : all.length === 0
                  ? coverage.complete ? `Every check ran against ${auditLabel} and found nothing wrong.` : `${coverage.summary} against ${auditLabel}. They found nothing; the rest could not look.`
                  : `${coverage.summary} against ${auditLabel}. Every finding has a decision.`
              : <>{l.counts.potential} recovery {plural(l.counts.potential, 'candidate')} worth {money(l.potential)} in {auditLabel}. {l.verified > 0 ? <>{money(l.verified)} of it has confirmed evidence and is waiting for your approval.</> : null}</>}
          </p>
          <CoverageNote coverage={coverage} />
        </div>
        <div className="wk-head-actions">
          {leadTask ? (
            <button type="button" className="wk-btn" data-variant="primary" onClick={() => onOpenCase(leadTask.o.finding.id)}>
              {leadTask.action.label} · {leadTask.o.finding.vendor} <ArrowRight aria-hidden="true" />
            </button>
          ) : firstOpenable ? (
            <button type="button" className="wk-btn" data-variant="primary" onClick={() => onOpenCase(firstOpenable.finding.id)}>
              Review next finding <ArrowRight aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </header>

      {totalsFirst ? sections.totals() : null}
      <div className="wk-bento">
      <section className="wk-panelcard wk-hero" aria-label="Payments out">
        <PaymentsChart records={env.records} findings={openFindings} money={(value) => money(value)} onOpenCase={onOpenCase} />
        <FlaggedShare
          total={paidTotal}
          money={(value) => money(value)}
          parts={[
            { kind: 'recoverable', label: 'Possible recovery', value: byClass('recoverable') },
            { kind: 'review', label: 'Needs review', value: byClass('review') },
            { kind: 'opportunity', label: 'Future savings', value: byClass('opportunity') },
          ]}
        />
      </section>
      <FlagTape findings={openFindings} visible={visible} money={(f) => moneyOf({ finding: f }, f.dollarImpact)} onOpenCase={onOpenCase} />
      <KindDonut findings={openFindings} money={(value) => money(value)} />
      <PaymentHeatmap records={env.records} findings={openFindings} money={(value) => money(value)} />
      </div>

      {mainIds.length || sideIds.length ? (
        <div className="wk-ov-grid" data-single={!mainIds.length || !sideIds.length || undefined}>
          {mainIds.length ? <div className="wk-ov-col">{mainIds.map((id) => sections[id]())}</div> : null}
          {sideIds.length ? <div className="wk-ov-col">{sideIds.map((id) => sections[id]())}</div> : null}
        </div>
      ) : null}
      {totalsShown && !totalsFirst ? sections.totals() : null}

      <p className="wk-disclaimer"><Info aria-hidden="true" />Check values are payments involved, not money owed. Return figures are entered by your team; Reclaim has not independently matched them to a bank feed.</p>
    </div>
  )
}

