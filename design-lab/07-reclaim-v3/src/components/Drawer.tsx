// Finding drawer: 400 wide, under the band, inset 8, level 1. Overlays the list (the list does not reflow).
// Header: ↑ ↓ and "1 of 9" left; expand to the full page and close right. Footer pinned.
import { findingById } from '../data/sample';
import { useEscape } from '../store';
import type { TriageKind } from '../useTriage';
import { DecisionBar } from './DecisionBar';
import { FindingDetail } from './FindingDetail';
import { IconButton } from './primitives';

type Props = {
  id: string; position: number; total: number;
  onStep: (delta: number) => void; onClose: () => void; onExpand: () => void;
  onAct: (kind: TriageKind, reason?: string) => void;
  menuOpen: boolean; setMenuOpen: (o: boolean) => void;
};

export function Drawer({ id, position, total, onStep, onClose, onExpand, onAct, menuOpen, setMenuOpen }: Props) {
  useEscape(onClose);
  const f = findingById(id)!;
  return (
    <aside className="drawer" aria-label="Finding">
      <div className="dh">
        <IconButton icon="up" label="Previous (K)" onClick={() => onStep(-1)} disabled={position <= 1} />
        <IconButton icon="down" label="Next (J)" onClick={() => onStep(1)} disabled={position >= total} />
        <span className="pos">{position ? `${position} of ${total}` : 'Not in this list'}</span>
        <span className="sp" />
        <IconButton icon="expand" label="Open as page" onClick={onExpand} />
        <IconButton icon="x" label="Close (Esc)" onClick={onClose} />
      </div>
      {/* key: on advance the content cross-fades in place (--dur-quick); the drawer itself does not move */}
      <div className="db" key={id}>
        <FindingDetail id={id} />
      </div>
      <div className="df">
        <DecisionBar finding={f} onAct={onAct} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      </div>
    </aside>
  );
}
