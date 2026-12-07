// Toast with Undo (white, level 2, bottom-left of the main area). Reversible toasts close after --toast-time,
// paused on hover. A send-delay toast (D11) counts down with a progress line and then says it was sent.
import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { Button, IconButton } from './primitives';

/** Same as --toast-time in tokens.css; used only if the variable cannot be read. */
const TOAST_MS = 7000;
// The tokens are declared on `.v4`, not on <html>: reading them from the root gave "", so every toast closed at once
// and Undo could not be reached (QA Q33).
const cssMs = (name: string, fallback: number) => {
  const value = parseFloat(getComputedStyle(document.querySelector('.v4') ?? document.documentElement).getPropertyValue(name));
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

export function Toast() {
  const { toast, closeToast } = useStore();
  const [hover, setHover] = useState(false);
  const [left, setLeft] = useState<number | undefined>(undefined);

  useEffect(() => { setLeft(toast?.sendIn); }, [toast]);

  // Reversible: close after --toast-time unless hovered.
  useEffect(() => {
    if (!toast || toast.sendIn !== undefined || hover) return;
    const t = setTimeout(closeToast, cssMs('--toast-time', TOAST_MS));
    return () => clearTimeout(t);
  }, [toast, hover, closeToast]);

  // Send delay: tick once a second until sent.
  useEffect(() => {
    if (left === undefined || left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  if (!toast) return null;
  const sending = left !== undefined && left > 0;
  const total = toast.sendIn ?? 1;
  const message = toast.sendIn === undefined ? toast.message : sending ? `${toast.message} in ${left} s` : toast.sentMessage ?? 'Sent';

  return (
    <div className="toast" role="status" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} key={toast.id}>
      <span>{message}</span>
      {toast.undo && (toast.sendIn === undefined || sending) && (
        <Button size="xs" onClick={() => { toast.undo?.(); closeToast(); }}>Undo</Button>
      )}
      {toast.next && <a className="btn toast-next" href={toast.next.href} onClick={closeToast}>{toast.next.label}</a>}
      <IconButton icon="x" label="Close" onClick={closeToast} />
      {sending && <span className="prog"><b style={{ transform: `scaleX(${1 - left / total})` }} /></span>}
    </div>
  );
}
