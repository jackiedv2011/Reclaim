import { useState } from 'react'
import type { LedgerEnvironment } from '@/ledger/store'
import { plural } from '@/lib/format'
import { recoveryNextAction } from '@/recovery/model'
import { caseAmount, opportunities, recoveries, type Opportunity } from '../selectors'
import { exposureCurrencyOf, findingMoney } from '../money'

export type FlowKey = 'decide' | 'confirmed' | 'requested' | 'recovered'
export interface FlowStage { key: FlowKey; label: string; hint: string; amount: number; count: number }

const STAGES: Array<Omit<FlowStage, 'amount' | 'count'>> = [
  { key: 'decide', label: 'To decide', hint: 'Possible money back you have not confirmed yet' },
  { key: 'confirmed', label: 'Prepared', hint: 'Confirmed, waiting to be approved or sent' },
  { key: 'requested', label: 'With the vendor', hint: 'Requested and still outstanding' },
  { key: 'recovered', label: 'Money back', hint: 'Returned and recorded as settled' },
]

/**
 * The money on its way back, stage by stage. To decide is every open duplicate
 * or recovery finding nobody has confirmed; the rest are the board's own lanes.
 */
export function recoveryFlow(env: LedgerEnvironment): FlowStage[] {
  // shortcut: only USD money sizes the stages (like the lane totals); other currencies still count, upgrade if non-USD ledgers matter here.
  const usd = (o: Opportunity, amount: number) => (exposureCurrencyOf(o.finding) === 'USD' ? amount : 0)
  const undecided = opportunities(env).filter((o) => o.state.recoveryStage == null && o.state.decision !== 'expected' && (o.finding.class === 'recoverable' || o.finding.type === 'exact_duplicate' || o.finding.type === 'near_duplicate'))
  const cases = recoveries(env)
  const cents = (rows: Opportunity[], amount: (o: Opportunity) => number) => rows.reduce((sum, o) => sum + Math.round(usd(o, amount(o)) * 100), 0) / 100
  return STAGES.map((stage) => {
    if (stage.key === 'decide') return { ...stage, amount: cents(undecided, (o) => o.finding.dollarImpact), count: undecided.length }
    const rows = cases.filter((o) => o.state.recoveryStage === stage.key)
    return { ...stage, amount: cents(rows, (o) => caseAmount(o, env.result.findings).amount), count: rows.length }
  })
}

const COLOR: Record<FlowKey, string> = { decide: 'var(--st-neutral-dot)', confirmed: 'var(--st-action-dot)', requested: 'var(--st-waiting-dot)', recovered: 'var(--accent-ink)' }
const W = 1000, H = 200, COL = 56, PAD = 8

