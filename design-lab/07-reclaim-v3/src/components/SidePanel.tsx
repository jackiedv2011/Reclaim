// Record side panel (D4) for payments and vendor previews: the finding drawer's frame and header grammar
// (↑ ↓ · "3 of 36" · expand · close, 400 wide, inset 8, level 1, overlays the list) without its decision bar.
// J / K or the arrow keys step through the list; Esc closes; Enter runs `onExpand` when there is one.
import { useEffect, type ReactNode } from 'react';
import { isTyping, useEscape } from '../store';
import { IconButton } from './primitives';

type Props = {
  label: string; itemKey: string; position: number; total: number;
  onStep: (delta: number) => void; onClose: () => void;
  onExpand?: () => void; expandLabel?: string;
  footer?: ReactNode; children: ReactNode;
};

export function SidePanel({ label, itemKey, position, total, onStep, onClose, onExpand, expandLabel, footer, children }: Props) {
  useEscape(onClose);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'j' || k === 'arrowdown') { e.preventDefault(); onStep(1); }
      else if (k === 'k' || k === 'arrowup') { e.preventDefault(); onStep(-1); }
      else if (k === 'enter' && onExpand && !(e.target as HTMLElement).closest('button, a, [role="row"]')) { e.preventDefault(); onExpand(); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [onStep, onExpand]);

  return (
    <aside className="drawer rec-panel" aria-label={label}>
      <div className="dh">
        <IconButton icon="up" label="Previous (K)" onClick={() => onStep(-1)} disabled={position <= 1} />
        <IconButton icon="down" label="Next (J)" onClick={() => onStep(1)} disabled={position >= total} />
        <span className="pos">{position ? `${position} of ${total}` : 'Not in this list'}</span>
        <span className="sp" />
        {onExpand && <IconButton icon="expand" label={expandLabel ?? 'Open as page'} onClick={onExpand} />}
        <IconButton icon="x" label="Close (Esc)" onClick={onClose} />
      </div>
      <div className="db" key={itemKey}>{children}</div>
      {footer && <div className="df">{footer}</div>}
    </aside>
  );
}
