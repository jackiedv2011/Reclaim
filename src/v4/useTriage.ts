// Triage behaviour shared by the Findings list, the drawer and the full finding page:
// J/K (and ↓/↑) move, Enter opens, C confirms, I needs info, D opens the Dismiss reasons; auto-advance; undo toast.
import { useCallback, useEffect, useRef, useState } from 'react';
import { needsProof, proofLeft } from './data/derive';
import { findingById, vendorById, type Finding, type Status } from './data/sample';
import { isTyping, useHost, useStore, type Decision } from './store';

export type TriageKind = 'confirm' | 'info' | 'dismiss';
/** Confirm: a recoverable finding becomes Ready to request (it moves to Recoveries); Risk and Prevention go to Investigating. */
const TO = (kind: TriageKind, f: Finding): Status =>
  kind === 'info' ? 'Needs info' : kind === 'dismiss' ? 'Dismissed' : f.track === 'Recoverable' ? 'Ready to request' : 'Investigating';

/** "Pacific Produce Co. dismissed": a decision in words, for toasts. */
export const decisionLabel = (d: Pick<Decision, 'findingId' | 'to'>) => {
  const name = vendorById(findingById(d.findingId)!.vendorId).name;
  return d.to === 'Needs info' ? `${name} marked needs info` : d.to === 'Dismissed' ? `${name} dismissed` : `${name} confirmed`;
};

export function useTriage(opts: {
  ids: string[];
  current: string | null;
  /** Move the selection (and the open drawer or page) to a finding, or to nothing when the queue is empty. */
  onMove: (id: string | null) => void;
  onOpen?: (id: string) => void;
  enabled?: boolean;
}) {
  const { ids, current, onMove, onOpen, enabled = true } = opts;
  const store = useStore();
  const host = useHost();
  const [menuOpen, setMenuOpen] = useState(false);

  const move = useCallback((delta: number) => {
    if (!ids.length) return;
    const i = current ? ids.indexOf(current) : -1;
    onMove(ids[Math.max(0, Math.min(ids.length - 1, i + delta))] ?? ids[0]);
  }, [ids, current, onMove]);

  const act = useCallback((kind: TriageKind, reason?: string) => {
    if (!current) return;
    const f = findingById(current)!;
    const to = TO(kind, f);
    if (store.statuses[current] === to) return;
    // D5 (B1): a recoverable finding cannot be confirmed until its proof tier is complete. Nothing changes; say what is left.
    const left = kind === 'confirm' && needsProof(f) ? proofLeft(f, store.checks) : [];
    if (left.length) { store.showToast({ message: `Still to confirm: ${left.join(' · ')}` }); return; }
    const i = ids.indexOf(current);
    const seq = store.decide(current, to, reason);
    setMenuOpen(false);
    if (seq < 0) return; // refused: decide already said why
    const message = `${decisionLabel({ findingId: current, to })}${kind === 'dismiss' && reason ? ` · ${reason}` : ''}`;
    // Say what a confirmed money finding needs next. On a live audit it still needs its evidence recorded on the case
    // page before it can be requested (CaseNextStep); on the bundled demo it goes straight to Recoveries.
    const money = kind === 'confirm' && f.track === 'Recoverable';
    const onCase = money && !!host?.caseProps(current);
    const nextStep = !money ? undefined : onCase ? { label: 'Add evidence', href: `#/case/${current}` } : { label: 'Open Recoveries', href: '#/recoveries?tab=ready' };
    store.showToast({ message: !money ? message : onCase ? `${message}. Next, add the evidence so you can ask for the money` : `${message}. It’s ready to request in Recoveries`,
      undo: () => store.undo(seq), ...(nextStep ? { next: nextStep } : {}) });
    // Auto-advance (D4): the row stays still, the selection moves to the next one in the queue. A confirm with nothing
    // left to advance to stays on the finding, so its confirmed state and next step (CaseNextStep) are in view, on
    // every tab alike, instead of closing onto an empty list.
    const rest = ids.filter((id) => id !== current || kind === 'info');
    const next = kind === 'info' ? ids[i + 1] ?? current : rest[i] ?? rest[i - 1] ?? (kind === 'confirm' ? current : null);
    onMove(next);
  }, [current, ids, store, host, onMove]);

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey || store.palette || menuOpen) return;
      const k = e.key.toLowerCase();
      if (k === 'j' || e.key === 'ArrowDown') { move(1); e.preventDefault(); }
      else if (k === 'k' || e.key === 'ArrowUp') { move(-1); e.preventDefault(); }
      else if (e.key === 'Enter' && current && onOpen) onOpen(current);
      else if (k === 'c' && current) act('confirm');
      else if (k === 'i' && current) act('info');
      else if (k === 'd' && current) { setMenuOpen(true); e.preventDefault(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, move, act, current, onOpen, store.palette, menuOpen]);

  // Undo brings the finding back into view.
  const undone = store.undone;
  const seen = useRef(undone); // ignore an undo that happened before this screen mounted
  useEffect(() => {
    if (undone && undone !== seen.current) onMove(undone.findingId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [undone]);

  return { act, move, menuOpen, setMenuOpen };
}
