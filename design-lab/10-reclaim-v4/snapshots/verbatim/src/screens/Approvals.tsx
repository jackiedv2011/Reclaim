// #/approvals  Dana's view of the requests waiting on Marco (D10), V4 in Ramp's language: the list is Ramp's approvals
// table (ramp/29: big title, underline tabs, vendor/submitter rows with a suggested-action chip, a status chip, the next
// approver and an outlined action, with Ramp's warm filter band, row checkboxes and kebabs), and a request (?id=) opens as
// Ramp's approver page (ramp/39), shown exactly as Marco sees it, with Ramp's sticky footer and button system carrying
// Dana's actions: Preview Marco's page (outlined) and Nudge (the green primary, once a day). Esc returns to the list.
import { useState } from 'react';
import { ApprovalSummary } from '../components/ApprovalSummary';
import { EmailDraft } from '../components/EmailDraft';
import { StatusGlyph } from '../components/StatusGlyph';
import { VerdictWord } from '../components/VerdictWord';
import { Amount } from '../components/primitives';
import { clockAt, nextBusinessMorning } from '../data/recoveries-extra';
import { approvals, draftById, findingById, people, recoveryById, vendorById, type Draft, type Recovery, type Status } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useStore } from '../store';
import { RI } from '../v4/recoveries/icons';
import { actions, approvalRows, bodyOf, liveOf, useRecoveryState, type ApprovalRow } from './recoveryStore';
import '../styles/v4-recoveries.css';

type Decided = { id: string; rec: Recovery; state: 'approved' | 'rejected'; on: string; draft: Draft; sendAt?: number };

export function Approvals() {
  const s = useRecoveryState();
  const { route, showToast, recoveries } = useStore();
  const tab = route.query.get('tab') === 'decided' ? 'decided' : 'waiting';
  const live = approvalRows(s, recoveries);
  const waiting = live.filter((a) => a.state === 'waiting');
  const decided: Decided[] = [
    ...live.filter((a) => a.state !== 'waiting').map((a) => ({ id: a.id, rec: a.rec, state: a.state as Decided['state'], on: '2026-11-27', draft: a.draft, sendAt: a.sendAt })),
    ...approvals.filter((a) => a.state === 'approved').map((a) => ({ id: a.id, rec: recoveryById(a.recoveryId)!, state: 'approved' as const, on: a.decidedAt!, draft: draftById(a.draftId)! })),
  ];
  const href = (t: string, id?: string) => `#/approvals?tab=${t}${id ? `&id=${id}` : ''}`;
  const sel = route.query.get('id');
  const current = waiting.find((a) => a.id === sel);
  const done = decided.find((a) => a.id === sel);
  const nudge = (a: ApprovalRow) => showToast({ message: 'Nudged Marco · you can nudge again tomorrow', undo: actions.nudge(a.recoveryId) });
  useEscape(() => navigate(href(tab)), !!(current || done));

  if (current || done) {
    return (
      <div className="v4-ap rp-desk">
        <div className="rp-pbody">
          {current && <ApprovalSummary row={current} body={bodyOf(s, current.draft)} status={liveOf(s, current.recoveryId).status} emailOpen={false}
            options={<a className="rp-options ul" href={`#/recoveries/${current.recoveryId}`}>Open recovery</a>} />}
          {done && <DecidedDetail d={done} reason={s.rejectReason[done.rec.id]} status={liveOf(s, done.rec.id).status} body={bodyOf(s, done.draft)} />}
        </div>
        {current && (
          <footer className="rp-foot">
            <span className="sp" />
            <a className="rp-btn" href={`#/approve/${current.id}`} title={`Marco approves here; it then sends from ${people.dana.email}`}><RI n="eye" />Preview Marco’s page</a>
            <button type="button" className="rp-btn approve" disabled={!!s.nudged[current.recoveryId]} onClick={() => nudge(current)}>
              <RI n="bell" />{s.nudged[current.recoveryId] ? 'Nudged today' : 'Nudge Marco'}
            </button>
          </footer>
        )}
      </div>
    );
  }

  return <List tab={tab} waiting={waiting} decided={decided} nudge={nudge} href={href} />;
}

/** Check results (waiting) or decisions (decided): Ramp's segmented status chips beside the search. */
const CHIPS = { waiting: ['Holds up', 'Doubtful', 'Can’t tell'], decided: ['Approved', 'Rejected'] } as const;

type ListProps = {
  tab: 'waiting' | 'decided'; waiting: ApprovalRow[]; decided: Decided[];
  nudge: (a: ApprovalRow) => void; href: (t: string, id?: string) => string;
};