/** Hero: four columns sized by money, joined by ribbons, with a readout for the hovered stage. */
export function RecoveryFlow({ stages, money }: { stages: FlowStage[]; money: (value: number) => string }) {
  const [hover, setHover] = useState<FlowKey | null>(null)
  const max = Math.max(...stages.map((s) => s.amount), 0)
  const step = (W - COL) / (stages.length - 1)
  const geo = stages.map((s, i) => {
    const h = max > 0 && s.amount > 0 ? Math.max(4, (s.amount / max) * (H - PAD * 2)) : 2
    return { x: i * step, y: (H - h) / 2, h }
  })
  const shown = stages.find((s) => s.key === hover) ?? stages[0]
  const total = stages.reduce((sum, s) => sum + s.amount, 0)
  return (
    <section className="wk-panelcard rc-flow" aria-labelledby="rc-flow-title">
      <div className="rc-flow-head">
        <div>
          <h2 id="rc-flow-title">Recovery path</h2>
          <strong className="rc-flow-total">{money(total)}</strong>
          <span className="rc-flow-sub">across every stage, from first flag to money back</span>
        </div>
        <div className="rc-flow-readout" aria-live="polite">
          <span><i style={{ background: COLOR[shown.key] }} />{shown.label}</span>
          <strong>{money(shown.amount)}</strong>
          <small>{shown.count} {plural(shown.count, 'case')} · {shown.hint}</small>
        </div>
      </div>
      <div className="rc-flow-plot" role="img" aria-label={`Recovery path: ${stages.map((s) => `${s.label} ${money(s.amount)} in ${s.count} ${plural(s.count, 'case')}`).join(', ')}`}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          {geo.slice(1).map((to, i) => {
            const from = geo[i]
            const x0 = from.x + COL, x1 = to.x, mid = (x0 + x1) / 2
            const d = `M${x0},${from.y} C${mid},${from.y} ${mid},${to.y} ${x1},${to.y} L${x1},${to.y + to.h} C${mid},${to.y + to.h} ${mid},${from.y + from.h} ${x0},${from.y + from.h} Z`
            return <path key={i} className="rc-flow-ribbon" d={d} style={{ fill: COLOR[stages[i + 1].key] }} data-on={hover === stages[i].key || hover === stages[i + 1].key || undefined} />
          })}
          {geo.map((g, i) => (
            <rect key={stages[i].key} className="rc-flow-col" x={g.x} y={g.y} width={COL} height={g.h} rx={4} style={{ fill: COLOR[stages[i].key] }} data-empty={stages[i].amount === 0 || undefined} data-dim={(hover && hover !== stages[i].key) || undefined} />
          ))}
        </svg>
      </div>
      <ol className="rc-flow-legend">
        {stages.map((s) => (
          <li key={s.key}>
            <button type="button" aria-label={`${s.label}: ${money(s.amount)}, ${s.count} ${plural(s.count, 'case')}`} onMouseEnter={() => setHover(s.key)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(s.key)} onBlur={() => setHover(null)} data-on={hover === s.key || undefined}>
              <span><i style={{ background: COLOR[s.key] }} />{s.label}</span>
              <b>{money(s.amount)}</b>
            </button>
          </li>
        ))}
      </ol>
      <p className="rc-flow-note">{stages.map((s) => `${String(s.count).padStart(2, '0')} ${s.label.toLowerCase()}`).join('  ·  ')}</p>
    </section>
  )
}

const tapeDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit' })

/** Side panel: requests with the vendor, next follow-up first, as a mono tape. */
export function FollowUpTape({ rows, env, now, onOpenCase }: { rows: Opportunity[]; env: LedgerEnvironment; now: number; onOpenCase: (id: string) => void }) {
  const due = rows
    .filter((o) => o.state.recoveryStage === 'requested')
    .map((o) => ({ o, at: recoveryNextAction(o.state, now).dueAt ?? null }))
    .sort((a, b) => (a.at ?? Infinity) - (b.at ?? Infinity))
  const shown = due.slice(0, 7)
  return (
    <section className="wk-panelcard wk-tape rc-tape" aria-labelledby="rc-tape-title">
      <div className="wk-tape-head">
        <h2 id="rc-tape-title">Follow-up tape</h2>
        <span>{due.length} with vendors</span>
      </div>
      {shown.length ? (
        <ol>
          {shown.map(({ o, at }) => {
            const late = at != null && new Date(at).setHours(0, 0, 0, 0) < new Date(now).setHours(0, 0, 0, 0)
            const value = caseAmount(o, env.result.findings)
            return (
              <li key={o.finding.id}>
                <button type="button" onClick={() => onOpenCase(o.finding.id)} aria-label={`Open ${o.finding.vendor} recovery case`}>
                  <time>{at ? tapeDate.format(at) : '—'}</time>
                  <span className="wk-tape-vendor">{o.finding.vendor}</span>
                  <b data-due={late ? 'late' : at ? 'set' : 'none'}>{late ? 'LATE' : at ? 'DUE' : 'OPEN'}</b>
                  <span className="wk-tape-amt">{findingMoney(o.finding, value.amount)}</span>
                </button>
              </li>
            )
          })}
        </ol>
      ) : <p className="rc-tape-empty">No requests are out yet. Sent requests and their follow-up dates line up here.</p>}
      {due.length > shown.length ? <p className="wk-tape-foot">+ {due.length - shown.length} more on the board</p> : null}
    </section>
  )
}
