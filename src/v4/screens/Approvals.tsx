// #/approvals  Requests sent for approval (D10), V4: Ramp's layouts drawn with the system. The list is Ramp's approvals
// table (ramp/29: title, pill tabs, the filter band in --sunken with a search and check-result chips, then a `.table` at
// 50: vendor/submitter, check result, status tag, the next step, amount, an action and a kebab, with row checkboxes and
// select-all). A request (?id=) opens as Ramp's approver page (ramp/39) with Ramp's sticky footer carrying the live
// decision: Approve and Send back for an account that can approve, Take it back for the person who sent it.
// Rows and decisions are the live cases' (approvalRows, decisionFor); Esc returns to the list.
import { useState } from 'react';
import { ApprovalSummary } from '../components/ApprovalSummary';
import { EmailDraft } from '../components/EmailDraft';
import { Icon } from '../components/Icon';
import { StatusGlyph } from '../components/StatusGlyph';
import { VerdictWord } from '../components/VerdictWord';
import { Amount, Avatar, Chip, IconButton, Tabs, Tag, vendorHue } from '../components/primitives';
import { approverName, decisionFor } from '../data/recoveries-extra';
import { findingById, vendorById, type Recovery } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useHost, useStore } from '../store';
import { DecideActions } from './recoveries/DecideActions';
import { approvalRows, useRecoveryState, type ApprovalRow } from './recoveryStore';
import '../styles/v4-recoveries.css';

export function Approvals() {
  const s = useRecoveryState();
  const host = useHost();
  const { route, recoveries } = useStore();
  const tab = route.query.get('tab') === 'decided' ? 'decided' : 'waiting';
  const rows = approvalRows(s, recoveries, (fid) => host.caseProps(fid)?.state);
  const waiting = rows.filter((a) => a.state === 'waiting');
  const decided = rows.filter((a) => a.state !== 'waiting');
  const href = (t: string, id?: string) => `#/approvals?tab=${t}${id ? `&id=${id}` : ''}`;
  const sel = route.query.get('id');
  const current = rows.find((a) => a.id === sel);
  useEscape(() => navigate(href(tab)), !!current);

  if (current) {
    const d = current.state === 'waiting' ? decisionFor(host.caseProps(current.findingId)) : null;
    return (
      <div className="v4-ap rp-desk">
        <div className="ap-body">
          {current.state === 'waiting'
            ? <ApprovalSummary row={current} emailOpen={false} options={<a className="link" href={`#/recoveries/${current.recoveryId}`}>Open recovery</a>} />
            : <DecidedDetail d={current} />}
        </div>
        {d && (
          <footer className="rp-foot">
            <span className="sp" />
            <DecideActions d={d} />
          </footer>
        )}
      </div>
    );
  }

  return <List tab={tab} waiting={waiting} decided={decided} href={href} />;
}

/** Check results (waiting) or decisions (decided): filter chips beside the search. */
const CHIPS = { waiting: ['Stronger signal', 'Needs more evidence', 'Weak signal'], decided: ['Approved', 'Sent back'] } as const;

type ListProps = { tab: 'waiting' | 'decided'; waiting: ApprovalRow[]; decided: ApprovalRow[]; href: (t: string, id?: string) => string };

