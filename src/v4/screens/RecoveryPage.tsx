// #/recoveries/:id  V4: Linear's project overview (linear/19) drawn with the system. Header crumbs, view tabs (system
// pills), then the document column (vendor avatar, title, description, Properties and Resources as `.fields`, the
// "Latest update" card) beside a 389 px rail of cards (Details, Progress, Activity). Everything is the live case's:
// the money steps and activity from live.ts, the vendor thread from the case (threadOf), and the work itself is the
// live case page's own panels (LiveWork), so every send, approval, reply and return goes through host.caseProps.
import { useState } from 'react';
import { activeReturned, validSettlements } from '@/recovery/financials';
import { Icon, type IconName } from '../components/Icon';
import { StatusGlyph } from '../components/StatusGlyph';
import { Amount, Avatar, Fields, Tabs, Tag, WithAmounts, vendorHue } from '../components/primitives';
import { RECOVERING } from '../data/derive';
import { iso } from '../data/live';
import { approverName, threadOf, turn, type Message, type Turn } from '../data/recoveries-extra';
import { findingById, people, today, vendorById, type Event, type Recovery, type Status } from '../data/sample';
import { day, money } from '../format';
import { useHost, useStore } from '../store';
import { billOf } from '../v4/recoveries/linear';
import { LiveWork } from './recoveries/LiveWork';
import { liveOf, openDraft, useRecoveryState } from './recoveryStore';
import '../styles/recoveries.css';

const initialsOf = (name: string) => name.split(/[\s@.]+/).filter(Boolean).map((w) => w[0]!.toUpperCase()).join('').slice(0, 2) || '?';

