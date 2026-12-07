// #/inbox (?tab=calendar)  Recoveries › Messages and Calendar.
// Messages: one group per recovery case, each in its own colour (the same colour marks that case everywhere on this
// page), holding the series of emails on it: the request, follow-ups, the vendor's replies and returns, each line saying
// how it went out (a simulated sample send, Gmail's receipt, or recorded by hand). A long conversation folds to its
// latest messages behind "Show all". Not a general email client. On a sample case (recoverySimulated) waiting on the
// vendor, "Simulate vendor reply" records a fictional acknowledgement through the case's own vendor-update handler:
// no money, no status or approval change.
// Calendar (2026-12-06): a month grid of every dated event on the cases, one colour per kind of event, with the key in
// the page's top bar: when each case started, when requests and follow-ups went out, when a follow-up is due, when the
// vendor replied, when money is expected and when it came back, and when a case closed. Below it, the suggested
// follow-ups (data/followups.ts). Suggestions only; Reclaim never sends on its own.
import { useMemo, useState } from 'react';
import type { CaseState } from '@/ledger/caseState';
import { settlementsOf } from '@/recovery/financials';
import { VENDOR_STATUS } from '@/recovery/vendorStatus';
import { threadOf, type Message } from '../data/recoveries-extra';
import { findingById, vendorById, type Recovery, type VerdictWord } from '../data/sample';
import { followUpCaseOf, suggestFollowUps, type FollowUp } from '../data/followups';
import { day, money } from '../format';
import { useHost, useStore } from '../store';
import { iso } from '../data/live';
import '../styles/recoveries.css';
import './inbox.css';

export const SIMULATED_REPLY = 'We received your request and are checking the invoice.';

type Case = { r: Recovery; state: CaseState; vendor: string; strength: VerdictWord; type: string; hue: string };

/** One colour per case, in list order, so neighbouring cases never share one. */
const CASE_HUES = ['slate', 'ochre', 'plum', 'clay', 'green', 'teal', 'rose', 'olive'];

export function Inbox({ now = Date.now() }: { now?: number }) {
  const host = useHost();
  const { route, recoveries } = useStore();
  const tab = route.query.get('tab') === 'calendar' ? 'calendar' : 'messages';

  const cases: Case[] = recoveries.flatMap((r) => {
    const p = host.caseProps(r.findingId);
    const f = findingById(r.findingId);
    return p && f ? [{ r, state: p.state, vendor: vendorById(r.vendorId).name, strength: f.verdict.word, type: f.type, hue: '' }] : [];
  }).map((c, i) => ({ ...c, hue: CASE_HUES[i % CASE_HUES.length]! }));

  return tab === 'calendar' ? <Calendar cases={cases} now={now} /> : <Messages cases={cases} now={now} />;
}

/* ---------------------------------------------------------------- messages */

/** Messages a group shows before it folds the earlier ones away. */
const FOLD_AT = 4;
const SHOWN_FOLDED = 3;