function List({ tab, waiting, decided, href }: ListProps) {
  const host = useHost();
  const [q, setQ] = useState('');
  const [chips, setChips] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [kebab, setKebab] = useState<string | null>(null);
  useEscape(() => setKebab(null), kebab !== null);
  const match = (r: Recovery) => !q.trim() || `${vendorById(r.vendorId).name} ${r.title}`.toLowerCase().includes(q.trim().toLowerCase());
  const verdictOf = (r: Recovery) => findingById(r.findingId)!.verdict.word;
  const w = waiting.filter((a) => match(a.rec) && (!chips.length || chips.includes(verdictOf(a.rec))));
  const d = decided.filter((x) => match(x.rec) && (!chips.length || chips.includes(x.state === 'approved' ? 'Approved' : 'Sent back')));
  const rows = tab === 'waiting' ? w : d;
  const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const pick = (id: string) => (
    <td className="ap-cb" onClick={(e) => e.stopPropagation()}>
      <input type="checkbox" checked={picked.includes(id)} onChange={() => setPicked(toggle(picked, id))} aria-label="Select request" />
    </td>
  );
  const menu = (id: string, items: { label: string; href: string }[]) => (
    <td className="ap-keb" onClick={(e) => e.stopPropagation()}>
      <span className="menu-anchor">
        <IconButton icon="kebab" label="More" aria-haspopup="menu" aria-expanded={kebab === id} onClick={() => setKebab(kebab === id ? null : id)} />
        {kebab === id && <div className="menu down ap-kmenu" role="menu">
          {items.map((i) => <button key={i.label} type="button" role="menuitem" onClick={() => navigate(i.href)}>{i.label}</button>)}
        </div>}
      </span>
    </td>
  );
  const who = (r: Recovery, sub: string) => {
    const v = vendorById(r.vendorId);
    return <td><span className="ap-who"><Avatar initials={v.initials} hue={vendorHue(v.id)} /><span><b>{v.name}</b><span className="sub">{sub}</span></span></span></td>;
  };
  const keys = (open: () => void) => ({ tabIndex: 0, onClick: open, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' && e.target === e.currentTarget) open(); } });
  const ids = rows.map((x) => x.id);
  const nPicked = picked.filter((i) => ids.includes(i)).length;
  return (
    <div className="v4-ap ap-listpage">
      <h2 className="ap-ptitle">Approvals</h2>
      <Tabs className="ap-ptabs" label="Approvals" current={tab} items={[
        { id: 'waiting', label: 'Waiting for approval', count: waiting.length, href: href('waiting') },
        { id: 'decided', label: 'Decided', count: decided.length, href: href('decided') },
      ]} />

      <div className="ap-band">
        <label className="chip ap-search"><Icon name="search" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search vendor or bill" aria-label="Search vendor or bill" /></label>
        <span className="ap-seg" role="group" aria-label={tab === 'waiting' ? 'Check result' : 'Decision'}>
          <span className="ink-3">{tab === 'waiting' ? 'Check' : 'Decision'}</span>
          {CHIPS[tab].map((c) => <Chip key={c} caret={false} on={chips.includes(c)} onClick={() => setChips(toggle(chips, c))}>{c}</Chip>)}
        </span>
      </div>

      <table className="table ap-table" aria-label={tab === 'waiting' ? 'Requests waiting for approval' : 'Decided requests'}>
        <thead>
          <tr>
            <th className="ap-cb"><input type="checkbox" aria-label="Select all" checked={ids.length > 0 && ids.every((i) => picked.includes(i))}
              onChange={(e) => setPicked(e.target.checked ? ids : [])} /></th>
            <th>Vendor / requester</th><th>{tab === 'waiting' ? 'Check result' : 'Decision'}</th><th>Status</th><th>{tab === 'waiting' ? 'Next' : 'Decided'}</th>
            <th className="r">Amount</th><th>Actions</th><th className="ap-keb" aria-label="More" />
          </tr>
        </thead>
        <tbody>
          {tab === 'waiting' && w.map((a) => {
            const f = findingById(a.rec.findingId)!;
            return (
              <tr key={a.id} aria-label={`${vendorById(a.rec.vendorId).name}, ${a.rec.title}`} {...keys(() => navigate(href('waiting', a.id)))}>
                {pick(a.id)}
                {who(a.rec, `${a.by} · ${day(a.askedOn)}`)}
                <td><VerdictWord word={f.verdict.word} unconfirmed={false} /></td>
                <td><span className="status-line"><StatusGlyph status={a.status} />{a.days ? `waiting ${a.days} days` : 'asked today'}</span></td>
                {/* Yours when you may approve it (Q25); the preparer sees who it waits on. */}
                <td>{(() => { const dec = decisionFor(host.caseProps(a.findingId)); return dec?.canApprove ? 'Needs your approval' : dec?.mine ? `Waiting on ${approverName()}` : `Needs ${approverName()}’s approval`; })()}</td>
                <td className="r"><Amount cents={a.rec.requested} currency={a.rec.currency} /></td>
                <td className="ap-act"><a className="link" href={href('waiting', a.id)} onClick={(e) => e.stopPropagation()}>Review</a></td>
                {menu(a.id, [{ label: 'Open recovery', href: `#/recoveries/${a.recoveryId}` }, { label: 'Open the approval page', href: `#/approve/${a.id}` }])}
              </tr>
            );
          })}
          {tab === 'decided' && d.map((x) => (
            <tr key={x.id} aria-label={`${vendorById(x.rec.vendorId).name}, ${x.rec.title}`} {...keys(() => navigate(href('decided', x.id)))}>
              {pick(x.id)}
              {who(x.rec, x.rec.title)}
              <td>{x.state === 'approved' ? <Tag tone="positive">Approved</Tag> : <Tag tone="risk">Sent back</Tag>}</td>
              <td><StatusGlyph status={x.status} /></td>
              <td className="muted">{x.decidedBy ? `${x.decidedBy} · ` : ''}{x.decidedOn ? day(x.decidedOn) : ''}</td>
              <td className="r"><Amount cents={x.rec.requested} currency={x.rec.currency} /></td>
              <td className="ap-act"><a className="link" href={`#/recoveries/${x.recoveryId}`} onClick={(e) => e.stopPropagation()}>Open recovery</a></td>
              {menu(x.id, [{ label: 'Open recovery', href: `#/recoveries/${x.recoveryId}` }])}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="ap-empty">{q || chips.length ? 'No requests match.' : tab === 'waiting' ? 'Nothing is waiting for approval.' : 'No requests have been decided yet.'}</p>}
      <p className="ap-tfoot">{nPicked ? `${nPicked} selected · ` : ''}{rows.length === 1 ? '1 request' : `${rows.length} requests`}</p>
    </div>
  );
}

/** A decided request, in the case's words: approved (and whether it has gone out), or sent back with the note. */
export function DecidedDetail({ d }: { d: ApprovalRow }) {
  const r = d.rec;
  const v = vendorById(r.vendorId);
  const when = `${d.decidedOn ? day(d.decidedOn) : ''}${d.decidedBy ? ` by ${d.decidedBy}` : ''}`;
  const simulated = useHost().caseProps(d.findingId)?.state.recoverySimulated;
  const went = d.status === 'Approved' ? 'It has not been sent yet: send it from the recovery page.'
    : simulated ? 'Sample data: the send was simulated, nothing reached the vendor.' : 'The request has gone to the vendor.';
  return (
    <div className="ap-sum">
      <Avatar initials={v.initials} size="lg" hue={vendorHue(v.id)} />
      <p className="ap-eyebrow"><Amount cents={r.requested} currency={r.currency} /> for {v.name}</p>
      <h1 className="ap-title">{r.title}</h1>
      <div className="ap-meta">
        <p className="ink-3">{d.state === 'approved' ? 'Approved' : 'Sent back'} {when}</p>
        <a className="link" href={`#/recoveries/${r.id}`}>Open recovery</a>
      </div>
      <section className="card ap-rec">
        <h2 className="card-title">{d.state === 'approved' ? 'Approved' : 'Sent back'}</h2>
        <p>{d.state === 'approved'
          ? `The request to ${v.name} was approved ${when}. ${went}`
          : `The request to ${v.name} was sent back ${when}${d.note ? `: “${d.note}”` : ''}. Nothing was sent to the vendor.`}</p>
        <p><StatusGlyph status={d.status} /></p>
      </section>
      {d.draft && (
        <section className="ap-sec">
          <h2><span className="h2in">{d.state === 'approved' ? 'The approved email' : 'The email that was sent back'}</span></h2>
          <EmailDraft draft={d.draft} body={d.draft.body} />
        </section>
      )}
    </div>
  );
}