function List({ tab, waiting, decided, nudge, href }: ListProps) {
  const s = useRecoveryState();
  const [q, setQ] = useState('');
  const [chips, setChips] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [kebab, setKebab] = useState<string | null>(null);
  useEscape(() => setKebab(null), kebab !== null);
  const match = (r: Recovery) => !q.trim() || `${vendorById(r.vendorId).name} ${r.title}`.toLowerCase().includes(q.trim().toLowerCase());
  const verdictOf = (r: Recovery) => findingById(r.findingId)!.verdict.word.replace("'", '’');
  const w = waiting.filter((a) => match(a.rec) && (!chips.length || chips.includes(verdictOf(a.rec))));
  const d = decided.filter((x) => match(x.rec) && (!chips.length || chips.includes(x.state === 'approved' ? 'Approved' : 'Rejected')));
  const rows = tab === 'waiting' ? w : d;
  const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const pick = (id: string) => (
    <span role="cell" className="rp-cb" onClick={(e) => e.stopPropagation()}>
      <input type="checkbox" checked={picked.includes(id)} onChange={() => setPicked(toggle(picked, id))} aria-label="Select request" />
    </span>
  );
  const menu = (id: string, items: { label: string; href: string }[]) => (
    <span role="cell" className="rp-keb menu-anchor" onClick={(e) => e.stopPropagation()}>
      <button type="button" aria-label="More" aria-haspopup="menu" aria-expanded={kebab === id} onClick={() => setKebab(kebab === id ? null : id)}><RI n="kebab" /></button>
      {kebab === id && <div className="menu down rp-kmenu" role="menu">{items.map((i) => <a key={i.label} role="menuitem" href={i.href}>{i.label}</a>)}</div>}
    </span>
  );
  const ids = rows.map((x) => x.id);
  return (
    <div className="v4-ap rp-listpage">
      <h1 className="rp-ptitle">Approvals</h1>
      <nav className="rp-ptabs">
        <a href={href('waiting')} className={tab === 'waiting' ? 'on' : ''} aria-current={tab === 'waiting' ? 'page' : undefined}>Waiting on {people.marco.name}<span className="ct">{waiting.length}</span></a>
        <a href={href('decided')} className={tab === 'decided' ? 'on' : ''} aria-current={tab === 'decided' ? 'page' : undefined}>Decided<span className="ct">{decided.length}</span></a>
      </nav>

      <div className="rp-band">
        <label className="rp-search"><RI n="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search vendor or bill" aria-label="Search vendor or bill" /></label>
        <span className="rp-seg" role="group" aria-label={tab === 'waiting' ? 'Check result' : 'Decision'}>
          <span className="lk"><RI n="lock" />{tab === 'waiting' ? 'Check' : 'Decision'}</span>
          {CHIPS[tab].map((c) => <button key={c} type="button" aria-pressed={chips.includes(c)} className={chips.includes(c) ? 'on' : ''} onClick={() => setChips(toggle(chips, c))}>{c}</button>)}
        </span>
      </div>

      <div className="rp-table" role="table" aria-label={tab === 'waiting' ? 'Requests waiting on Marco' : 'Decided requests'}>
        <div className="rp-tr rp-th" role="row">
          <span role="columnheader" className="rp-cb"><input type="checkbox" aria-label="Select all" checked={ids.length > 0 && ids.every((i) => picked.includes(i))}
            onChange={(e) => setPicked(e.target.checked ? ids : [])} /></span>
          <span role="columnheader">Vendor / requester</span><span role="columnheader">Check result</span>
          <span role="columnheader">Status</span><span role="columnheader">Next approver</span>
          <span role="columnheader" className="r">Amount</span><span role="columnheader">Actions</span><span role="columnheader" />
        </div>
        {tab === 'waiting' && w.map((a) => {
          const v = vendorById(a.rec.vendorId);
          const f = findingById(a.rec.findingId)!;
          const open = () => navigate(href('waiting', a.id));
          return (
            <div key={a.id} className="rp-tr" role="row" tabIndex={0} aria-label={`${v.name}, ${a.rec.title}`} onClick={open}
              onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) open(); }}>
              {pick(a.id)}
              <span role="cell" className="rp-who"><span className="rp-logo sm">{v.initials}</span>
                <span><b>{v.name}</b><span className="sub">{people.dana.full} · {day(a.askedOn)}</span></span></span>
              <span role="cell"><span className={`rp-chip ${f.verdict.word === 'Holds up' ? 'ok' : ''}`}><VerdictWord word={f.verdict.word} unconfirmed={false} /></span></span>
              <span role="cell"><span className="rp-chip grey"><RI n="status" />{a.days ? `Waiting ${a.days} days` : 'Asked today'}</span></span>
              <span role="cell" className="rp-next">Needs {people.marco.name}’s approval</span>
              <span role="cell" className="r rp-amt"><Amount cents={a.rec.requested} /></span>
              <span role="cell" className="rp-act">
                <button type="button" className="rp-btn ok" disabled={!!s.nudged[a.recoveryId]} onClick={(e) => { e.stopPropagation(); nudge(a); }}>
                  {s.nudged[a.recoveryId] ? 'Nudged today' : 'Nudge'}
                </button>
              </span>
              {menu(a.id, [{ label: 'Open recovery', href: `#/recoveries/${a.recoveryId}` }, { label: 'Preview Marco’s page', href: `#/approve/${a.id}` }])}
            </div>
          );
        })}
        {tab === 'decided' && d.map((x) => {
          const v = vendorById(x.rec.vendorId);
          const open = () => navigate(href('decided', x.id));
          return (
            <div key={x.id} className="rp-tr" role="row" tabIndex={0} aria-label={`${v.name}, ${x.rec.title}`} onClick={open}
              onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) open(); }}>
              {pick(x.id)}
              <span role="cell" className="rp-who"><span className="rp-logo sm">{v.initials}</span>
                <span><b>{v.name}</b><span className="sub">{people.dana.full} · {x.rec.title}</span></span></span>
              <span role="cell"><span className={`rp-chip ${x.state === 'approved' ? 'ok' : 'bad'}`}>{x.state === 'approved' ? 'Approved' : 'Rejected'}</span></span>
              <span role="cell"><span className="rp-chip grey"><StatusGlyph status={liveOf(s, x.rec.id).status} /></span></span>
              <span role="cell" className="rp-next done">{people.marco.full} · {x.sendAt ? `sending ${clockAt(x.sendAt)}` : day(x.on)}</span>
              <span role="cell" className="r rp-amt"><Amount cents={x.rec.requested} /></span>
              <span role="cell" className="rp-act"><a className="rp-btn ok" href={`#/recoveries/${x.rec.id}`} onClick={(e) => e.stopPropagation()}>Open recovery</a></span>
              {menu(x.id, [{ label: 'Open recovery', href: `#/recoveries/${x.rec.id}` }])}
            </div>
          );
        })}
        {!rows.length && <p className="rp-empty">{q || chips.length ? 'No requests match.' : tab === 'waiting' ? 'Nothing is waiting on Marco.' : 'Marco has not decided any requests yet.'}</p>}
      </div>
      <p className="rp-tfoot">{picked.filter((i) => ids.includes(i)).length ? `${picked.filter((i) => ids.includes(i)).length} selected · ` : ''}{rows.length === 1 ? '1 request' : `${rows.length} requests`}</p>
    </div>
  );
}

