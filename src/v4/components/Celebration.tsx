// The moment a recovery is finished: the money is back. A confetti burst over the page and a success card with the
// amount and the vendor, like a payment going through. App watches the recoveries and shows this when one turns
// Returned during the visit (never for cases that were already returned when the page opened). Hand-drawn on a
// canvas, no library; with reduced motion there is no confetti, only the card.
import { useEffect, useRef } from 'react';
import { money } from '../format';
import './celebration.css';

export type Win = { recoveryId: string; vendor: string; cents: number; currency: string };

const COLORS = ['#1fd16b', '#d1ffca', '#4a6b8a', '#b8862b', '#c2593a', '#7a4f7a', '#ffffff', '#212a25'];

function burst(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  type P = { x: number; y: number; vx: number; vy: number; r: number; vr: number; w: number; h: number; c: string; shape: 0 | 1 };
  const parts: P[] = [];
  // Two cannons from the lower corners and a shower from the top centre.
  const fire = (x: number, y: number, angle: number, spread: number, n: number, speed: number) => {
    for (let i = 0; i < n; i += 1) {
      const a = angle + (Math.random() - 0.5) * spread;
      const v = speed * (0.55 + Math.random() * 0.6);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, c: COLORS[(Math.random() * COLORS.length) | 0]!, shape: Math.random() < 0.3 ? 1 : 0 });
    }
  };
  fire(0, h * 0.85, -Math.PI / 3.2, 0.7, 90, 19);
  fire(w, h * 0.85, -Math.PI + Math.PI / 3.2, 0.7, 90, 19);
  fire(w / 2, -20, Math.PI / 2, 1.6, 70, 6);
  let frame = 0;
  let raf = 0;
  const tick = () => {
    frame += 1;
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - frame / 210);
      ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      if (p.shape) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2.4, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7)) + 1);
      ctx.restore();
    }
    if (frame < 220) raf = requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, w, h);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

export function Celebration({ win, onClose }: { win: Win; onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    button.current?.focus();
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (still || !canvas.current || typeof canvas.current.getContext !== 'function') return undefined;
    try { return burst(canvas.current); } catch { return undefined; }
  }, [win.recoveryId]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [onClose]);
  return (
    <div className="cel-root">
      <div className="cel-scrim" onClick={onClose} aria-hidden="true" />
      <canvas ref={canvas} className="cel-confetti" aria-hidden="true" />
      <div className="cel-card" role="alertdialog" aria-modal="true" aria-labelledby="cel-title" aria-describedby="cel-sub">
        <div className="cel-check" aria-hidden="true">
          <svg viewBox="0 0 52 52"><circle className="cel-ring" cx="26" cy="26" r="24" /><path className="cel-tick" d="M15 27 l7 7 l15 -16" /></svg>
        </div>
        <p className="cel-kicker">Recovery complete</p>
        <h2 id="cel-title">{money(win.cents, win.currency)} recovered</h2>
        <p id="cel-sub" className="cel-sub">{win.vendor} paid it back. The case is closed and the money counts as returned.</p>
        <div className="cel-acts">
          <a className="btn" href={`#/recoveries/${win.recoveryId}`} onClick={onClose}>View the case</a>
          <a className="btn" href="#/insights" onClick={onClose}>See insights</a>
          <button ref={button} type="button" className="btn primary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
