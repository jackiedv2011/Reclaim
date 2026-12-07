// The sample's guided tour. Starting the sample (AuditApp runSampleAudit → offerSampleTutorial) leaves a note in
// this tab; once the sample is open, a card offers the tour: Take the tutorial, or Skip tutorial. The tour walks the
// whole loop on the sample's own data — Home, Findings (Needs review, Confirm, Confirmed — needs evidence),
// Recoveries, Messages, Calendar, a case the vendor agreed to, and Insights — one step at a time, with Back, Next
// and End. Nothing is blocked while it runs: the spotlight is drawn over the page, every click still reaches the
// app, and steps that wait for an action (Confirm, saving evidence) move on by themselves when it happens.
//
// CoachMark is the same spotlight with one line, for the audit page's "Try the sample ledger" button.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { findingById, findings } from '../data/sample';
import { navigate, useStore } from '../store';
import { readSampleTutorial, SAMPLE_TUTORIAL_EVENT, writeSampleTutorial, type SampleTutorialState } from './sampleTutorialState';
import './sampleTutorial.css';

type Saved = SampleTutorialState;
const read = readSampleTutorial;
const write = writeSampleTutorial;

type Rect = { top: number; left: number; width: number; height: number };
const PAD = 6;

/** Follows an element on screen (it may mount late, scroll or resize); null while it isn't there. */
function useTargetRect(selector: string | undefined): Rect | null {
  const [rect, setRect] = useState<Rect | null>(null);
  useLayoutEffect(() => {
    if (!selector) { setRect(null); return; }
    let frame = 0;
    const measure = () => {
      const el = document.querySelector(selector);
      const b = el?.getBoundingClientRect();
      setRect((prev) => {
        if (!b) return prev === null ? prev : null;
        const next = { top: b.top - PAD, left: b.left - PAD, width: b.width + PAD * 2, height: b.height + PAD * 2 };
        return prev && Math.abs(prev.top - next.top) < 1 && Math.abs(prev.left - next.left) < 1 && Math.abs(prev.width - next.width) < 1 && Math.abs(prev.height - next.height) < 1 ? prev : next;
      });
    };
    measure();
    const id = window.setInterval(measure, 250);
    const on = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    window.addEventListener('resize', on);
    window.addEventListener('scroll', on, true);
    return () => { window.clearInterval(id); cancelAnimationFrame(frame); window.removeEventListener('resize', on); window.removeEventListener('scroll', on, true); };
  }, [selector]);
  return rect;
}

/** A spotlight on `rect` (or a soft scrim when there is none) and a card beside it. Clicks pass through to the page. */
function Spot({ rect, children, label, width = 340, center = false }: { rect: Rect | null; children: ReactNode; label: string; width?: number; center?: boolean }) {
  const vw = typeof window === 'undefined' ? 1200 : window.innerWidth;
  const vh = typeof window === 'undefined' ? 800 : window.innerHeight;
  let style: CSSProperties;
  let arrow: 'up' | 'down' | null = null;
  if (rect) {
    const below = rect.top + rect.height + 14;
    const fitsBelow = below + 220 < vh;
    const left = Math.min(Math.max(rect.left + rect.width / 2 - width / 2, 12), vw - width - 12);
    // Kept on screen even while its target is scrolled out of view.
    style = fitsBelow ? { top: Math.max(below, 12), left, width } : { top: Math.min(Math.max(rect.top - 14, 240), vh - 12), left, width, transform: 'translateY(-100%)' };
    arrow = fitsBelow ? 'up' : 'down';
  } else if (center) {
    style = { top: '50%', left: '50%', width, transform: 'translate(-50%, -50%)' };
  } else {
    // Its target isn't on this page (you went somewhere else): the card waits in the corner, out of the way.
    style = { right: 20, bottom: 20, width };
  }
  const arrowLeft = rect ? Math.min(Math.max(rect.left + rect.width / 2 - (style.left as number) - 7, 16), width - 30) : 0;
  return (
    <div className="st-root" aria-live="polite">
      {rect ? <div className="st-spot" style={rect} /> : center ? <div className="st-dim" /> : null}
      <div className="st-card" role="dialog" aria-label={label} style={style}>
        {arrow && <span className={`st-arrow ${arrow}`} style={{ left: arrowLeft }} aria-hidden="true" />}
        {children}
      </div>
    </div>
  );
}

/** The audit page's coach mark: one line pointing at the sample button. */
export function CoachMark({ target, text, onDismiss }: { target: string; text: string; onDismiss: () => void }) {
  const rect = useTargetRect(target);
  if (!rect) return null;
  return (
    <Spot rect={rect} label="Tip" width={300}>
      <p className="st-coach">{text}</p>
      <div className="st-acts"><button type="button" className="btn ghost" onClick={onDismiss}>Not now</button></div>
    </Spot>
  );
}

