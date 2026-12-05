// #/approve/:id  Marco's phone page (D10): no app shell, one request, the decision pinned at the bottom.
// Approve makes it Approved and sends from Dana's address when the 30-second undo window ends (the store commits it,
// even if this page closes); after hours it waits for 9:00 AM Mon (D11). Reject needs a reason (D10).
// Already decided, by anyone, on any visit: one sentence and no buttons (B2).
import { useEffect, useRef, useState } from 'react';
import { ApprovalSummary } from '../components/ApprovalSummary';
import { Icon } from '../components/Icon';
import { BrandMark, Button } from '../components/primitives';
import { clockAt, isAfterHours, nextBusinessMorning, rejectReasons } from '../data/recoveries-extra';
import { approvals, company, people, recoveryById, vendorById } from '../data/sample';
import { day } from '../format';
import { useEscape, useStore } from '../store';
import { actions, approvalRows, cancelSend, bodyOf, SEND_DELAY_MS, useRecoveryState } from './recoveryStore';
import '../styles/recoveries.css';

const SEND_DELAY = SEND_DELAY_MS / 1000;

type Done = { kind: 'approved' | 'rejected'; undo: () => void; reason?: string };

export function ApprovePage({ id }: { id: string }) {
  const s = useRecoveryState();
  const { route, recoveries } = useStore();
  const night = isAfterHours(route.query);
  const [done, setDone] = useState<Done | null>(null);
  const [now, setNow] = useState(Date.now());
  const [menu, setMenu] = useState(false);
  const [commenting, setCommenting] = useState(false);
  const [comment, setComment] = useState('');
  const [posted, setPosted] = useState<{ text: string; undo: () => void } | null>(null);

  const row = approvalRows(s, recoveries).find((a) => a.id === id);
  const past = approvals.find((a) => a.id === id && a.state === 'approved');
  // The undo window is the store's: seconds until the recovery's send leaves.
  const left = row?.sendAt ? Math.max(0, Math.ceil((row.sendAt - now) / 1000)) : 0;

  useEffect(() => {
    if (!row?.sendAt) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [row?.sendAt]);

  const shell = (body: React.ReactNode, foot?: React.ReactNode) => (
    <div className="mp">
      <div className="mp-body">
        <p className="mp-brand"><BrandMark />{company.name} · Approval</p>
        {body}
      </div>
      {foot && <footer className="mp-foot">{foot}</footer>}
    </div>
  );

  if (!row && !past) return shell(<p className="mp-said">This approval link is no longer valid. Ask Dana to send it again.</p>);
  const rec = row?.rec ?? recoveryById(past!.recoveryId)!;
  const v = vendorById(rec.vendorId);

  // Decided before this visit (by Marco earlier, or someone else), or past Ready to request: one sentence, no buttons.
  // Back on the page inside the send window: Marco keeps his Undo until the email leaves (re-review n4).
  const resumed: Done | null = !done && row?.state === 'approved' && row.sendAt && left > 0
    ? { kind: 'approved', undo: () => cancelSend(row.recoveryId) } : null;
  const cur = done ?? resumed;

  if (!row || ((row.state !== 'waiting' || row.status !== 'Ready to request') && !cur)) {
    const on = past ? `on ${day(past.decidedAt!)}` : 'today';
    const what = row?.state === 'rejected' ? `rejected this request ${on}` : `approved this request ${on}`;
    const then = row?.sendAt ? ` It is sending from ${people.dana.email} at ${clockAt(row.sendAt)}.`
      : row?.status === 'Approved' ? ` It sends ${nextBusinessMorning} from ${people.dana.email}.` : '';
    return shell(<p className="mp-said">{people.marco.name}, you {what}.{then} The request to {v.name} needs nothing more from you.</p>);
  }

  const approve = () => { setNow(Date.now()); setDone({ kind: 'approved', undo: actions.approve(rec.id, row.draft, night) }); };
  const reject = (reason: string) => { setMenu(false); setDone({ kind: 'rejected', reason, undo: actions.reject(rec.id, reason) }); };
  const undo = () => { cur?.undo(); setDone(null); };

  let foot: React.ReactNode;
  if (!cur) {
    foot = <>
      <Button kind="primary" size="lg" onClick={approve}>Approve and send</Button>
      <div className="menu-anchor">
        <Button size="lg" className="mp-reject" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          Reject <Icon name="caret" />
        </Button>
        {menu && <RejectMenu onPick={reject} onClose={() => setMenu(false)} />}
      </div>
      <p className="mp-note">
        {night ? `After hours: it sends ${nextBusinessMorning} from ${people.dana.email}` : `Sends from ${people.dana.email} · 30 seconds to undo`}
      </p>
    </>;
  } else if (cur.kind === 'rejected') {
    foot = <>
      <p className="mp-result">Rejected: “{cur.reason!.replace('…', '')}”. Dana will see your reason.</p>
      <Button size="lg" onClick={undo}>Undo</Button>
    </>;
  } else if (night) {
    foot = <>
      <p className="mp-result">Approved · sends {nextBusinessMorning}</p>
      <Button size="lg" onClick={undo}>Undo</Button>
      <p className="mp-note">You can undo until it sends.</p>
    </>;
  } else if (left > 0) {
    foot = <>
      <p className="mp-result">Approved. Sending in {left} s</p>
      <Button size="lg" onClick={undo}>Undo</Button>
      <span className="mp-prog"><b style={{ transform: `scaleX(${1 - left / SEND_DELAY})` }} /></span>
    </>;
  } else {
    foot = <p className="mp-result">Sent from {people.dana.email}. {v.name} has the request.</p>;
  }

  return shell(
    <>
      <ApprovalSummary row={row} body={bodyOf(s, row.draft)} status={s.live[rec.id].status} />
      <p className="mp-asked">Asked by {people.dana.full}, {day(row.askedOn)}{row.days ? ` · waiting ${row.days} days` : ''}</p>
      {posted ? (
        <p className="mp-asked">You commented: “{posted.text}” Dana sees it in the recovery’s activity.
          <button type="button" className="inline-act" onClick={() => { posted.undo(); setPosted(null); }}>Undo</button></p>
      ) : commenting ? (
        <form className="mp-comment" onSubmit={(e) => {
          e.preventDefault();
          const text = comment.trim();
          if (!text) return;
          setPosted({ text, undo: actions.comment(rec.id, text) });
          setComment(''); setCommenting(false);
        }}>
          <textarea className="mp-field" autoFocus rows={3} value={comment} onChange={(e) => setComment(e.target.value)}
            placeholder="A note for Dana. It does not change the request." aria-label="Comment" />
          <div className="mp-cmt-acts">
            <Button size="sm" type="submit" disabled={!comment.trim()}>Post comment</Button>
            <Button size="sm" kind="text" onClick={() => { setCommenting(false); setComment(''); }}>Cancel</Button>
          </div>
        </form>
      ) : (
        <button type="button" className="inline-act mp-cmt" onClick={() => setCommenting(true)}>Comment</button>
      )}
    </>,
    foot,
  );
}

/** Reasons open upward over the footer; a reason is required. */
function RejectMenu({ onPick, onClose }: { onPick: (r: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [other, setOther] = useState<string | null>(null); // "Other…" asks for a short reason of Marco's own
  useEscape(onClose);
  useEffect(() => { ref.current?.querySelector<HTMLElement>('button, input')?.focus(); }, [other !== null]);
  if (other !== null) {
    return (
      <div className="menu up mp-menu" ref={ref}>
        <form className="mp-other" onSubmit={(e) => { e.preventDefault(); if (other.trim()) onPick(other.trim()); }}>
          <p className="menu-label">Why reject? Dana sees your reason.</p>
          <input className="mp-field" value={other} maxLength={120} onChange={(e) => setOther(e.target.value)} placeholder="In a few words" aria-label="Reason" />
          <Button size="sm" kind="outline" type="submit" disabled={!other.trim()}>Reject with this reason</Button>
        </form>
      </div>
    );
  }
  return (
    <div className="menu up mp-menu" role="menu" ref={ref}>
      <p className="menu-label">Why reject? Dana sees your reason.</p>
      {rejectReasons.map((r) => <button type="button" role="menuitem" key={r} onClick={() => (r.endsWith('…') ? setOther('') : onPick(r))}>{r}</button>)}
    </div>
  );
}