function Messages({ cases, now }: { cases: Case[]; now: number }) {
  const threads = cases.map((c) => ({ c, msgs: threadOf(c.vendor, c.state, c.r.currency) })).filter((t) => t.msgs.length > 0)
    .sort((a, b) => b.msgs[b.msgs.length - 1].at - a.msgs[a.msgs.length - 1].at);
  const total = threads.reduce((n, t) => n + t.msgs.length, 0);
  return (
    <div className="v4-rc v4-inbox">
      <header className="rc-head"><h2>Messages</h2><span className="ink-3">{threads.length} conversation{threads.length === 1 ? '' : 's'}{total ? ` · ${total} message${total === 1 ? '' : 's'}` : ''}</span></header>
      <p className="ib-note">Every message on each recovery, grouped by case: the request, follow-ups and the vendor’s replies. Each case keeps its colour. Sample sends are simulated and reach no one.</p>
      {threads.length > 1 && (
        <nav className="ib-cases" aria-label="Jump to a case">
          {threads.map(({ c, msgs }) => (
            <a key={c.r.id} href={`#ib-${c.r.id}`} className={`ib-case-chip hue-${c.hue}`} onClick={(e) => { e.preventDefault(); document.getElementById(`ib-${c.r.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
              <span className="dot" />{c.vendor}<span className="ink-3">{msgs.length}</span>
            </a>
          ))}
        </nav>
      )}
      {threads.length === 0 ? <p className="rc-empty">No messages yet. A conversation starts once an approved request is sent.</p> : (
        <div className="ib-groups">
          {threads.map(({ c, msgs }) => <Thread key={c.r.id} c={c} msgs={msgs} now={now} />)}
        </div>
      )}
    </div>
  );
}

function Thread({ c, msgs, now }: { c: Case; msgs: Message[]; now: number }) {
  const host = useHost();
  const [open, setOpen] = useState(false);
  const simulated = !!c.state.recoverySimulated;
  const p = host.caseProps(c.r.findingId);
  // Once per case: after any vendor reply is on record the button goes, so a second click cannot stack replies.
  const replied = (c.state.vendorUpdates ?? []).some((u) => u.status !== 'followed_up' && u.status !== 'no_response');
  const canSimulate = simulated && !replied && host.canWrite !== false && c.state.recoveryStage === 'requested' && c.r.status === 'With vendor' && !!p;
  const folded = msgs.length > FOLD_AT && !open;
  const shown = folded ? msgs.slice(-SHOWN_FOLDED) : msgs;
  const hidden = msgs.length - shown.length;
  return (
    <section id={`ib-${c.r.id}`} className={`ib-thread ib-group hue-${c.hue}`} aria-label={`Conversation with ${c.vendor}`}>
      <header className="ib-thead">
        <span className="ib-swatch" aria-hidden="true" />
        <span className="ib-who"><b>{c.vendor}</b><span className="ink-3 ib-kind">{c.type} · {money(c.r.requested, c.r.currency)}</span></span>
        <span className={`ib-status${c.r.status === 'Returned' ? ' ok' : ''}`}>{c.r.status}</span>
        {simulated && <span className="ib-tag">Simulated</span>}
        <span className="ink-3 ib-count">{msgs.length} message{msgs.length === 1 ? '' : 's'}</span>
        <a className="ib-open" href={`#/recoveries/${c.r.id}`}>Open case</a>
      </header>
      {hidden > 0 && (
        <button type="button" className="ib-more" aria-expanded={false} onClick={() => setOpen(true)}>
          Show all {msgs.length} messages <span className="ink-3">· {hidden} earlier</span>
        </button>
      )}
      <ul className="ib-list">
        {shown.map((m) => (
          <li key={`${m.at}-${m.dir}-${m.subject}`} className="ib-row ib-msg" data-dir={m.dir}>
            <span className="ib-dir" data-dir={m.dir}>{m.dir === 'in' ? 'Received' : 'Sent'}</span>
            <span className="ib-main">
              <span className="ib-subj">{m.subject || 'Request'}</span>
              {m.body.length > 0 && <span className="ib-sub ib-body">{m.dir === 'in' ? m.body[0] : m.body.join(' ')}</span>}
              {m.note && <span className="ib-sub ink-3">{m.note}</span>}
            </span>
            <span className="ib-date ink-3">{day(m.date)}</span>
          </li>
        ))}
      </ul>
      {open && msgs.length > FOLD_AT && (
        <button type="button" className="ib-more" aria-expanded={true} onClick={() => setOpen(false)}>Show only the latest {SHOWN_FOLDED}</button>
      )}
      {canSimulate && (
        <button type="button" className="btn ib-sim" onClick={() => p!.onVendorUpdate(c.r.findingId, { at: now, status: 'acknowledged', note: `Simulated vendor reply (sample data). ${SIMULATED_REPLY}` })}>
          Simulate vendor reply
        </button>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------- calendar */

type Kind = 'start' | 'sent' | 'followup' | 'due' | 'reply' | 'expected' | 'returned' | 'closed';
const KINDS: { kind: Kind; label: string }[] = [
  { kind: 'start', label: 'Case started' },
  { kind: 'sent', label: 'Request sent' },
  { kind: 'followup', label: 'Follow-up sent' },
  { kind: 'due', label: 'Follow-up due' },
  { kind: 'reply', label: 'Vendor replied' },
  { kind: 'expected', label: 'Money expected' },
  { kind: 'returned', label: 'Money returned' },
  { kind: 'closed', label: 'Case closed' },
];
const KIND_LABEL = Object.fromEntries(KINDS.map((k) => [k.kind, k.label])) as Record<Kind, string>;

type CalEvent = { at: number; kind: Kind; c: Case; text: string };

/** Every dated event on a case, from what the case recorded. */
function eventsOf(c: Case, due: FollowUp | undefined): CalEvent[] {
  const s = c.state;
  const out: CalEvent[] = [];
  const add = (at: number | null | undefined, kind: Kind, text: string) => { if (at && Number.isFinite(at)) out.push({ at, kind, c, text }); };
  add(s.decidedAt, 'start', `Confirmed · ${c.type}`);
  if (s.recoveryStage === 'requested' || s.recoveryStage === 'recovered' || s.recoveryStage === 'not_recovered') {
    add(s.recoverySentEmail?.sentAt ?? s.recoveryRequestedAt, 'sent', `Asked for ${money(c.r.requested, c.r.currency)}`);
  }
  (s.recoveryFollowUps ?? []).forEach((g) => add(g.sentAt, 'followup', 'Follow-up email'));
  (s.vendorUpdates ?? []).forEach((u) => {
    if (u.status === 'followed_up') add(u.at, 'followup', 'Follow-up');
    else if (VENDOR_STATUS[u.status].progress) add(u.at, 'reply', VENDOR_STATUS[u.status].label);
    if (u.expectedAt) add(u.expectedAt, 'expected', `${VENDOR_STATUS[u.status].label}, due by this day`);
  });
  settlementsOf(s).filter((x) => !x.reversal).forEach((x) => add(x.settledAt, 'returned', `${money(Math.round(x.amount * 100), c.r.currency)} back`));
  if (s.recoveryStage === 'not_recovered') add(s.recoveryResolvedAt, 'closed', 'Closed, nothing returned');
  if (due && due.kind === 'follow-up' && due.state !== 'paused') add(due.at, 'due', due.state === 'due' ? 'Follow-up due now' : 'Follow-up due');
  return out;
}

const DAY_MS = 864e5;
const startOfDay = (t: number) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function Calendar({ cases, now }: { cases: Case[]; now: number }) {
  const list = suggestFollowUps(cases.map((c) => followUpCaseOf({ recoveryId: c.r.id, vendor: c.vendor, strength: c.strength, status: c.r.status }, c.state)), now);
  const events = useMemo(() => cases.flatMap((c) => eventsOf(c, list.find((s) => s.recoveryId === c.r.id))).sort((a, b) => a.at - b.at),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cases.map((c) => c.r.id + c.r.status + (c.state.vendorUpdates?.length ?? 0) + (c.state.history?.length ?? 0)).join('|'), now]);
  const today = startOfDay(now);
  const [month, setMonth] = useState(() => { const d = new Date(now); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [picked, setPicked] = useState<number>(today);
  const [hiddenKinds, setHiddenKinds] = useState<Kind[]>([]);
  const visible = events.filter((e) => !hiddenKinds.includes(e.kind));
  const byDay = new Map<number, CalEvent[]>();
  for (const e of visible) { const k = startOfDay(e.at); byDay.set(k, [...(byDay.get(k) ?? []), e]); }

  const first = new Date(month.y, month.m, 1);
  const gridStart = new Date(month.y, month.m, 1 - first.getDay()).getTime();
  const days = Array.from({ length: 42 }, (_, i) => startOfDay(gridStart + i * DAY_MS + 3_600_000 * 2));
  const shift = (n: number) => setMonth(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const goToday = () => { const d = new Date(now); setMonth({ y: d.getFullYear(), m: d.getMonth() }); setPicked(today); };
  const pickedEvents = byDay.get(picked) ?? [];
  const label = (s: FollowUp) => s.state === 'paused' ? 'Paused' : s.kind === 'check-evidence' || s.at <= now ? 'Today' : day(iso(s.at));
  const groups = [...new Set(list.map(label))].map((d) => ({ d, items: list.filter((s) => label(s) === d) }));
  const toggleKind = (k: Kind) => setHiddenKinds((h) => (h.includes(k) ? h.filter((x) => x !== k) : [...h, k]));

  return (
    <div className="v4-rc v4-inbox v4-cal">
      <header className="rc-head cal-head">
        <h2>Calendar</h2>
        <span className="ink-3">{events.length} event{events.length === 1 ? '' : 's'} · {list.length} suggested</span>
        <ul className="cal-legend" aria-label="Key">
          {KINDS.map(({ kind, label: l }) => (
            <li key={kind}>
              <button type="button" className="cal-key" data-kind={kind} aria-pressed={!hiddenKinds.includes(kind)} onClick={() => toggleKind(kind)} title={`Show or hide: ${l}`}>
                <span className="cal-sw" data-kind={kind} aria-hidden="true" />{l}
              </button>
            </li>
          ))}
        </ul>
      </header>
      <p className="ib-note">Every date on your recovery cases, coloured by what happened. Click a day to see its events, or a colour in the key to hide that kind. Follow-up dates are suggestions: Reclaim never sends one on its own.</p>

      <section className="cal" aria-label={`${MONTH_NAMES[month.m]} ${month.y}`}>
        <div className="cal-bar">
          <b className="cal-title">{MONTH_NAMES[month.m]} {month.y}</b>
          <span className="cal-nav">
            <button type="button" className="btn ghost" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
            <button type="button" className="btn" onClick={goToday}>Today</button>
            <button type="button" className="btn ghost" onClick={() => shift(1)} aria-label="Next month">›</button>
          </span>
        </div>
        <div className="cal-grid" role="grid">
          {WEEKDAYS.map((w) => <span key={w} className="cal-wd" role="columnheader">{w}</span>)}
          {days.map((d) => {
            const items = byDay.get(d) ?? [];
            const date = new Date(d);
            const out = date.getMonth() !== month.m;
            return (
              <button key={d} type="button" role="gridcell" className={`cal-day${out ? ' out' : ''}${d === today ? ' today' : ''}${d === picked ? ' picked' : ''}`}
                aria-label={`${MONTH_NAMES[date.getMonth()]} ${date.getDate()}${items.length ? `, ${items.length} event${items.length === 1 ? '' : 's'}` : ''}`}
                onClick={() => setPicked(d)}>
                <span className="cal-n">{date.getDate()}</span>
                <span className="cal-evs">
                  {items.slice(0, 3).map((e, i) => (
                    <span key={i} className="cal-ev" data-kind={e.kind} title={`${KIND_LABEL[e.kind]} · ${e.c.vendor}`}>{e.c.vendor.split(/\s+/)[0]}</span>
                  ))}
                  {items.length > 3 && <span className="cal-more">+{items.length - 3} more</span>}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="ib-thread cal-dayview" aria-label={`Events on ${day(iso(picked))}`}>
        <header className="ib-thead"><b>{picked === today ? 'Today' : day(iso(picked))}</b><span className="ink-3">{pickedEvents.length ? `${pickedEvents.length} event${pickedEvents.length === 1 ? '' : 's'}` : 'Nothing on this day'}</span></header>
        {pickedEvents.length > 0 && (
          <ul className="ib-list">
            {pickedEvents.map((e, i) => (
              <li key={i}>
                <a className="ib-row" href={`#/recoveries/${e.c.r.id}`}>
                  <span className="cal-pill" data-kind={e.kind}>{KIND_LABEL[e.kind]}</span>
                  <span className="ib-main"><b>{e.c.vendor}</b><span className="ib-sub ink-3">{e.text}</span></span>
                  <span className="ib-date ink-3">{e.c.r.status}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <h3 className="cal-subhead">Suggested follow-ups</h3>
      {list.length === 0 ? <p className="rc-empty">Nothing to follow up. Suggestions appear once an approved request has gone out.</p> : groups.map(({ d, items }) => (
        <section key={d} className="ib-thread" aria-label={`${d}, ${items.length}`}>
          <header className="ib-thead"><b>{d}</b><span className="ink-3">{items.length}</span></header>
          <ul className="ib-list">
            {items.map((s) => (
              <li key={s.recoveryId}>
                <a className="ib-row" href={`#/recoveries/${s.recoveryId}`}>
                  <span className="ib-dir" data-state={s.state} data-kind={s.kind}>{s.kind === 'check-evidence' ? 'Check evidence' : s.state === 'paused' ? 'Paused' : 'Suggested'}</span>
                  <span className="ib-main"><b>{s.vendor}</b><span className="ib-sub ink-3">{s.line}</span></span>
                  <span className="ib-date ink-3">{s.state === 'paused' ? `since ${day(iso(s.at))}` : s.at < now && s.kind === 'follow-up' ? `due ${day(iso(s.at))}` : ''}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
