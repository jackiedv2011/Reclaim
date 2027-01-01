import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import type { AdminDashboard, NamedCount } from '@/contracts/admin'
import { busiest, dayLabel, hourSpan, hourTick, n, niceTop, plural, WEEKDAYS } from './words'

/** Visitors a day: Home's area chart with a scale, and a reading for each day on hover, touch or arrow keys. */
export function DailyChart({ daily, countedFrom }: { daily: AdminDashboard['daily']; countedFrom: string | null }) {
  const id = useId()
  const plot = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<number | null>(null)
  const top = niceTop(Math.max(...daily.map((d) => d.visitors)))
  const x = (i: number) => ((i + 0.5) / daily.length) * 100
  const y = (v: number) => 100 - (v / top) * 100
  // Days before counting began are left blank: they weren't zero, they weren't counted.
  const first = countedFrom ? Math.max(0, daily.findIndex((d) => d.day >= countedFrom)) : daily.length
  const points = daily.slice(first).map((d, i) => [x(first + i), y(d.visitors)] as const)
  const line = points.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(2)} ${py.toFixed(2)}`).join(' ')
  const every = Math.ceil(daily.length / 7)

  const point = (e: PointerEvent) => {
    const box = plot.current!.getBoundingClientRect()
    setAt(Math.min(daily.length - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * daily.length))))
  }
  const key = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    setAt((i) => Math.min(daily.length - 1, Math.max(0, (i ?? daily.length - 1) + step)))
  }
  const day = at === null ? null : daily[at]
  const said = (d: AdminDashboard['daily'][number], i: number) => `${dayLabel(d.day, true)}: ${i < first ? 'visits not counted yet' : `${plural(d.visitors, 'visitor')}, ${plural(d.views, 'page')}`}, ${plural(d.signups, 'sign-up')}`

  return (
    <div className="adm-daily hue-slate">
      <div className="adm-scale" aria-hidden="true">{[top, top / 2, 0].map((v) => <span key={v} style={{ top: `${y(v)}%` }}>{n(v)}</span>)}</div>
      <div className="adm-plot" ref={plot} tabIndex={0} role="slider" aria-label="Visitors a day. Use the arrow keys to read each day."
        aria-valuemin={0} aria-valuemax={daily.length - 1} aria-valuenow={at ?? daily.length - 1} aria-valuetext={said(daily[at ?? daily.length - 1], at ?? daily.length - 1)}
        onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)} onKeyDown={key} onFocus={() => setAt((i) => i ?? daily.length - 1)} onBlur={() => setAt(null)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--hue)', stopOpacity: 0.16 }} />
              <stop offset="1" style={{ stopColor: 'var(--hue)', stopOpacity: 0.02 }} />
            </linearGradient>
          </defs>
          {[0, 50, 100].map((v) => <line key={v} className="adm-grid" x1="0" x2="100" y1={v} y2={v} vectorEffect="non-scaling-stroke" />)}
          {points.length > 1 && <path d={`${line} L${points[points.length - 1][0]} 100 L${points[0][0]} 100z`} fill={`url(#${id})`} />}
          {points.length > 1 && <path className="adm-line" d={line} fill="none" vectorEffect="non-scaling-stroke" />}
        </svg>
        {points.length === 1 && at === null && <i className="adm-pt" style={{ left: `${points[0][0]}%`, top: `${points[0][1]}%` }} />}
        {day && at !== null && (
          <>
            <i className="adm-cross" style={{ left: `${x(at)}%` }} />
            {at >= first && <i className="adm-pt" style={{ left: `${x(at)}%`, top: `${y(day.visitors)}%` }} />}
            <Tip left={x(at)}>
              <b>{at < first ? 'Not counted yet' : plural(day.visitors, 'visitor')}</b>
              <span>{dayLabel(day.day, true)}</span>
              {at >= first && <span>{plural(day.views, 'page')} opened</span>}
              {day.signups > 0 && <span>{plural(day.signups, 'sign-up')}</span>}
            </Tip>
          </>
        )}
      </div>
      <div className="adm-days" aria-hidden="true">
        {daily.map((d, i) => ((daily.length - 1 - i) % every === 0 ? <span key={d.day} style={{ left: `${x(i)}%` }}>{dayLabel(d.day)}</span> : null))}
      </div>
    </div>
  )
}

