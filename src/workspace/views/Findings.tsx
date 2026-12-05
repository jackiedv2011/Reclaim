import { REDACTED_MONEY, REDACTED_VENDOR } from '../planGates'
import { useEffect, useState } from 'react'
import { ArrowRight, Download, Lock, Search, SlidersHorizontal } from 'lucide-react'
import { formatCurrency, plural } from '@/lib/format'
import type { DecisionValue } from '@/ledger/caseState'
import { evaluateEligibility, type EvidenceState } from '@/recovery/eligibility'
import { nextActionLabel } from './findingText'
import type { LedgerEnvironment } from '@/ledger/store'
import { useEntitlements, useOptionalAuth } from '@/lib/auth/AuthContext'
import { UpgradeDialog } from '@/components/plan/UpgradeDialog'
import { checkCoverage, figuresOf, ladder, opportunities, type Opportunity } from '../selectors'
import { findingMoney, otherCurrencies } from '../money'
import { downloadCsv } from '../csvExport'
import { categoryOf, FINDING_CATEGORY_LABEL, findingsExportRows, type FindingCategory } from '../findingsExport'
import { CoverageNote } from './CoverageNote'
import { KindChip } from './KindChip'
import { StatusChip } from './StatusChip'
import { Strength } from './Strength'
import { findingReference } from './findingText'
import { FINDING_CODE, FindingsTimeline, KindTally, latestPayment } from './FindingsVisuals'
import { useHeadlineMoney } from '../preferences'
import './findings.css'

interface FindingsProps {
  env: LedgerEnvironment
  visible: Set<string>
  onOpenCase: (findingId: string) => void
}
type Category = 'all' | FindingCategory
type Status = 'all' | 'unreviewed' | DecisionValue
type Sort = 'priority' | 'amount-desc' | 'amount-asc' | 'vendor'
const categoryValues: Category[] = ['all', 'recoverable', 'review', 'security', 'opportunity']
const categories = categoryValues.map((id) => ({ id, label: id === 'all' ? 'All' : FINDING_CATEGORY_LABEL[id] }))

const statusValues: Status[] = ['all', 'unreviewed', 'confirmed', 'needs_info', 'expected']
const sortValues: Sort[] = ['priority', 'amount-desc', 'amount-asc', 'vendor']
function initial<T extends string>(key: string, allowed: T[], fallback: T): T {
  const value = new URLSearchParams(window.location.search).get(key) as T | null
  return value && allowed.includes(value) ? value : fallback
}

/** One plain status for where a finding stands, instead of the engine's evidence states. */
function evidenceStatus(finding: Opportunity['finding'], state: EvidenceState): string {
  if (state === 'eligible') return 'Ready to claim'
  if (state === 'customer_confirmed') return 'You confirmed it'
  if (state === 'contradicted') return 'Records conflict'
  if (state === 'suppressed') return 'Likely expected'
  if (finding.classification === 'future_savings') return 'Prevention only'
  if (finding.classification === 'preventive_security') return 'Security check'
  return finding.type === 'exact_duplicate' || finding.type === 'near_duplicate' ? 'Needs your evidence' : 'Check inside the business'
}

function EvidenceCell({ finding, findings }: { finding: Opportunity['finding']; findings: Opportunity['finding'][] }) {
  const workspace = useOptionalAuth()?.user?.workspace
  const selfApproves = !workspace || (workspace.can.approve && !workspace.secondApprover)
  const gate = evaluateEligibility(finding, finding.evidence, findings)
  const reason = finding.suppressionReason ?? gate.contradictoryEvidence[0]
  return <span className="wk-cell-main">
    <strong>{evidenceStatus(finding, gate.evidenceState)}</strong>
    <small>{reason ?? `Next: ${nextActionLabel(finding, gate.eligible, selfApproves)}`}</small>
  </span>
}

/** The line under a finding's amount: what can still be claimed, what is out, or what came back. */
function amountNote(o: Opportunity, findings: Opportunity['finding'][]): string {
  const { potential, inRecovery, returned } = figuresOf(o, findings)
  if (inRecovery !== null && inRecovery > 0) return `${findingMoney(o.finding, inRecovery)} ${o.state.recoveryStage === 'requested' ? 'outstanding' : 'approved, not sent'}`
  if (potential !== null && potential > 0) return `Potential ${findingMoney(o.finding, potential)}`
  if (returned > 0) return `${findingMoney(o.finding, returned)} returned`
  return 'Flagged amount'
}

