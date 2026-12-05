// The approver's footer on the Approvals page and the phone page: Send back (danger, a reason required) and Approve
// (the primary), both straight to the live case through host.caseProps (decisionFor). The preparer sees Take it back.
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import { Button } from '../../components/primitives';
import { rejectReasons, type Decision } from '../../data/recoveries-extra';
import { useEscape } from '../../store';

export function DecideActions({ d, size }: { d: Decision | null; size?: 'lg' }) {
  const [menu, setMenu] = useState(false);
  if (!d) return null;
  if (d.takeBack) return <>
    <p className="ap-result">Waiting for approval. Nothing goes to the vendor until it is approved.</p>
    <Button size={size} onClick={d.takeBack}>Take it back</Button>
  </>;
  if (!d.canApprove) return <p className="ap-result">Waiting for the owner or an admin to approve it. Nothing goes to the vendor until then.</p>;
  return <>
    {d.sendBack && (
      <div className="menu-anchor ap-reject">
        <Button kind="danger" size={size} aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <Icon name="ban" />Send back
        </Button>
        {menu && <RejectMenu onPick={(note) => { setMenu(false); d.sendBack!(note); }} onClose={() => setMenu(false)} />}
      </div>
    )}
    {d.blocked ? <p className="ap-result">{d.blocked}</p>
      : <Button kind="primary" size={size} className="ap-approve" onClick={d.approve}><Icon name="check" />Approve</Button>}
  </>;
}

/** Reasons open upward over the footer; a reason is required, and the preparer sees it on the case. */
function RejectMenu({ onPick, onClose }: { onPick: (r: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [other, setOther] = useState<string | null>(null); // "Other…" asks for a short reason of the approver's own
  useEscape(onClose);
  useEffect(() => { ref.current?.querySelector<HTMLElement>('button, input')?.focus(); }, [other !== null]);
  if (other !== null) {
    return (
      <div className="menu up ap-menu" ref={ref}>
        <form className="ap-other" onSubmit={(e) => { e.preventDefault(); if (other.trim()) onPick(other.trim()); }}>
          <p className="menu-label">What needs to change? The preparer sees your note.</p>
          <input className="ap-field" value={other} maxLength={120} onChange={(e) => setOther(e.target.value)} placeholder="In a few words" aria-label="Reason" />
          <Button type="submit" kind="danger" disabled={!other.trim()}>Send back with this note</Button>
        </form>
      </div>
    );
  }
  return (
    <div className="menu up ap-menu" role="menu" ref={ref}>
      <p className="menu-label">What needs to change? The preparer sees your note.</p>
      {rejectReasons.map((r) => <button type="button" role="menuitem" key={r} onClick={() => (r.endsWith('…') ? setOther('') : onPick(r))}>{r}</button>)}
    </div>
  );
}