function DecidedDetail({ d, reason, status, body }: { d: Decided; reason?: string; status: Status; body: string[] }) {
  const r = d.rec;
  const v = vendorById(r.vendorId);
  // During the undo window nothing has left yet (M3).
  const went = d.sendAt ? `It is sending from ${people.dana.email} at ${clockAt(d.sendAt)}.`
    : status === 'Approved' ? `It sends ${nextBusinessMorning} from ${people.dana.email}.` : `It went out from ${people.dana.email}.`;
  return (
    <div className="rp-sum">
      <span className="rp-logo" aria-hidden="true">{v.initials}</span>
      <p className="rp-eyebrow"><Amount cents={r.requested} /> for {v.name}</p>
      <h1 className="rp-title">{r.title}</h1>
      <div className="rp-meta">
        <p className="rp-req">{d.state === 'approved' ? 'Approved' : 'Rejected'} {day(d.on)} by <span className="ul">{people.marco.full}</span></p>
        <a className="rp-options ul" href={`#/recoveries/${r.id}`}>Open recovery</a>
      </div>
      <section className="rp-rec">
        <h2>{d.state === 'approved' ? 'Approved' : 'Rejected'}</h2>
        <p>{d.state === 'approved'
          ? `Marco approved the request to ${v.name} on ${day(d.on)}. ${went}`
          : `Marco rejected the request to ${v.name}: “${(reason ?? '').replace('…', '')}”. Nothing was sent.`}</p>
        <p className="rp-st"><StatusGlyph status={status} /></p>
      </section>
      <section className="rp-sec">
        <h2><span className="h2in">{d.state === 'approved' ? 'The email he approved' : 'The email he rejected'}</span></h2>
        <EmailDraft draft={d.draft} body={body} variant="ramp" />
      </section>
    </div>
  );
}
