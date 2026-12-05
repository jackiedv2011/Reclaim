// Pinned decision bar: Confirm (the one green, C) · Needs info (I) · Dismiss ▾ (D, reason menu).
// Bank details changed: the decision is "Call to confirm" (outline); Reclaim never offers to change bank details (D8).
// D5 (B1): on a recoverable finding, Confirm stays disabled until the proof tier is complete, and the bar says what is
// left. Needs info and Dismiss stay available.
import { useEffect, useRef } from 'react';
import { needsProof, proofLeft } from '../data/derive';
import { dismissReasons, type Finding } from '../data/sample';
import { useEscape, useStore } from '../store';
import type { TriageKind } from '../useTriage';
import { Icon } from './Icon';
import { Button } from './primitives';

type Props = {
  finding: Finding;
  onAct: (kind: TriageKind, reason?: string) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
};

export function DecisionBar({ finding, onAct, menuOpen, setMenuOpen }: Props) {
  const risk = !!finding.risk;
  const { checks } = useStore();
  const total = finding.quickCheck.items.length;
  const left = needsProof(finding) ? proofLeft(finding, checks).length : 0;
  return (
    <div className="decide">
      {risk
        ? <Button keyHint="C" onClick={() => onAct('confirm')}>Call to confirm</Button>
        : left
          ? <Button keyHint="C" disabled aria-describedby="proof-left">Confirm</Button>
          : <Button kind="primary" keyHint="C" onClick={() => onAct('confirm')}>Confirm</Button>}
      <Button keyHint="I" onClick={() => onAct('info')}>Needs info</Button>
      <div className="menu-anchor">
        <Button kind="text" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          Dismiss <Icon name="caret" />
        </Button>
        {menuOpen && <ReasonMenu onPick={(r) => onAct('dismiss', r)} onClose={() => setMenuOpen(false)} />}
      </div>
      {left > 0 && <p className="decide-left" id="proof-left">{total - left} of {total} confirmed. Finish the checks to confirm.</p>}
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
