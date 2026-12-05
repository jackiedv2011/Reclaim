// One popover's open state, closed by a click outside or Esc (ChipMenu's pattern, shared by the band and sidebar menus).
import { useEffect, useRef, useState } from 'react';
import { useEscape } from '../store';

export function useMenu<T extends HTMLElement = HTMLDivElement>() {
  const [open, setOpen] = useState(false);
  const ref = useRef<T>(null);
  useEscape(() => setOpen(false), open);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);
  const toggle = { 'aria-haspopup': 'menu' as const, 'aria-expanded': open, onClick: () => setOpen((o) => !o) };
  return { open, setOpen, ref, toggle };
}
