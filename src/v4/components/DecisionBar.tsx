// Pinned decision bar in Mercury's composer slot (mercury/02): system pill buttons, Confirm the one primary (C) · Needs
// info (I) · Dismiss ⌄ (D, reason menu), with the keys in the help line under them.
// Bank details changed: the decision is "Call to confirm" (secondary); Reclaim never offers to change bank details (D8).
// D5 (B1): on a recoverable finding, Confirm stays disabled until the proof tier is complete, and the bar says what is
// left. Needs info and Dismiss stay available.
import { useEffect, useRef } from 'react';
import { needsProof, proofLeft } from '../data/derive';
import { dismissReasons, type Finding } from '../data/sample';
import { useEscape, useHost, useStore } from '../store';
import type { TriageKind } from '../useTriage';
import { Icon } from './Icon';
import { Button, Kbd } from './primitives';

type Props = {
  finding: Finding;
  onAct: (kind: TriageKind, reason?: string) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  /** Placed before the buttons (the full page's "‹ Back" pill, mercury/34). */
  lead?: React.ReactNode;
};

export function DecisionBar({ finding, onAct, menuOpen, setMenuOpen, lead }: Props) {
  const risk = !!finding.risk;
  const { checks } = useStore();
  const host = useHost();
  const total = finding.quickCheck.items.length;
  const left = needsProof(finding) ? proofLeft(finding, checks).length : 0;
  // A Viewer sees the finding but not the decision buttons (Q29); the server refuses their writes anyway.
  if (host?.canWrite === false) {
    return (
      <div className="mf-decide">
        {lead && <div className="mf-btns">{lead}</div>}
        <p className="mf-help t-label ink-3">You can view this finding. Only an owner or bookkeeper can decide it.</p>
      </div>
    );
  }
  // The reason Confirm is off is the checklist: bring it into view and put focus on its first open item.
  const toChecks = (e: React.MouseEvent) => {
    const list = (e.currentTarget as HTMLElement).closest('.v4-drawer, .v4-fpage')?.querySelector('.mf-checks');
    if (!list) return;
    list.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const open = [...list.querySelectorAll<HTMLInputElement>('input')].find((i) => (i.type === 'checkbox' ? !i.checked : !i.value.trim()));
    open?.focus({ preventScroll: true });
  };
  return (
    <div className="mf-decide">
      <div className="mf-btns">
        {lead}
        {risk
          ? <Button onClick={() => onAct('confirm')}>Call to confirm</Button>
          : left
            ? <Button kind="primary" disabled aria-describedby="proof-left">Confirm</Button>
            : <Button kind="primary" onClick={() => onAct('confirm')}>Confirm</Button>}
        <Button onClick={() => onAct('info')}>Needs info</Button>
        <div className="menu-anchor">
          <Button aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            Dismiss<Icon name="chevD" />
          </Button>
          {menuOpen && <ReasonMenu onPick={(r) => onAct('dismiss', r)} onClose={() => setMenuOpen(false)} />}
        </div>
      </div>
      {/* Mercury's composer help line ("Mention a team member with @, press Enter to send") carries the keys */}
      {left > 0
        ? <p className="mf-help t-label ink-3" id="proof-left">{total - left} of {total} confirmed. <button type="button" className="mf-link" onClick={toChecks}>Finish the checks</button> to confirm.</p>
        : <p className="mf-help t-label ink-3">Press <Kbd>C</Kbd> to {risk ? 'call' : 'confirm'}, <Kbd>I</Kbd> needs info, <Kbd>D</Kbd> to dismiss</p>}
    </div>
  );
}

/** Level-2 menu above the button. Arrow keys move, Enter picks, 1–4 pick directly, Esc closes. */
function ReasonMenu({ onPick, onClose }: { onPick: (r: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEscape(onClose);
  useEffect(() => {
    ref.current?.querySelector('button')?.focus();
    const away = (e: MouseEvent) => { if (!ref.current?.parentElement?.contains(e.target as Node)) onClose(); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [onClose]);
  const onKey = (e: React.KeyboardEvent) => {
    const items = [...(ref.current?.querySelectorAll('button') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') { items[(i + 1) % items.length]?.focus(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { items[(i - 1 + items.length) % items.length]?.focus(); e.preventDefault(); }
    if (e.key === 'Escape') { onClose(); e.preventDefault(); }
    const n = Number(e.key);
    if (n >= 1 && n <= dismissReasons.length) onPick(dismissReasons[n - 1]);
    e.stopPropagation(); // keep triage keys (J/K/C/I/D) from acting while the menu has focus
  };
  return (
    <div className="menu up" role="menu" ref={ref} onKeyDown={onKey}>
      <p className="menu-label">Why dismiss?</p>
      {dismissReasons.map((r, i) => (
        <button type="button" role="menuitem" key={r} onClick={() => onPick(r)}>
          {r}<span className="kn">{i + 1}</span>
        </button>
      ))}
    </div>
  );
}
