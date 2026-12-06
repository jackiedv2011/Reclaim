// #/inbox (?tab=calendar)  Recoveries › Messages and Calendar (demo simplification, 2026-12-06).
// Messages: one conversation per recovery case in this workspace, the request and every reply together, each line saying
// how it went out (a simulated sample send, Gmail's receipt, or recorded by hand), with an Open case link. Not a general
// email client. On a sample case (recoverySimulated) that is waiting on the vendor, "Simulate vendor reply" records a
// fictional acknowledgement through the case's own vendor-update handler: no money, no status or approval change.
// Calendar: suggested follow-ups (data/followups.ts) grouped by day. Suggestions only; Reclaim never sends on its own.
import type { CaseState } from '@/ledger/caseState';
import { threadOf } from '../data/recoveries-extra';
import { findingById, vendorById, type Recovery, type VerdictWord } from '../data/sample';
import { followUpCaseOf, suggestFollowUps, type FollowUp } from '../data/followups';
import { day } from '../format';
import { useHost, useStore } from '../store';
import { iso } from '../data/live';
import '../styles/recoveries.css';

export const SIMULATED_REPLY = 'We received your request and are checking the invoice.';

type Case = { r: Recovery; state: CaseState; vendor: string; strength: VerdictWord };

export function Inbox({ now = Date.now() }: { now?: number }) {
  const host = useHost();
  const { route, recoveries } = useStore();
  const tab = route.query.get('tab') === 'calendar' ? 'calendar' : 'messages';

  const cases: Case[] = recoveries.flatMap((r) => {
    const p = host.caseProps(r.findingId);
    const f = findingById(r.findingId);
    return p && f ? [{ r, state: p.state, vendor: vendorById(r.vendorId).name, strength: f.verdict.word }] : [];
  });

  return tab === 'calendar' ? <Calendar cases={cases} now={now} /> : <Messages cases={cases} now={now} />;
}

function Messages({ cases, now }: { cases: Case[]; now: number }) {
  const host = useHost();
  const threads = cases.map((c) => ({ c, msgs: threadOf(c.vendor, c.state, c.r.currency) })).filter((t) => t.msgs.length > 0)
    .sort((a, b) => b.msgs[b.msgs.length - 1].at - a.msgs[a.msgs.length - 1].at);
  return (
    <div className="v4-rc v4-inbox">
      <header className="rc-head"><h2>Messages</h2><span className="ink-3">{threads.length} conversation{threads.length === 1 ? '' : 's'}</span></header>
      <p className="ib-note">The conversation on each recovery: the request and the vendor’s replies. Sample sends are simulated and reach no one.</p>
      {threads.length === 0 ? <p className="rc-empty">No messages yet. A conversation starts once an approved request is sent.</p> : threads.map(({ c, msgs }) => {
        const simulated = !!c.state.recoverySimulated;
        const p = host.caseProps(c.r.findingId);
        // Once per case: after any vendor reply is on record the button goes, so a second click cannot stack replies.
        const replied = (c.state.vendorUpdates ?? []).some((u) => u.status !== 'followed_up' && u.status !== 'no_response');
        const canSimulate = simulated && !replied && host.canWrite !== false && c.state.recoveryStage === 'requested' && c.r.status === 'With vendor' && !!p;
        return (
          <section key={c.r.id} className="ib-thread" aria-label={`Conversation with ${c.vendor}`}>
            <header className="ib-thead">
              <b>{c.vendor}</b><span className="ink-3">{c.r.status}</span>
              {simulated && <span className="ib-tag">Simulated</span>}
              <a className="ib-open" href={`#/recoveries/${c.r.id}`}>Open case</a>
            </header>
            <ul className="ib-list">
              {msgs.map((m) => (
                <li key={`${m.at}-${m.dir}-${m.subject}`} className="ib-row ib-msg">
                  <span className="ib-dir" data-dir={m.dir}>{m.dir === 'in' ? 'Received' : 'Sent'}</span>
                  <span className="ib-main">
                    <span className="ib-subj">{m.subject || 'Request'}</span>
                    {m.body[0] && m.dir === 'in' && <span className="ib-sub">{m.body[0]}</span>}
                    {m.note && <span className="ib-sub ink-3">{m.note}</span>}
                  </span>
                  <span className="ib-date ink-3">{day(m.date)}</span>
                </li>
              ))}
            </ul>
            {canSimulate && (
              <button type="button" className="btn ib-sim" onClick={() => p!.onVendorUpdate(c.r.findingId, { at: now, status: 'acknowledged', note: `Simulated vendor reply (sample data). ${SIMULATED_REPLY}` })}>
                Simulate vendor reply
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Calendar({ cases, now }: { cases: Case[]; now: number }) {
  const list = suggestFollowUps(cases.map((c) => followUpCaseOf({ recoveryId: c.r.id, vendor: c.vendor, strength: c.strength, status: c.r.status }, c.state)), now);
  const label = (s: FollowUp) => s.state === 'paused' ? 'Paused' : s.kind === 'check-evidence' || s.at <= now ? 'Today' : day(iso(s.at));
  const days = [...new Set(list.map(label))].map((d) => ({ d, items: list.filter((s) => label(s) === d) }));
  return (
    <div className="v4-rc v4-inbox">
      <header className="rc-head"><h2>Calendar</h2><span className="ink-3">{list.length} suggested</span></header>
      <p className="ib-note">Suggested follow-ups. Reclaim never sends one on its own: open the case to decide. Stronger signals come up
        7 days after the last message, others after 14; weak signals get an evidence check instead of vendor outreach.</p>
      {list.length === 0 ? <p className="rc-empty">Nothing to follow up. Suggestions appear once an approved request has gone out.</p> : days.map(({ d, items }) => (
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
