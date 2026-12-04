// Finding drawer in Mercury's floating transaction drawer (mercury/02), drawn as the system .panel: under the band, inset,
// overlays the list (the list does not reflow). Head: the vendor as the panel title; ↑ ↓ and expand, rule, close right.
// The decision bar sits in Mercury's comment-composer slot at the bottom.
import { findingById, vendorById } from '../data/sample';
import { useEscape } from '../store';
import type { TriageKind } from '../useTriage';
import { DecisionBar } from './DecisionBar';
import { FindingDetail } from './FindingDetail';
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
  return (
    <aside className="drawer v4-drawer panel" aria-label="Finding">
      <div className="panel-head">
        <p className="panel-title" title={`${v.name} · ${f.type}`}>{v.name}</p>
        <IconButton icon="arrowU" label={`Previous (K)${position ? `, ${position} of ${total}` : ''}`} onClick={() => onStep(-1)} disabled={position <= 1} />
        <IconButton icon="arrowD" label="Next (J)" onClick={() => onStep(1)} disabled={position >= total} />
        <IconButton icon="expand" label="Open as page" onClick={onExpand} />
        <span className="mf-vsep" />
        <IconButton icon="x" label="Close (Esc)" onClick={onClose} />
      </div>
      {/* key: on advance the content cross-fades in place; the drawer itself does not move */}
      <div className="panel-body mf-dbody" key={id}>
        <FindingDetail id={id} />
      </div>
      <div className="mf-composer">
        <DecisionBar finding={f} onAct={onAct} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      </div>
    </aside>
  );
}