/** A reading beside the point it describes, on whichever side has room. `left` is a percentage of the width right of `inset` px. */
function Tip({ left, top = 0, inset = 0, children }: { left: number; top?: number; inset?: number; children: ReactNode }) {
  return <div className="adm-tip" role="presentation" style={{ left: `calc(${inset}px + (100% - ${inset}px) * ${left / 100})`, top: `${top}%`, transform: `translateX(${left > 60 ? 'calc(-100% - 14px)' : '14px'})` }}>{children}</div>
}

const WEEK = [1, 2, 3, 4, 5, 6, 0]

/** When people are on the site: a row per weekday, a square per hour, darker for more people. */
export function HourMap({ hours }: { hours: number[][] }) {
  const peak = busiest(hours)
  const top = peak?.count ?? 0
  const [at, setAt] = useState<[number, number] | null>(null)
  const start: [number, number] = peak ? [WEEK.indexOf(peak.weekday), peak.hour] : [0, 0]
  const [focus, setFocus] = useState<[number, number] | null>(null)
  const [tabRow, tabHour] = focus ?? start
  const cells = useRef<HTMLDivElement>(null)

  const key = (e: KeyboardEvent) => {
    const step = ({ ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] } as Record<string, [number, number]>)[e.key]
    if (!step) return
    e.preventDefault()
    const next: [number, number] = [Math.min(6, Math.max(0, tabRow + step[0])), Math.min(23, Math.max(0, tabHour + step[1]))]
    setFocus(next)
    setAt(next)
    cells.current?.querySelector<HTMLElement>(`[data-at="${next.join('-')}"]`)?.focus()
  }
  const shade = (count: number) => (count ? { background: `color-mix(in srgb, var(--hue) ${Math.round(18 + (count / top) * 82)}%, var(--canvas))` } : undefined)

  return (
    <div className="adm-hours hue-slate">
        <div className="adm-cells" role="grid" aria-label="People on the site by weekday and hour. Use the arrow keys to read each hour." ref={cells} onKeyDown={key} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}>
          {WEEK.map((weekday, row) => (
            <div role="row" className="adm-hrow" key={weekday}>
              <span role="rowheader" aria-label={WEEKDAYS[weekday]}>{WEEKDAYS[weekday].slice(0, 3)}</span>
              {hours[weekday].map((count, hour) => (
                <span key={hour} role="gridcell" className="adm-cell" data-at={`${row}-${hour}`} style={shade(count)} tabIndex={row === tabRow && hour === tabHour ? 0 : -1}
                  aria-label={`${WEEKDAYS[weekday]}, ${hourSpan(hour)}: ${n(count)}`}
                  onPointerEnter={() => setAt([row, hour])} onFocus={() => { setFocus([row, hour]); setAt([row, hour]) }} />
              ))}
            </div>
          ))}
          {at && (
            <Tip inset={44} left={((at[1] + 0.5) / 24) * 100} top={(at[0] / 7) * 100}>
              <b>{hours[WEEK[at[0]]][at[1]] === 1 ? '1 person' : `${n(hours[WEEK[at[0]]][at[1]])} people`}</b>
              <span>{WEEKDAYS[WEEK[at[0]]]}, {hourSpan(at[1])}</span>
            </Tip>
          )}
        </div>
        <div className="adm-ticks" aria-hidden="true">{[0, 3, 6, 9, 12, 15, 18, 21].map((h) => <span key={h}>{hourTick(h)}</span>)}</div>
      <p className="adm-key" aria-hidden="true">Fewer {[18, 38, 59, 80, 100].map((p) => <i key={p} style={{ background: `color-mix(in srgb, var(--hue) ${p}%, var(--canvas))` }} />)} More</p>
    </div>
  )
}

/** A ranked list with a bar behind each number. `label` is what the bar counts. */
export function BarList({ rows, hue = 'slate', empty, label = 'visitor' }: { rows: Array<NamedCount & { note?: string }>; hue?: string; empty: string; label?: string }) {
  const top = Math.max(1, ...rows.map((r) => r.visitors))
  if (!rows.length) return <p className="adm-none">{empty}</p>
  return (
    <ul className={`adm-bars hue-${hue}`}>
      {rows.map((r) => (
        <li key={r.name}>
          <span className="nm" title={r.name}>{r.name}</span>
          <b aria-label={plural(r.visitors, label)}>{n(r.visitors)}</b>
          <span className="bar" aria-hidden="true"><i style={{ width: `${(r.visitors / top) * 100}%` }} /></span>
          {r.note && <span className="note">{r.note}</span>}
        </li>
      ))}
    </ul>
  )
}
