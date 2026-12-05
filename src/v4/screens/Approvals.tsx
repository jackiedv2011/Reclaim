// #/approvals  Dana's view of the requests waiting on Marco (D10), V4: Ramp's layouts drawn with the system. The list is
// Ramp's approvals table (ramp/29: title, pill tabs, the filter band in --sunken with a search and check-result chips,
// then a `.table` at 50: vendor/submitter, check result, status tag, the next approver, amount, an action and a kebab,
// with row checkboxes and select-all). A request (?id=) opens as Ramp's approver page (ramp/39), shown exactly as Marco
// sees it, with Ramp's sticky footer carrying Dana's actions: Preview Marco's page and Nudge (the primary, once a day).
// Esc returns to the list.
import { useState } from 'react';
import { ApprovalSummary } from '../components/ApprovalSummary';
import { EmailDraft } from '../components/EmailDraft';
import { Icon } from '../components/Icon';
import { StatusGlyph } from '../components/StatusGlyph';
import { VerdictWord } from '../components/VerdictWord';
import { Amount, Avatar, Button, Chip, IconButton, Tabs, Tag, vendorHue } from '../components/primitives';
import { clockAt, nextBusinessMorning } from '../data/recoveries-extra';
import { approvals, draftById, findingById, people, recoveryById, vendorById, type Draft, type Recovery, type Status } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useStore } from '../store';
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
        <div className="ap-body">
          {current && <ApprovalSummary row={current} body={bodyOf(s, current.draft)} status={liveOf(s, current.recoveryId).status} emailOpen={false}
            options={<a className="link" href={`#/recoveries/${current.recoveryId}`}>Open recovery</a>} />}
          {done && <DecidedDetail d={done} reason={s.rejectReason[done.rec.id]} status={liveOf(s, done.rec.id).status} body={bodyOf(s, done.draft)} />}
        </div>
        {current && (
          <footer className="rp-foot">
            <span className="sp" />
            <a className="btn" href={`#/approve/${current.id}`} title={`Marco approves here; it then sends from ${people.preparer.email}`}><Icon name="eye" />Preview Marco’s page</a>
            <Button kind="primary" disabled={!!s.nudged[current.recoveryId]} onClick={() => nudge(current)}>
              <Icon name="bell" />{s.nudged[current.recoveryId] ? 'Nudged today' : 'Nudge Marco'}
            </Button>
          </footer>
        )}
      </div>
    );
  }

  return <List tab={tab} waiting={waiting} decided={decided} nudge={nudge} href={href} />;
}