function decisionChip(o: Opportunity) {
  return <StatusChip state={o.state} internal={o.finding.class !== 'recoverable'} />
}

export function Findings({ env, visible, onOpenCase }: FindingsProps) {
  const entitlements = useEntitlements()
  const headline = useHeadlineMoney()
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [category, setCategory] = useState<Category>(() => initial('kind', categoryValues, 'all'))
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '')
  const [status, setStatus] = useState<Status>(() => initial('decision', statusValues, 'all'))
  const [sort, setSort] = useState<Sort>(() => initial('sort', sortValues, 'priority'))
  useEffect(() => {
    const url = new URL(window.location.href)
    for (const [key, value, fallback] of [['kind', category, 'all'], ['q', query.trim(), ''], ['decision', status, 'all'], ['sort', sort, 'priority']]) {
      if (value === fallback) url.searchParams.delete(key)
      else url.searchParams.set(key, value)
    }
    window.history.replaceState(window.history.state, '', url.pathname + url.search)
  }, [category, query, status, sort])
  const all = opportunities(env)
  const l = ladder(env)
  const normalizedQuery = query.trim().toLowerCase()
  const matching = all.filter((o) => {
    if (category !== 'all' && categoryOf(o.finding) !== category) return false
    if (status === 'unreviewed' && o.state.decision !== null) return false
    if (status !== 'all' && status !== 'unreviewed' && o.state.decision !== status) return false
    if (normalizedQuery && !`${o.finding.vendor} ${o.finding.title} ${o.typeLabel} ${findingReference(o.finding)}`.toLowerCase().includes(normalizedQuery)) return false
    return true
  })
  const ordered = [...matching].sort((a, b) => {
    if (sort === 'amount-desc') return b.finding.dollarImpact - a.finding.dollarImpact
    if (sort === 'amount-asc') return a.finding.dollarImpact - b.finding.dollarImpact
    if (sort === 'vendor') return a.finding.vendor.localeCompare(b.finding.vendor)
    return b.priority - a.priority
  })
  const lockedCount = ordered.filter((o) => !visible.has(o.finding.id)).length
  const decided = all.filter((o) => o.state.decision !== null).length
  const plotItems = ordered.map((o) => ({ id: o.finding.id, vendor: o.finding.vendor, label: o.typeLabel, amount: o.finding.dollarImpact, kind: categoryOf(o.finding), locked: !visible.has(o.finding.id), code: FINDING_CODE[o.finding.type], at: latestPayment(o.finding) }))
  const shownAmount = (o: Opportunity) => o.finding.flaggedAmount ?? o.finding.dollarImpact
  const largest = Math.max(0, ...ordered.filter((o) => visible.has(o.finding.id)).map(shownAmount))

  const coverage = checkCoverage(env)
  const flaggedElsewhere = otherCurrencies(l.flaggedByCurrency)
  if (!all.length) return <div className="wk-empty"><span className="wk-label">Nothing flagged</span><p>{coverage.complete ? 'Every check ran against this ledger and found nothing worth your time.' : `${coverage.summary} on this file. They found nothing worth your time; the rest could not look.`}</p><CoverageNote coverage={coverage} /></div>

  return <>
    <div className="wk-toolbar">
      <div className="wk-tabs" role="tablist" aria-label="Finding kind">{categories.map(({ id, label }) => <button type="button" role="tab" aria-selected={category === id} key={id} onClick={() => setCategory(id)}>{label}<span>{id === 'all' ? all.length : all.filter((o) => categoryOf(o.finding) === id).length}</span></button>)}</div>
    </div>
    <div className="wk-toolbar">
      <label className="wk-search"><Search aria-hidden="true" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" aria-label="Search findings" /></label>
      <label className="wk-select" data-tour="findings-filter"><SlidersHorizontal aria-hidden="true" /><span className="wk-sr-only">Filter by decision</span><select value={status} onChange={(event) => setStatus(event.target.value as Status)}><option value="all">Any decision</option><option value="unreviewed">Not reviewed</option><option value="confirmed">Confirmed</option><option value="needs_info">Needs information</option><option value="expected">Expected</option></select></label>
      <label className="wk-select" data-tour="findings-sort"><span className="wk-sr-only">Sort findings</span><select value={sort} onChange={(event) => setSort(event.target.value as Sort)}><option value="priority">Sort: priority</option><option value="amount-desc">Sort: largest first</option><option value="amount-asc">Sort: smallest first</option><option value="vendor">Sort: vendor A–Z</option></select></label>
      <span className="wk-toolbar-spacer" />
      <button type="button" className="wk-btn" data-variant="outline" data-tour="findings-export" onClick={() => downloadCsv('reclaim-findings.csv', findingsExportRows(ordered.filter((o) => visible.has(o.finding.id)), env.result.findings))}><Download aria-hidden="true" />Export CSV</button>
    </div>

    {plotItems.length ? <div className="wk-fbento">
      <FindingsTimeline items={plotItems} money={(item) => findingMoney(all.find((o) => o.finding.id === item.id)!.finding, item.amount)} headline={headline} onOpen={(item) => (item.locked ? setUpgradeOpen(true) : onOpenCase(item.id))} />
      <KindTally items={plotItems} headline={headline} />
    </div> : null}

    <div className="wk-grid-table wk-findings-table" aria-label="Finding results">
      <div className="wk-grid-head"><span>Vendor and records</span><span>Finding</span><span>Evidence</span><span>Status</span><span style={{ textAlign: 'right' }}>Amount</span><span /></div>
      {ordered.map((o) => {
        // A locked row carries no vendor, invoice or amount: hiding them with CSS is not access control.
        const locked = !visible.has(o.finding.id)
        return <button type="button" className="wk-grid-row wk-finding-row" key={o.finding.id} data-amount={locked ? undefined : o.finding.dollarImpact} data-locked={locked || undefined} onClick={() => (locked ? setUpgradeOpen(true) : onOpenCase(o.finding.id))} aria-label={locked ? `${o.typeLabel}, part of Growth and Flat` : `${o.typeLabel}, ${o.finding.vendor}, ${findingMoney(o.finding, o.finding.dollarImpact)}`}>
          <span className="wk-cell-main">{locked ? <strong style={{ color: 'var(--text-muted)' }}>{REDACTED_VENDOR}</strong> : <><strong>{o.finding.vendor}</strong><small>{findingReference(o.finding)}</small></>}<span className="wk-mobile-meta" aria-hidden="true"><KindChip finding={o.finding} label={o.typeLabel} />{decisionChip(o)}</span></span>
          <span className="wk-fkind"><b className="wk-fcode" data-kind={categoryOf(o.finding)} aria-hidden="true">{FINDING_CODE[o.finding.type]}</b><KindChip finding={o.finding} label={o.typeLabel} /></span>
          <span className="wk-finding-state">{locked ? <Strength level={o.evidence} /> : <EvidenceCell finding={o.finding} findings={all.map((x) => x.finding)} />}</span>
          <span>{decisionChip(o)}</span>
          <span className="wk-cell-money wk-finding-amount">{locked ? REDACTED_MONEY : <>{findingMoney(o.finding, shownAmount(o))}<i className="wk-famt-bar" data-kind={categoryOf(o.finding)} aria-hidden="true"><i style={{ width: `${largest ? Math.max((shownAmount(o) / largest) * 100, 2) : 0}%` }} /></i><small>{amountNote(o, env.result.findings)}</small></>}</span>
          {locked ? <Lock aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
        </button>
      })}
      {ordered.length === 0 ? <div className="wk-grid-empty">No findings match. <button type="button" className="wk-link" onClick={() => { setCategory('all'); setQuery(''); setStatus('all') }}>Clear filters</button></div> : null}
      {lockedCount > 0 ? <div className="wk-upsell"><p><Lock aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginRight: 8 }} /><strong>{lockedCount} of {ordered.length}</strong> are shown in full on Growth and Flat. Free shows the {entitlements.limits.findingsVisible} lowest-value findings.</p><button type="button" className="wk-btn" data-variant="primary" data-size="sm" onClick={() => setUpgradeOpen(true)}>See plans</button></div> : null}
    </div>
    <div className="wk-grid-foot"><span>{matching.length} of {all.length} {plural(all.length, 'finding')}</span><span>{decided} reviewed · {formatCurrency(l.flagged)} flagged for review{flaggedElsewhere ? `, plus ${flaggedElsewhere}` : ''} · {formatCurrency(l.awaitingDecision)} eligible and waiting on you</span></div>
    <UpgradeDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} reason="Growth and Flat show every finding in full, with its vendor and invoices." />
  </>
}
