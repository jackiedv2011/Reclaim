// Mercury 48's floating Command button (opens Ask Reclaim). It must never sit over content: before each paint after a
// scroll, resize or DOM change, it samples nine points of its own box and steps aside (fades out, stops taking clicks)
// when any of them lands on content — text, an image or icon, or a surface with a fill, border or shadow. Plain layout
// wrappers (transparent or canvas-coloured, unbordered) and the app frame do not count, so it stays visible over empty page.
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../components/Icon';

function isContent(el: Element, canvas: string): boolean {
  if (el instanceof SVGElement || el instanceof HTMLImageElement || el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return true;
  if ([...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim())) return true;
  const cs = getComputedStyle(el);
  if (cs.visibility === 'hidden' || cs.opacity === '0') return false;
  const bg = cs.backgroundColor;
  // A fill in the canvas colour is a page wrapper, not a surface; white cards still count by their border or shadow.
  const filled = bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' && bg !== canvas || cs.backgroundImage !== 'none';
  const bordered = ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(cs.getPropertyValue(`border-${s.toLowerCase()}-width`)) > 0);
  return filled || bordered || cs.boxShadow !== 'none';
}

function overlapsContent(fab: HTMLElement): boolean {
  const main = document.querySelector('.main');
  if (!main) return false;
  const r = fab.getBoundingClientRect();
  const canvas = getComputedStyle(document.querySelector('.app') ?? document.body).backgroundColor;
  for (const fx of [0.08, 0.5, 0.92]) for (const fy of [0.08, 0.5, 0.92]) {
    const hits = document.elementsFromPoint(r.left + r.width * fx, r.top + r.height * fy);
    // Only what is inside the page counts; the shell's own frame (main, app, body) is background.
    if (hits.some((el) => !fab.contains(el) && el !== main && main.contains(el) && isContent(el, canvas))) return true;
    // Anything floating outside main (a drawer, panel, toast, dock) counts as content too.
    if (hits.some((el) => !fab.contains(el) && !el.contains(main) && !main.contains(el) && !el.closest('.band, .side') && isContent(el, canvas))) return true;
  }
  return false;
}

export function Fab({ onClick }: { onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [aside, setAside] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => ref.current && setAside(overlapsContent(ref.current))); };
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.getElementById('root') ?? document.body, { subtree: true, childList: true, attributes: true, characterData: true });
    document.addEventListener('scroll', check, true);
    window.addEventListener('resize', check);
    return () => { cancelAnimationFrame(raf); mo.disconnect(); document.removeEventListener('scroll', check, true); window.removeEventListener('resize', check); };
  }, []);
  return (
    <button ref={ref} type="button" className={`fab ${aside ? 'aside' : ''}`} aria-label="Ask Reclaim" title="Ask Reclaim  /" onClick={onClick}
      tabIndex={aside ? -1 : 0} aria-hidden={aside || undefined}>
      <Icon name="ask" />
    </button>
  );
}