/** Check results (waiting) or decisions (decided): filter chips beside the search. */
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
      <h1 className="ap-ptitle">Approvals</h1>
      <Tabs className="ap-ptabs" label="Approvals" current={tab} items={[
        { id: 'waiting', label: `Waiting on ${people.approver.name}`, count: waiting.length, href: href('waiting') },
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

      <table className="table ap-table" aria-label={tab === 'waiting' ? 'Requests waiting on Marco' : 'Decided requests'}>
        <thead>
          <tr>
            <th className="ap-cb"><input type="checkbox" aria-label="Select all" checked={ids.length > 0 && ids.every((i) => picked.includes(i))}
              onChange={(e) => setPicked(e.target.checked ? ids : [])} /></th>
            <th>Vendor / requester</th><th>{tab === 'waiting' ? 'Check result' : 'Decision'}</th><th>Status</th><th>Next approver</th>
            <th className="r">Amount</th><th>Actions</th><th className="ap-keb" aria-label="More" />
          </tr>
        </thead>
        <tbody>
          {tab === 'waiting' && w.map((a) => {
            const f = findingById(a.rec.findingId)!;
            return (
              <tr key={a.id} aria-label={`${vendorById(a.rec.vendorId).name}, ${a.rec.title}`} {...keys(() => navigate(href('waiting', a.id)))}>
                {pick(a.id)}
                {who(a.rec, `${people.preparer.full} · ${day(a.askedOn)}`)}
                <td><VerdictWord word={f.verdict.word} unconfirmed={false} /></td>
                <td><span className="status-line"><StatusGlyph status={liveOf(s, a.recoveryId).status} />{a.days ? `waiting ${a.days} days` : 'asked today'}</span></td>
                <td>Needs {people.approver.name}’s approval</td>
                <td className="r"><Amount cents={a.rec.requested} /></td>
                <td className="ap-act">
                  <Button disabled={!!s.nudged[a.recoveryId]} onClick={(e) => { e.stopPropagation(); nudge(a); }}>
                    {s.nudged[a.recoveryId] ? 'Nudged today' : 'Nudge'}
                  </Button>
                </td>
                {menu(a.id, [{ label: 'Open recovery', href: `#/recoveries/${a.recoveryId}` }, { label: 'Preview Marco’s page', href: `#/approve/${a.id}` }])}
              </tr>
            );
          })}
          {tab === 'decided' && d.map((x) => (
            <tr key={x.id} aria-label={`${vendorById(x.rec.vendorId).name}, ${x.rec.title}`} {...keys(() => navigate(href('decided', x.id)))}>
              {pick(x.id)}
              {who(x.rec, `${people.preparer.full} · ${x.rec.title}`)}
              <td>{x.state === 'approved' ? <Tag tone="positive">Approved</Tag> : <Tag tone="risk">Rejected</Tag>}</td>
              <td><StatusGlyph status={liveOf(s, x.rec.id).status} /></td>
              <td className="muted">{people.approver.full} · {x.sendAt ? `sending ${clockAt(x.sendAt)}` : day(x.on)}</td>
              <td className="r"><Amount cents={x.rec.requested} /></td>
              <td className="ap-act"><a className="link" href={`#/recoveries/${x.rec.id}`} onClick={(e) => e.stopPropagation()}>Open recovery</a></td>
              {menu(x.id, [{ label: 'Open recovery', href: `#/recoveries/${x.rec.id}` }])}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="ap-empty">{q || chips.length ? 'No requests match.' : tab === 'waiting' ? 'Nothing is waiting on Marco.' : 'Marco has not decided any requests yet.'}</p>}
      <p className="ap-tfoot">{nPicked ? `${nPicked} selected · ` : ''}{rows.length === 1 ? '1 request' : `${rows.length} requests`}</p>
    </div>
  );
}

function DecidedDetail({ d, reason, status, body }: { d: Decided; reason?: string; status: Status; body: string[] }) {
  const r = d.rec;
  const v = vendorById(r.vendorId);
  // During the undo window nothing has left yet (M3).
  const went = d.sendAt ? `It is sending from ${people.preparer.email} at ${clockAt(d.sendAt)}.`
    : status === 'Approved' ? `It sends ${nextBusinessMorning} from ${people.preparer.email}.` : `It went out from ${people.preparer.email}.`;
  return (
    <div className="ap-sum">
      <Avatar initials={v.initials} size="lg" hue={vendorHue(v.id)} />
      <p className="ap-eyebrow"><Amount cents={r.requested} /> for {v.name}</p>
      <h1 className="ap-title">{r.title}</h1>
      <div className="ap-meta">
        <p className="ink-3">{d.state === 'approved' ? 'Approved' : 'Rejected'} {day(d.on)} by {people.approver.full}</p>
        <a className="link" href={`#/recoveries/${r.id}`}>Open recovery</a>
      </div>
      <section className="card ap-rec">
        <h2 className="card-title">{d.state === 'approved' ? 'Approved' : 'Rejected'}</h2>
        <p>{d.state === 'approved'
          ? `Marco approved the request to ${v.name} on ${day(d.on)}. ${went}`
          : `Marco rejected the request to ${v.name}: “${(reason ?? '').replace('…', '')}”. Nothing was sent.`}</p>
        <p><StatusGlyph status={status} /></p>
      </section>
      <section className="ap-sec">
        <h2><span className="h2in">{d.state === 'approved' ? 'The email he approved' : 'The email he rejected'}</span></h2>
        <EmailDraft draft={d.draft} body={body} />
      </section>
    </div>
  );
}