type Ctx = { findingId?: string; agreedId?: string };
type Step = {
  id: string; title: string; body: ReactNode;
  /** Where the step happens; the tour goes there when the step starts. */
  go?: (c: Ctx) => string | null;
  target?: string;
  /** The step's action, done: the tour moves on by itself. */
  done?: (c: Ctx, s: ReturnType<typeof useStore>) => boolean;
  /** Shown instead of Next while the step waits for the action. */
  waitLabel?: string;
  /** Stay on the step once its action is done (Next moves on): the case's own success moment plays first. */
  stay?: boolean;
};

const STEPS: Step[] = [
  {
    id: 'home', go: () => '#/home', target: '.hv-money', title: 'Your dashboard',
    body: 'Home is the overview: how many findings are waiting for review, what is ready to request from vendors, and what has already come back. The sample already has a few recoveries under way.',
  },
  {
    id: 'findings', go: () => '#/findings', target: '.mf-toolbar', title: 'Findings',
    body: <>Every possible payment mistake Reclaim found. <b>Needs review</b> holds what nobody has confirmed yet; <b>Confirmed — needs evidence</b> holds findings you confirmed that still need their proof before they can become a recovery.</>,
  },
  {
    id: 'confirm', go: (c) => (c.findingId ? `#/findings?open=${c.findingId}` : '#/findings'), target: '.mf-composer', title: 'Confirm a finding',
    body: 'This one looks like the same invoice paid twice. Read the proof, tick the checks in the panel, then press Confirm.',
    done: (c, s) => !!c.findingId && s.statuses[c.findingId] !== 'Needs review' && s.statuses[c.findingId] !== 'Needs info',
    waitLabel: 'Waiting for Confirm…',
  },
  {
    id: 'evidence', go: (c) => (c.findingId ? `#/findings?tab=confirmed&open=${c.findingId}` : '#/findings?tab=confirmed'), target: '.mf-composer', title: 'Add the evidence',
    body: 'Confirmed findings wait here until their evidence is in. Open the case: in the sample the evidence form is filled in for you, so press Save evidence. It then becomes a recovery case.',
    done: (c, s) => !!c.findingId && s.recoveries.some((r) => r.findingId === c.findingId),
  },
  {
    id: 'recoveries', go: () => '#/recoveries', target: '.v4-rc', title: 'Recoveries',
    body: 'Each confirmed mistake with its evidence becomes a case: approve the request, send it, follow up, and record the money when it comes back.',
  },
  {
    id: 'messages', go: () => '#/inbox', target: '.ib-groups', title: 'Messages',
    body: 'Every email on every case, grouped and colour-coded by case. Long conversations fold away; open one to read it all.',
  },
  {
    id: 'calendar', go: () => '#/inbox?tab=calendar', target: '.cal-legend', title: 'Calendar',
    body: 'When each case started, when follow-ups are due, when vendors replied and when money came back, each in its own colour. The key is up here.',
  },
  {
    id: 'finish-case', go: (c) => (c.agreedId ? `#/recoveries/${c.agreedId}` : '#/recoveries'), target: '.rc-sim', title: 'Finish a case',
    body: 'This vendor agreed to refund the duplicate. Record the refund to close the case — this button simulates it arriving in the sample.',
    done: (c, s) => !!c.agreedId && s.recoveries.some((r) => r.id === c.agreedId && r.status === 'Returned'),
    stay: true,
  },
  {
    id: 'insights', go: () => '#/insights', target: '.ins-glance', title: 'Insights',
    body: 'What came back and from whom, which mistakes happen most, which vendors you pay most and which make the most mistakes — in plain words.',
  },
  {
    id: 'end', title: 'You’re all set',
    body: 'That’s the whole loop: findings, recovery, money back. Keep exploring the sample, or import your own payments when you’re ready.',
  },
];

