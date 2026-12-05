// #/approvals  Dana's view of the requests waiting on Marco (D10): a two-line list beside the selected request,
// shown exactly as Marco will see it, with Nudge (once a day) and a link to his phone page.
import { ApprovalSummary } from '../components/ApprovalSummary';
import { PageTitle, Tabs } from '../components/PageTitle';
import { StatusGlyph } from '../components/StatusGlyph';
import { Amount, Button, Monogram } from '../components/primitives';
import { EmailDraft } from '../components/EmailDraft';
import { clockAt, nextBusinessMorning } from '../data/recoveries-extra';
import { approvals, draftById, people, recoveryById, vendorById, type Draft, type Recovery, type Status } from '../data/sample';
import { day } from '../format';
import { navigate, useStore } from '../store';
import { actions, approvalRows, bodyOf, liveOf, useRecoveryState, type ApprovalRow } from './recoveryStore';
import '../styles/recoveries.css';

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
  const sel = route.query.get('id') ?? (tab === 'waiting' ? waiting[0]?.id : decided[0]?.id);
  const current = waiting.find((a) => a.id === sel);
  const done = decided.find((a) => a.id === sel);

  return (
    <div className="page">
      <div className="phead">
        <PageTitle title="Approvals" sub={`Requests waiting on ${people.marco.name}`} />
        <Tabs current={tab} tabs={[
          { id: 'waiting', label: 'Waiting', count: waiting.length, href: href('waiting') },
          { id: 'decided', label: 'Decided', count: decided.length, href: href('decided') },
        ]} />
      </div>

      <div className="ap-split">
        <ul className="ap-list" aria-label="Approval requests">
          {tab === 'waiting'
            ? waiting.map((a) => <Row key={a.id} r={a.rec} on={a.id === sel} href={href('waiting', a.id)}
                line={`Request to ${vendorById(a.rec.vendorId).short} · ${a.days ? `waiting ${a.days} days` : 'asked today'}`} />)
            : decided.map((a) => <Row key={a.id} r={a.rec} on={a.id === sel} href={href('decided', a.id)}
                line={`${a.state === 'approved' ? 'Approved' : 'Rejected'} by ${people.marco.name} · ${a.sendAt ? `sending ${clockAt(a.sendAt)}` : day(a.on)}`} />)}
          {tab === 'waiting' && !waiting.length && <li className="ap-empty">Nothing is waiting on Marco.</li>}
        </ul>

        <div className="ap-detail">
          {current && <WaitingDetail row={current} nudged={!!s.nudged[current.recoveryId]}
            onNudge={() => showToast({ message: 'Nudged Marco · you can nudge again tomorrow', undo: actions.nudge(current.recoveryId) })} body={bodyOf(s, current.draft)} />}
          {done && <DecidedDetail d={done} reason={s.rejectReason[done.rec.id]} status={liveOf(s, done.rec.id).status} body={bodyOf(s, done.draft)} />}
        </div>
      </div>
    </div>
  );
}

function Row({ r, on, href, line }: { r: Recovery; on: boolean; href: string; line: string }) {
  const v = vendorById(r.vendorId);
  return (
    <li className={on ? 'cur' : ''}>
      <a href={href} onClick={(e) => { e.preventDefault(); navigate(href, true); }} aria-current={on || undefined}>
        <Monogram initials={v.initials} />
        <span className="ap-nm">{v.name}</span>
        <Amount cents={r.requested} className="ap-amt" />
        <span className="ap-line">{line}</span>
      </a>
    </li>
  );
}

function WaitingDetail({ row, nudged, onNudge, body }: { row: ApprovalRow; nudged: boolean; onNudge: () => void; body: string[] }) {
  return (
    <>
      <div className="ap-acts">
        <span className="ink2">Marco sees this on his phone. It sends from {people.dana.email} once he approves.</span>
        <span className="sp" />
        <a className="btn text" href={`#/approve/${row.id}`}>Preview Marco’s page</a>
        <Button disabled={nudged} onClick={onNudge}>{nudged ? 'Nudged today' : 'Nudge Marco'}</Button>
      </div>
      <ApprovalSummary row={row} body={body} />
    </>
  );
}

function DecidedDetail({ d, reason, status, body }: { d: Decided; reason?: string; status: Status; body: string[] }) {
  const r = d.rec;
  const v = vendorById(r.vendorId);
  // During the undo window nothing has left yet (M3).
  const went = d.sendAt ? `It is sending from ${people.dana.email} at ${clockAt(d.sendAt)}.`
    : status === 'Approved' ? `It sends ${nextBusinessMorning} from ${people.dana.email}.` : `It went out from ${people.dana.email}.`;
  return (
    <div className="ap-decided">
      <p className="vline">
        {d.state === 'approved'
          ? `Marco approved the request to ${v.name} on ${day(d.on)}. ${went}`
          : `Marco rejected the request to ${v.name}: “${(reason ?? '').replace('…', '')}”. Nothing was sent.`}
      </p>
      <p className="ap-rec"><StatusGlyph status={status} />
        <a className="inline-act" href={`#/recoveries/${r.id}`}>Open the recovery</a></p>
      <h2 className="slabel apsum-label">{d.state === 'approved' ? 'The email he approved' : 'The email he rejected'}</h2>
      <EmailDraft draft={d.draft} body={body} compact />
    </div>
  );
}