export function RecoveryPage({ id }: { id: string }) {
  const s = useRecoveryState();
  const host = useHost();
  const { recoveries } = useStore();
  const r = recoveries.find((x) => x.id === id);
  const p = r ? host.caseProps(r.findingId) : null;
  // A locked finding is counted, never described: no vendor, no amount.
  if (!r || !p) return <div className="v4-rcp"><p className="rc-empty">{r ? 'This finding is locked on your plan. Growth and Flat show it in full.' : 'No recovery with this link.'}</p></div>;

  const v = vendorById(r.vendorId);
  const f = findingById(r.findingId)!;
  const state = p.state;
  const live = liveOf(s, id, state);
  const t = turn(r, live, !!openDraft(s, r));
  const thread = threadOf(v.name, state, r.currency);
  const events = r.activity;
  const latest = events[0];
  const selfApproves = !p.approval || (p.approval.canApprove && !p.approval.secondApprover);
  const approver = selfApproves ? people.preparer.full : approverName() === 'an approver' ? 'Owner or admin' : people.approver.full;
  const contact = state.recoveryRecipientEmail ?? '';
  const returnedOn = validSettlements(state).map((x) => iso(x.settledAt)).sort()[0];
  const jump = (sec: string) => document.getElementById(sec)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const person = t.who === 'approver' ? { initials: initialsOf(approver), label: approver }
    : t.who === 'vendor' ? { initials: v.initials, label: contact || v.name } : { initials: people.preparer.initials, label: people.preparer.email || people.preparer.full };

  return (
    <div className="v4-rcp">
      <header className="rc-head">
        <a className="crumb" href="#/recoveries">Recoveries</a>
        <Icon name="chevR" className="sep" />
        <Avatar initials={v.initials} hue={vendorHue(v.id)} />
        <h1>{v.name}</h1>
        <span className="rc-right"><a className="btn icon" href={`#/findings/${f.id}`} title="Open the finding" aria-label="Open the finding"><Icon name="link" /></a></span>
      </header>

      <div className="rc-tabrow">
        <Tabs label="Sections" current="overview" onSelect={(sec) => jump(`rc-${sec === 'overview' ? 'top' : sec}`)} items={[
          { id: 'overview', label: 'Overview' },
          ...(thread.length > 0 ? [{ id: 'emails', label: 'Emails', count: thread.length }] : []),
          { id: 'activity', label: 'Activity', count: events.length },
        ]} />
      </div>

      <div className="rc-body">
        <div className="rc-doc">
          <div className="rc-docin">
            <span id="rc-top"><Avatar initials={v.initials} size="lg" hue={vendorHue(v.id)} /></span>
            <h2 className="rc-title-xl">{r.title}</h2>
            <p className="rc-desc"><WithAmounts text={r.sub} /></p>

            <Fields className="rc-props" rows={[
              ['Properties', <span className="rc-lines">
                <span className="rc-line">
                  <span className="rc-pchip"><StatusGlyph status={live.status} /></span>
                  <span className="rc-pchip"><Avatar initials={person.initials} />{person.label}</span>
                  {latest && <span className="rc-pchip"><Icon name="mail" />{day(events[events.length - 1]!.date)}<Icon name="arrowR" />{day(latest.date)}</span>}
                </span>
                <span className="rc-line">
                  <a className="rc-pchip" href={`#/vendors/${v.id}`}><Avatar initials={v.initials} hue={vendorHue(v.id)} />{v.name}</a>
                  <a className="rc-pchip" href={`#/findings/${f.id}`}><Icon name="doc" />{f.type}</a>
                </span>
              </span>],
              ['Resources', state.recoveryEvidenceAttachment
                ? <span className="rc-line"><span className="rc-pchip"><Icon name="doc" />payment-evidence.txt</span></span>
                : <span className="ink-3">No attachment</span>],
            ]} />

            {latest && (
              <section className="card rc-update" aria-label="Latest update">
                <h3 className="card-label">Latest update</h3>
                <div className="rc-meta">
                  <StatusGlyph status={live.status} />
                  <span className="ink-3">{t.line}</span>
                  <span className="rc-by">
                    {latest.who === 'Reclaim' ? <Icon name="doc" className="ink-3" /> : <Avatar initials={initialsOf(latest.who)} />}
                    {latest.who}<span className="ink-3">{day(latest.date)}</span>
                  </span>
                </div>
                <div className="rc-prose"><p>{latest.who} {latest.verb}.</p></div>
                <MoneySteps r={r} />
              </section>
            )}

            {thread.length > 0 && (
              <section className="rc-sec" id="rc-emails">
                <h3 className="card-label rc-sechead">With {v.short}<span className="ink-3">{thread.length}</span></h3>
                <Thread key={thread.length} messages={thread} />
              </section>
            )}

            {p.sample && state.recoverySimulated && state.recoveryStage === 'requested' && host.canWrite !== false && (
              <SimulateRefund outstanding={Math.round(((state.requestedAmount ?? 0) - activeReturned(state)) * 100)} currency={r.currency} agreed={live.status === 'Vendor agreed'}
                onRecord={(cents) => p.onVerifyRecovery(r.findingId, { amount: cents / 100, method: 'refund', source: 'bank', reference: `SAMPLE-ACH-${Date.now().toString().slice(-6)}`, settledAt: Date.now() })} />
            )}
            <LiveWork p={p} />
          </div>
        </div>

        <aside className="rc-rail">
          <section className="card">
            <h3 className="card-label">Details</h3>
            <Fields rows={[
              ['Vendor', <a href={`#/vendors/${v.id}`}>{v.name}</a>],
              ['Finding', <a href={`#/findings/${f.id}`}>{f.type}</a>],
              ['Vendor email', contact || <span className="ink-3">Not set yet</span>],
              ['Approves', approver],
              ['Full case', <a href={`#/case/${f.id}`}>Open</a>],
            ]} />
          </section>
          <Progress r={r} events={events} thread={thread} turnWho={t.who} approver={approver} returnedOn={returnedOn} />
          <section className="card" id="rc-activity">
            <h3 className="card-label">Activity</h3>
            <ul className="rc-acts-list">
              {events.map((e, i) => (
                <li key={i}><Icon name={actIcon(e, i === 0)} />
                  <span><b>{e.who}</b> {e.verb} <span className="ink-3">· {day(e.date)}</span>{e.quote && <span className="q">{e.quote}</span>}</span></li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

/** The D2 path as Linear's milestone list, from the case's own steps (live.ts): done, the one happening now, then next.
 *  The figures are the Progress card's counters, so each appears once on the page. */
function MoneySteps({ r }: { r: Recovery }) {
  const now = r.steps.findIndex((st) => !st.done);
  return (
    <div className="rc-steps">
      <p className="ink-3">Recovery steps{billOf(r) ? ` for ${billOf(r)}` : ''}</p>
      <ol>
        {r.steps.map((st, i) => (
          <li key={st.label} className={st.done ? 'done' : i === now ? 'now' : 'next'}>
            <span>{st.done ? <Tag>Done</Tag> : i === now ? <Tag tone="caution">Now</Tag> : null}</span>
            <span className="n">{st.label}</span>
            {st.note && <span className="ink-3">{st.note}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

const DAY = 864e5;
const ms = (d: string) => Date.parse(d);

/** The events' own icon, as Linear's activity list draws one per event. */
const actIcon = (e: Event, now: boolean): IconName =>
  now ? 'pulse' : /sent back|reversed|closed/i.test(e.verb) ? 'ban' : /vendor|replied/i.test(e.verb) ? 'chat' : /return|settle/i.test(e.verb) ? 'doc'
    : e.who === 'Reclaim' ? 'mail' : 'person';

/** Linear 19's Progress card with Reclaim's money: three counters (Requested, Returned, Outstanding, each shown once,
 *  never summed), Linear's step chart over the recovery's dates up to today (--chart-2 = requested, --chart-1 = returned,
 *  a marker on the axis per event), and pill tabs over People / Emails rows. */
function Progress({ r, events, thread, turnWho, approver, returnedOn }:
  { r: Recovery; events: Event[]; thread: Message[]; turnWho: Turn['who']; approver: string; returnedOn?: string }) {
  const [seg, setSeg] = useState<'people' | 'emails'>('people');
  const v = vendorById(r.vendorId);
  const dates = [...new Set(events.map((e) => e.date))].sort();
  const first = dates[0] ?? today;
  const t1 = Math.max(ms(today), ms(dates[dates.length - 1] ?? today));
  // Start the axis before the request so the scope step reads as a step, not the card's edge (Linear 19 starts before scope rises).
  const t0 = ms(first) - Math.max(3 * DAY, Math.round((t1 - ms(first)) * 0.3));
  const W = 341, H = 148, top = 12;
  const x = (d: string) => Math.round(((ms(d) - t0) / (t1 - t0)) * (W - 8)) + 4;
  const askedAt = x(first);
  const zero = first === today; // started today: no span to draw
  const backY = r.requested ? H - Math.round(((H - top) * Math.min(r.returned, r.requested)) / r.requested) : H;
  const next = (key: string) => key === turnWho || (key === 'you' && turnWho === 'approved');
  const rows = [
    { key: 'you', initials: people.preparer.initials, name: people.preparer.full, role: 'Prepares' },
    { key: 'approver', initials: initialsOf(approver), name: approver, role: 'Approves' },
    { key: 'vendor', initials: v.initials, name: v.name, role: 'Pays back' },
  ];
  const senders = [...new Set(thread.map((m) => m.from))];
  // The bar fills with what came back, as a share of what was asked (whole percent, Math.round as before); the
  // outstanding figure beside it is in money, so the fill and the words never describe opposite things.
  const pct = r.requested ? Math.min(100, Math.round((100 * Math.min(r.returned, r.requested)) / r.requested)) : 0;
  const asked = ([...RECOVERING, 'Returned', 'Closed (nothing returned)'] as Status[]).includes(r.status);
  const said = `${pct}% returned · ${money(r.returned, r.currency)} returned · ${money(r.outstanding, r.currency)} outstanding`;
  return (
    <section className="card rc-prog">
      <h3 className="card-label">Progress</h3>
      {/* Before approval nothing has been asked of the vendor, so there is no "outstanding" yet (demo simplification). */}
      {!asked && <p className="t-small ink-3">Not requested yet. The amount to request is <Amount cents={r.requested} currency={r.currency} />.</p>}
      {asked && <>
      <div className="legend">
        <span className="k2">Requested<b><Amount cents={r.requested} currency={r.currency} /></b></span>
        <span className="k1">Returned<b className={r.returned ? 'returned' : ''}>{r.returned ? <Amount cents={r.returned} currency={r.currency} /> : '—'}</b></span>
        <span>Outstanding<b>{r.requested ? <Amount cents={r.outstanding} currency={r.currency} /> : '—'}</b></span>
      </div>
      {r.requested > 0 && (
        <div className="bar">
          <div className="track" role="progressbar" aria-label="Returned of the amount requested" aria-valuemin={0} aria-valuemax={100}
            aria-valuenow={pct} aria-valuetext={said}><i style={{ width: `${pct}%` }} /></div>
          <p className="t-small"><b>{pct}% returned</b><span className="ink-3"> · <Amount cents={r.returned} currency={r.currency} /> returned · <Amount cents={r.outstanding} currency={r.currency} /> outstanding</span></p>
        </div>
      )}
      </>}
      <div className="chart">
        <svg viewBox={`0 0 ${W} ${H + 10}`} aria-hidden="true">
          <defs><linearGradient id="rcret" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--returned)" stopOpacity=".16" /><stop offset="1" stopColor="var(--returned)" stopOpacity=".02" /></linearGradient></defs>
          {dates.map((d) => <line key={d} x1={x(d)} x2={x(d)} y1={top} y2={H} className="grid" />)}
          {zero ? <circle cx={askedAt} cy={top} r="3" className="scope-pt" />
            : <path d={`M4 ${H} C ${askedAt * 0.4 + 2} ${H} ${askedAt * 0.7} ${top} ${askedAt} ${top} H ${W - 4}`} className="scope" />}
          {returnedOn && r.returned > 0 && <path d={`M${x(returnedOn)} ${H} V ${backY} H ${W - 4} V ${H} Z`} fill="url(#rcret)" />}
          {returnedOn && r.returned > 0 && <path d={`M4 ${H} H ${x(returnedOn)} V ${backY} H ${W - 4}`} className="done" />}
          {dates.map((d) => <circle key={d} cx={x(d)} cy={H + 4} r="2" className="dm" />)}
        </svg>
        <div className="axis">{!zero && askedAt / W <= 0.85 && <span style={{ marginLeft: `calc(${(100 * askedAt) / W}% - 20px)` }}>{day(first)}</span>}<span className="end">{day(today)}</span></div>
      </div>
      <Tabs className="seg" label="Progress by" current={seg} onSelect={(sid) => setSeg(sid as typeof seg)}
        items={[{ id: 'people', label: 'People' }, { id: 'emails', label: 'Emails' }]} />
      <ul className="who">
        {seg === 'people' ? rows.map((p) => (
          <li key={p.key}><Avatar initials={p.initials} /><span className="nm">{p.name}</span>
            <span className="pct">{next(p.key) ? <Tag>Next</Tag> : p.role}</span></li>
        )) : senders.length ? senders.map((n) => (
          <li key={n}><Avatar initials={initialsOf(n)} /><span className="nm">{n}</span>
            <span className="pct">{thread.filter((m) => m.from === n).length}</span></li>
        )) : <li className="ink-3">Nothing sent yet</li>}
      </ul>
    </section>
  );
}

/** The thread, oldest first; older entries collapse to one row, the latest is open (email-client idiom). */
function Thread({ messages }: { messages: Message[] }) {
  const [open, setOpen] = useState<number>(messages.length - 1);
  return (
    <ul className="card rc-thread">
      {messages.map((m, i) => (
        <li key={i}>
          <button type="button" className="msg-row" aria-expanded={i === open} onClick={() => setOpen(i === open ? -1 : i)}>
            <Avatar initials={initialsOf(m.from)} />
            <span className="who">{m.from}</span>
            <span className="peek">{i === open ? `to ${m.to}` : m.subject || m.body[0] || m.note}</span>
            <time>{`${day(m.date)}, ${m.time}`}</time>
          </button>
          {i === open && (
            <div className="msg">
              <p className="ink-3">{m.subject}</p>
              {m.body.map((b, j) => <p key={j}>{b}</p>)}
              {m.attachments && <p className="rc-line">{m.attachments.map((a) => <span key={a} className="rc-pchip"><Icon name="doc" />{a}</span>)}</p>}
              {m.note && <p className="msg-note"><WithAmounts text={m.note} /></p>}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Sample cases only: the vendor's refund "arrives", recorded through the case's own settlement handler (a bank
 *  reference, today's date, the whole outstanding amount), so the case closes as Returned exactly as a real one does. */
function SimulateRefund({ outstanding, currency, agreed, onRecord }: { outstanding: number; currency: string; agreed: boolean; onRecord: (cents: number) => void }) {
  if (outstanding <= 0) return null;
  return (
    <section className="card rc-sim" aria-label="Sample: finish this case">
      <div>
        <h3 className="card-label">{agreed ? 'The vendor agreed to refund this' : 'Sample case'}</h3>
        <p className="ink-2">In the sample, you can have the refund of {money(outstanding, currency)} arrive now and close the case. With real cases you record it here once it shows on your bank statement.</p>
      </div>
      <button type="button" className="btn primary" onClick={() => onRecord(outstanding)}>Simulate the refund arriving</button>
    </section>
  );
}