export function SampleTutorial() {
  const store = useStore();
  const [saved, setSaved] = useState<Saved | null>(read);
  useEffect(() => {
    const on = () => setSaved(read());
    window.addEventListener(SAMPLE_TUTORIAL_EVENT, on);
    return () => window.removeEventListener(SAMPLE_TUTORIAL_EVENT, on);
  }, []);
  const update = (s: Saved) => { write(s); setSaved(s); };
  // Only the sample has the tour, and only once it has findings to show.
  const ready = findings.length > 0;

  if (!saved || saved.phase === 'done' || !ready) return null;
  if (saved.phase === 'offer') {
    return (
      <div className="st-root st-modal">
        <div className="st-dim" />
        <div className="st-card st-offer" role="dialog" aria-modal="true" aria-labelledby="st-offer-title">
          <p className="st-kicker">Sample audit ready</p>
          <h2 id="st-offer-title">Want a quick tour?</h2>
          <p>We ran Reclaim on a made-up café’s payments. The tutorial walks you through it: the dashboard, reviewing findings, confirming one, the recovery that follows, and your insights. About two minutes, and you can stop any time.</p>
          <div className="st-acts">
            <button type="button" className="btn" onClick={() => update({ phase: 'done' })}>Skip tutorial</button>
            <button type="button" className="btn primary" autoFocus onClick={() => {
              // The tour's own examples: the largest duplicate still to review, and the case a vendor agreed to.
              const lead = findings.filter((f) => f.check === 'exact_duplicate' && store.statuses[f.id] === 'Needs review').sort((a, b) => b.amount - a.amount)[0]
                ?? findings.find((f) => f.track === 'Recoverable' && store.statuses[f.id] === 'Needs review');
              const agreed = store.recoveries.find((r) => r.status === 'Vendor agreed') ?? store.recoveries.find((r) => r.status === 'With vendor');
              update({ phase: 'tour', step: 0, findingId: lead?.id, agreedId: agreed?.id });
            }}>Take the tutorial</button>
          </div>
        </div>
      </div>
    );
  }
  return <Tour saved={saved} update={update} />;
}

function Tour({ saved, update }: { saved: Extract<Saved, { phase: 'tour' }>; update: (s: Saved) => void }) {
  const store = useStore();
  const ctx = useMemo<Ctx>(() => ({ findingId: saved.findingId && findingById(saved.findingId) ? saved.findingId : undefined, agreedId: saved.agreedId }), [saved.findingId, saved.agreedId]);
  const index = Math.min(saved.step, STEPS.length - 1);
  const step = STEPS[index]!;
  const rect = useTargetRect(step.target);
  const goTo = (i: number) => {
    if (i >= STEPS.length) { update({ phase: 'done' }); return; }
    update({ ...saved, step: Math.max(0, i) });
  };
  // Entering a step takes you to its page (once, so you can wander off and come back with Next/Back).
  const entered = useRef<number | null>(null);
  useEffect(() => {
    if (entered.current === index) return;
    entered.current = index;
    const hash = step.go?.(ctx);
    if (hash && window.location.hash !== hash) navigate(hash);
    // Bring the step's target into view once the page has drawn it.
    if (!step.target) return undefined;
    let tries = 0;
    const id = window.setInterval(() => {
      const el = document.querySelector(step.target!);
      if (el || ++tries > 20) {
        window.clearInterval(id);
        const b = el?.getBoundingClientRect();
        if (el && b && (b.top < 60 || b.bottom > window.innerHeight - 40)) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }, 150);
    return () => window.clearInterval(id);
  }, [index, step, ctx]);
  // A step whose action gets done while it is showing moves on by itself (one already done when it opened waits for Next).
  const isDone = step.done?.(ctx, store) ?? false;
  const atEntry = useRef({ index: -1, done: false });
  if (atEntry.current.index !== index) atEntry.current = { index, done: isDone };
  useEffect(() => {
    if (!isDone || atEntry.current.done || step.stay) return undefined;
    const t = window.setTimeout(() => goTo(index + 1), 900);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDone, index]);
  const waiting = !!step.waitLabel && !isDone;
  const last = index === STEPS.length - 1;

  return (
    <Spot rect={rect} label={`Tutorial: ${step.title}`} center={!step.target}>
      <div className="st-head">
        <span className="st-count">{index + 1} of {STEPS.length}</span>
        <button type="button" className="st-end" onClick={() => update({ phase: 'done' })}>End tutorial</button>
      </div>
      <h3>{step.title}</h3>
      <p>{step.body}</p>
      <div className="st-dots" aria-hidden="true">{STEPS.map((s, i) => <i key={s.id} data-on={i === index} data-done={i < index} />)}</div>
      <div className="st-acts">
        <button type="button" className="btn ghost" disabled={index === 0} onClick={() => goTo(index - 1)}>Back</button>
        {waiting
          ? <button type="button" className="btn" onClick={() => goTo(index + 1)} title="Skip this step">{step.waitLabel} Skip</button>
          : <button type="button" className="btn primary" onClick={() => goTo(index + 1)}>{last ? 'Finish' : isDone ? 'Next ✓' : 'Next'}</button>}
      </div>
    </Spot>
  );
}
