// The finding review panel. Desktop: a centred dialog (760–920 px) over a scrim, so the reader looks at one thing.
// Phone (≤ 768 px, responsive.css): a full-height sheet. Head: the vendor as the title; ↑ ↓, open as page, close.
// Footer: one primary next action. A confirmed finding with no recovery yet → "Add evidence"; one in recovery → open
// the recovery; otherwise the decision bar (Confirm / Needs info / Dismiss). Esc or the scrim closes it, and focus
// returns to the row that opened it.
import { useEffect, useRef } from 'react';
import { findingById, vendorById } from '../data/sample';
import { useEscape, useHost, useStore } from '../store';
import type { TriageKind } from '../useTriage';
import { useCaseNextStep } from './CaseNextStep';
import { DecisionBar } from './DecisionBar';
import { FindingDetail, invoiceOf } from './FindingDetail';
import { IconButton } from './primitives';
import '../styles/v4-findings.css';

type Props = {
  id: string; position: number; total: number;
  onStep: (delta: number) => void; onClose: () => void; onExpand: () => void;
  onAct: (kind: TriageKind, reason?: string) => void;
  menuOpen: boolean; setMenuOpen: (o: boolean) => void;
};

export function Drawer({ id, position, total, onStep, onClose, onExpand, onAct, menuOpen, setMenuOpen }: Props) {
  useEscape(onClose);
  const f = findingById(id)!;
  const v = vendorById(f.vendorId);
  const { recoveries } = useStore();
  const host = useHost();
  const next = useCaseNextStep(id);
  const recovery = recoveries.find((r) => r.findingId === id);
  const invoice = invoiceOf(f);

  // Focus moves into the panel on open and back to what opened it on close.
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    return () => {
      const row = document.querySelector<HTMLElement>(`.mf-tr[aria-current="true"]`);
      (opener?.isConnected ? opener : row)?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <>
      <div className="mf-scrim" onClick={onClose} aria-hidden="true" />
      <aside ref={ref} tabIndex={-1} className="drawer v4-drawer panel mf-review-panel" role="dialog" aria-modal="true"
        aria-label={`Review: ${v.name}${invoice ? `, invoice ${invoice}` : ''}`}>
        <div className="panel-head">
          <p className="panel-title" title={`${v.name} · ${f.type}`}>{v.name}</p>
          <IconButton icon="arrowU" label={`Previous (K)${position ? `, ${position} of ${total}` : ''}`} onClick={() => onStep(-1)} disabled={position <= 1} />
          <IconButton icon="arrowD" label="Next (J)" onClick={() => onStep(1)} disabled={position >= total} />
          <IconButton icon="expand" label="Open as page" onClick={onExpand} />
          <span className="mf-vsep" />
          <IconButton icon="x" label="Close (Esc)" onClick={onClose} />
        </div>
        {/* key: on advance the content cross-fades in place; the panel itself does not move */}
        <div className="panel-body mf-dbody" key={id}>
          <FindingDetail id={id} />
        </div>
        <div className="mf-composer">
          {recovery ? (
            <div className="mf-decide">
              <div className="mf-btns"><a className="btn primary" href={`#/recoveries/${recovery.id}`}>Open the recovery</a></div>
              <p className="mf-help t-label ink-3">This finding is already in a recovery.</p>
            </div>
          ) : next && host?.canWrite !== false ? (
            <div className="mf-decide">
              <div className="mf-btns"><a className="btn primary" href={next.href}>{next.label}</a></div>
              <p className="mf-help t-label ink-3">{f.track === 'Recoverable'
                ? 'Confirmed. Record the proof on the case; Reclaim then fills in the request.'
                : 'Confirmed. The full case holds what to check next.'}</p>
            </div>
          ) : (
            <DecisionBar finding={f} onAct={onAct} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
          )}
        </div>
      </aside>
    </>
  );
}
