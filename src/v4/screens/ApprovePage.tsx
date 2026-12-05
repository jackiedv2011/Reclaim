// #/approve/:id  Marco's phone page (D10), V4: Ramp's approver page (ramp/39) at 390 wide, no app shell. The decision
// is Ramp's sticky footer, drawn with the system: Reject (danger) and Approve and send (the primary), both full-width
// --control-phone buttons; Comment sits under the note, as the footer has no room for a third phone button.
// Approve makes it Approved and sends from Dana's address when the 30-second undo window ends (the store commits it,
// even if this page closes); after hours it waits for 9:00 AM Mon (D11). Reject needs a reason (D10).
// Already decided, by anyone, on any visit: one sentence and no buttons (B2).
import { useEffect, useRef, useState } from 'react';
import { ApprovalSummary } from '../components/ApprovalSummary';
import { Icon } from '../components/Icon';
import { Amount, Avatar, Button, vendorHue } from '../components/primitives';
import { clockAt, isAfterHours, nextBusinessMorning, rejectReasons } from '../data/recoveries-extra';
import { approvals, people, recoveryById, vendorById } from '../data/sample';
import { day } from '../format';
import { useEscape, useStore } from '../store';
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
      <div className="ap-body">{body}</div>
      {foot && <footer className="rp-foot">{foot}</footer>}
    </div>
  );

  if (!row && !past) return shell(<p className="card ap-said">This approval link is no longer valid. Ask Dana to send it again.</p>);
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
    const then = row?.sendAt ? ` It is sending from ${people.preparer.email} at ${clockAt(row.sendAt)}.`
      : row?.status === 'Approved' ? ` It sends ${nextBusinessMorning} from ${people.preparer.email}.` : '';
    return shell(<>
      <Avatar initials={v.initials} size="lg" hue={vendorHue(v.id)} />
      <p className="ap-eyebrow"><Amount cents={rec.requested} /> for {v.name}</p>
      <h1 className="ap-title">{rec.title}</h1>
      <p className="card ap-said">{people.approver.name}, you {what}.{then} The request to {v.name} needs nothing more from you.</p>
    </>);
  }

  const approve = () => { setNow(Date.now()); setDone({ kind: 'approved', undo: actions.approve(rec.id, row.draft, night) }); };
  const reject = (reason: string) => { setMenu(false); setDone({ kind: 'rejected', reason, undo: actions.reject(rec.id, reason) }); };
  const undo = () => { cur?.undo(); setDone(null); };
  const undoBtn = <Button size="lg" onClick={undo}>Undo</Button>;

  let foot: React.ReactNode;
  if (!cur) {
    foot = <>
      <div className="menu-anchor ap-reject">
        <Button kind="danger" size="lg" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <Icon name="ban" />Reject
        </Button>
        {menu && <RejectMenu onPick={reject} onClose={() => setMenu(false)} />}
      </div>
      <Button kind="primary" size="lg" className="ap-approve" onClick={approve}><Icon name="check" />Approve and send</Button>
    </>;
  } else if (cur.kind === 'rejected') {
    foot = <><p className="ap-result">Rejected: “{cur.reason!.replace('…', '')}”. Dana will see your reason.</p>{undoBtn}</>;
  } else if (night) {
    foot = <><p className="ap-result">Approved · sends {nextBusinessMorning}. You can undo until it sends.</p>{undoBtn}</>;
  } else if (left > 0) {
    foot = <>
      <p className="ap-result">Approved. Sending in {left} s</p>{undoBtn}
      <span className="ap-prog"><b style={{ transform: `scaleX(${1 - left / SEND_DELAY})` }} /></span>
    </>;
  } else {
    foot = <p className="ap-result">Sent from {people.preparer.email}. {v.name} has the request.</p>;
  }

  return shell(
    <>
      <ApprovalSummary row={row} body={bodyOf(s, row.draft)} status={s.live[rec.id].status} />
      {!cur && <p className="ap-note">
        {night ? `After hours: it sends ${nextBusinessMorning} from ${people.preparer.email}` : `Approve sends it from ${people.preparer.email} · 30 seconds to undo`}
      </p>}
      {!cur && !posted && !commenting && <Button kind="ghost" className="ap-comment-btn" onClick={() => setCommenting(true)}><Icon name="chat" />Comment</Button>}
      {posted ? (
        <p className="ap-note">You commented: “{posted.text}” Dana sees it in the recovery’s activity.
          <Button kind="ghost" onClick={() => { posted.undo(); setPosted(null); }}>Undo</Button></p>
      ) : commenting && (
        <form className="ap-comment" onSubmit={(e) => {
          e.preventDefault();
          const text = comment.trim();
          if (!text) return;
          setPosted({ text, undo: actions.comment(rec.id, text) });
          setComment(''); setCommenting(false);
        }}>
          <textarea className="ap-field" autoFocus rows={3} value={comment} onChange={(e) => setComment(e.target.value)}
            placeholder="A note for Dana. It does not change the request." aria-label="Comment" />
          <div className="ap-cmt-acts">
            <Button type="submit" disabled={!comment.trim()}>Post comment</Button>
            <Button kind="ghost" onClick={() => { setCommenting(false); setComment(''); }}>Cancel</Button>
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
      <div className="menu up ap-menu" ref={ref}>
        <form className="ap-other" onSubmit={(e) => { e.preventDefault(); if (other.trim()) onPick(other.trim()); }}>
          <p className="menu-label">Why reject? Dana sees your reason.</p>
          <input className="ap-field" value={other} maxLength={120} onChange={(e) => setOther(e.target.value)} placeholder="In a few words" aria-label="Reason" />
          <Button type="submit" kind="danger" disabled={!other.trim()}>Reject with this reason</Button>
        </form>
      </div>
    );
  }
  return (
    <div className="menu up ap-menu" role="menu" ref={ref}>
      <p className="menu-label">Why reject? Dana sees your reason.</p>
      {rejectReasons.map((r) => <button type="button" role="menuitem" key={r} onClick={() => (r.endsWith('…') ? setOther('') : onPick(r))}>{r}</button>)}
    </div>
  );
}
