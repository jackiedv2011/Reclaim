// #/approve/:id  Marco's phone page (D10), V4: Ramp's approver page (ramp/39) at 390 wide, no app shell. The decision
// is Ramp's sticky footer: Comment on the left, Reject (outlined red) and Approve (green) on the right.
// Approve makes it Approved and sends from Dana's address when the 30-second undo window ends (the store commits it,
// even if this page closes); after hours it waits for 9:00 AM Mon (D11). Reject needs a reason (D10).
// Already decided, by anyone, on any visit: one sentence and no buttons (B2).
import { useEffect, useRef, useState } from 'react';
import { ApprovalSummary } from '../components/ApprovalSummary';
import { Amount } from '../components/primitives';
import { clockAt, isAfterHours, nextBusinessMorning, rejectReasons } from '../data/recoveries-extra';
import { approvals, people, recoveryById, vendorById } from '../data/sample';
import { day } from '../format';
import { useEscape, useStore } from '../store';
import { RI } from '../v4/recoveries/icons';
import { actions, approvalRows, cancelSend, bodyOf, SEND_DELAY_MS, useRecoveryState } from './recoveryStore';
import '../styles/v4-recoveries.css';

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
    <div className="v4-ap rp-phone">
      <div className="rp-pbody">{body}</div>
      {foot && <footer className="rp-foot">{foot}</footer>}
    </div>
  );

  if (!row && !past) return shell(<p className="rp-said">This approval link is no longer valid. Ask Dana to send it again.</p>);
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
    return shell(<>
      <span className="rp-logo" aria-hidden="true">{v.initials}</span>
      <p className="rp-eyebrow"><Amount cents={rec.requested} /> for {v.name}</p>
      <h1 className="rp-title">{rec.title}</h1>
      <p className="rp-said rp-well">{people.marco.name}, you {what}.{then} The request to {v.name} needs nothing more from you.</p>
    </>);
  }

  const approve = () => { setNow(Date.now()); setDone({ kind: 'approved', undo: actions.approve(rec.id, row.draft, night) }); };
  const reject = (reason: string) => { setMenu(false); setDone({ kind: 'rejected', reason, undo: actions.reject(rec.id, reason) }); };
  const undo = () => { cur?.undo(); setDone(null); };
  const undoBtn = <button type="button" className="rp-btn" onClick={undo}>Undo</button>;

  let foot: React.ReactNode;
  if (!cur) {
    foot = <>
      <button type="button" className="rp-link" onClick={() => setCommenting(true)}>Comment</button>
      <span className="sp" />
      <div className="menu-anchor">
        <button type="button" className="rp-btn reject" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <RI n="ban" />Reject
        </button>
        {menu && <RejectMenu onPick={reject} onClose={() => setMenu(false)} />}
      </div>
      <button type="button" className="rp-btn approve" onClick={approve}><RI n="check" />Approve and send</button>
    </>;
  } else if (cur.kind === 'rejected') {
    foot = <><p className="rp-result">Rejected: “{cur.reason!.replace('…', '')}”. Dana will see your reason.</p>{undoBtn}</>;
  } else if (night) {
    foot = <><p className="rp-result">Approved · sends {nextBusinessMorning}. You can undo until it sends.</p>{undoBtn}</>;
  } else if (left > 0) {
    foot = <>
      <p className="rp-result">Approved. Sending in {left} s</p>{undoBtn}
      <span className="rp-prog"><b style={{ transform: `scaleX(${1 - left / SEND_DELAY})` }} /></span>
    </>;
  } else {
    foot = <p className="rp-result">Sent from {people.dana.email}. {v.name} has the request.</p>;
  }

  return shell(
    <>
      <ApprovalSummary row={row} body={bodyOf(s, row.draft)} status={s.live[rec.id].status} />
      {!cur && <p className="rp-note">
        {night ? `After hours: it sends ${nextBusinessMorning} from ${people.dana.email}` : `Approve sends it from ${people.dana.email} · 30 seconds to undo`}
      </p>}
      {posted ? (
        <p className="rp-note">You commented: “{posted.text}” Dana sees it in the recovery’s activity.
          <button type="button" className="rp-link" onClick={() => { posted.undo(); setPosted(null); }}>Undo</button></p>
      ) : commenting && (
        <form className="rp-comment" onSubmit={(e) => {
          e.preventDefault();
          const text = comment.trim();
          if (!text) return;
          setPosted({ text, undo: actions.comment(rec.id, text) });
          setComment(''); setCommenting(false);
        }}>
          <textarea className="rp-field" autoFocus rows={3} value={comment} onChange={(e) => setComment(e.target.value)}
            placeholder="A note for Dana. It does not change the request." aria-label="Comment" />
          <div className="rp-cmt-acts">
            <button type="submit" className="rp-btn" disabled={!comment.trim()}>Post comment</button>
            <button type="button" className="rp-link" onClick={() => { setCommenting(false); setComment(''); }}>Cancel</button>
          </div>
        </form>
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
      <div className="menu up rp-menu" ref={ref}>
        <form className="rp-other" onSubmit={(e) => { e.preventDefault(); if (other.trim()) onPick(other.trim()); }}>
          <p className="menu-label">Why reject? Dana sees your reason.</p>
          <input className="rp-field" value={other} maxLength={120} onChange={(e) => setOther(e.target.value)} placeholder="In a few words" aria-label="Reason" />
          <button type="submit" className="rp-btn reject" disabled={!other.trim()}>Reject with this reason</button>
        </form>
      </div>
    );
  }
  return (
    <div className="menu up rp-menu" role="menu" ref={ref}>
      <p className="menu-label">Why reject? Dana sees your reason.</p>
      {rejectReasons.map((r) => <button type="button" role="menuitem" key={r} onClick={() => (r.endsWith('…') ? setOther('') : onPick(r))}>{r}</button>)}
    </div>
  );
}
