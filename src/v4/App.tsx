// App: hash routing, session state (undo stack, toast, Ask panel, palette) and global keys. Finding statuses are the
// live cases' (data/live.ts); a decision goes to the host, which writes the case, and comes back as new live data.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AskPanel } from './components/AskPanel';
import { CommandPalette } from './components/CommandPalette';
import { Sidebar } from './components/Sidebar';
import { Toast as ToastView } from './components/Toast';
import { TopBand } from './components/TopBand';
import { Icon } from './components/Icon';
import { SectionTabs, sectionOf } from './components/SectionTabs';
import { Celebration, type Win } from './components/Celebration';
import { SampleTutorial } from './components/SampleTutorial';
import { counts, figures, initialStatuses } from './data/derive';
import { vendorById, type Status } from './data/sample';
import { resolve } from './routes';
import { resetFindingsSession } from './screens/Findings';
import { liveRecoveries, useRecoveryState } from './screens/recoveryStore';
import { decisionLabel } from './useTriage';
import { parseHash, runEscape, StoreContext, isTyping, useEscape, useHost, type AskState, type Decision, type FindingsView, type Store, type Toast } from './store';

const SENT: Status[] = ['With vendor', 'Vendor agreed', 'Partly returned', 'Returned', 'Closed (nothing returned)'];

/** Keeps something mounted for `ms` after it closes, so it can play its exit (motion.css `.leaving`). */
function useLeaving(open: boolean, ms: number) {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) { setMounted(true); return; }
    const t = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(t);
  }, [open, ms]);
  return open || mounted;
}

export function App() {
  const [hash, setHash] = useState(location.hash);
  const host = useHost();
  const statuses = initialStatuses();
  const [log, setLog] = useState<Decision[]>([]);
  const [undone, setUndone] = useState<Decision>();
  const [checks, setChecks] = useState<Record<string, boolean[]>>({});
  const [toast, setToast] = useState<Toast | null>(null);
  const [ask, setAsk] = useState<AskState>({ open: false });
  const [palette, setPalette] = useState(false);
  const [findingsView, setFindingsView] = useState<FindingsView>({ grouped: true });
  // Below 1100 px the sidebar is a drawer (responsive.css); it closes on any navigation, Esc or a click on the scrim.
  const [navOpen, setNavOpen] = useState(false);
  useEffect(() => { setNavOpen(false); }, [hash]);
  useEscape(() => setNavOpen(false), navOpen);

  useEffect(() => {
    if (!location.hash) history.replaceState(null, '', '#/home');
    // A view transition lets the sidebar's highlight slide to the new page (motion.css); the page itself animates live.
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => {
      if (!('startViewTransition' in document) || still.matches) return setHash(location.hash);
      // A quick second navigation skips the first transition; that rejection is expected, not an error.
      document.startViewTransition(() => flushSync(() => setHash(location.hash))).ready.catch(() => {});
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const route = useMemo(() => parseHash(hash), [hash]);
  // Leaving Findings ends the triage session, so decided rows leave their tab next time.
  useEffect(() => { if (route.path[0] !== 'findings') resetFindingsSession(); }, [route.path]);

  // Refs so a toast's Undo, created several renders ago, still sees the latest log.
  const ref = useRef({ statuses, log });
  ref.current = { statuses, log };

  const seqRef = useRef(0);
  const decide = useCallback((findingId: string, to: Status, reason?: string) => {
    const { statuses: s, log: l } = ref.current;
    // A request that went to the vendor changes on its recovery, not in triage (the server refuses it too).
    if (SENT.includes(s[findingId]!)) {
      setToast({ id: Date.now(), message: 'This request has gone to the vendor. Change it from its recovery.' });
      return -1;
    }
    if (host.canWrite === false) {
      setToast({ id: Date.now(), message: 'You can view this workspace but not change findings. Ask an owner or bookkeeper.' });
      return -1;
    }
    if (!host.decide(findingId, to, reason)) {
      setToast({ id: Date.now(), message: 'This finding can’t change from here. Open its full case to change it.' });
      return -1;
    }
    const seq = seqRef.current++;
    const next = [...l, { findingId, from: s[findingId], to, reason, seq }];
    ref.current = { statuses: { ...s, [findingId]: to }, log: next };
    setLog(next);
    return seq;
  }, [host]);

  const undo = useCallback((seq?: number) => {
    const { statuses: s, log: l } = ref.current;
    const d = seq === undefined ? l[l.length - 1] : l.find((x) => x.seq === seq);
    if (!d) return undefined;
    // A later decision on the same finding wins; undoing the earlier one only drops it from the log.
    const later = l.some((x) => x.seq > d.seq && x.findingId === d.findingId);
    ref.current = { statuses: later ? s : { ...s, [d.findingId]: d.from }, log: l.filter((x) => x !== d) };
    setLog(ref.current.log);
    if (!later) host.decide(d.findingId, d.from);
    setUndone({ ...d });
    return d;
  }, [host]);

  // One live source (M2): triage statuses plus the recovery store make the recovery list, the figures and the
  // status every screen shows for a finding that became a recovery.
  const rs = useRecoveryState();
  const recs = useMemo(() => liveRecoveries(statuses, rs), [statuses, rs]);
  const shown = useMemo(() => ({ ...statuses, ...Object.fromEntries(recs.map((r) => [r.findingId, r.status])) }), [statuses, recs]);

  // A recovery that turns Returned while you watch is celebrated (Celebration.tsx); ones already returned when the
  // workspace opened are not.
  const [win, setWin] = useState<Win | null>(null);
  const seenStatus = useRef<Map<string, Status> | null>(null);
  useEffect(() => {
    const prev = seenStatus.current;
    seenStatus.current = new Map(recs.map((r) => [r.id, r.status]));
    if (!prev) return;
    const done = recs.find((r) => r.status === 'Returned' && prev.has(r.id) && prev.get(r.id) !== 'Returned');
    if (done) setWin({ recoveryId: done.id, vendor: vendorById(done.vendorId)?.name ?? 'The vendor', cents: done.returned, currency: done.currency });
  }, [recs]);

  const store: Store = {
    route, statuses: shown, recoveries: recs, log, decide, undo, undone,
    checks,
    toggleCheck: (id, i, initial, value) => {
      setChecks((c) => {
        const cur = [...(c[id] ?? initial)];
        cur[i] = value ?? !cur[i];
        return { ...c, [id]: cur };
      });
      // A "Still to confirm" list is stale once the proof changes (re-review n2).
      setToast((t) => (t?.message.startsWith('Still to confirm') ? null : t));
    },
    toast,
    showToast: useCallback((t) => setToast({ ...t, id: Date.now() }), []),
    closeToast: useCallback(() => setToast(null), []),
    ask,
    openAsk: useCallback((a) => setAsk((s) => ({ ...s, ...a, open: true })), []),
    closeAsk: useCallback(() => setAsk((s) => ({ ...s, open: false, question: undefined })), []),
    palette, setPalette,
    findingsView, setFindingsView,
    figures: useMemo(() => figures(statuses, recs), [statuses, recs]),
    counts: useMemo(() => counts(statuses), [statuses]),
  };

  // Global keys: ⌘K search, / Ask Reclaim, Esc closes the top-most thing, ⌘Z undoes the last decision.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p); }
      else if (e.key === 'Escape') { if (runEscape()) e.preventDefault(); }
      else if (isTyping(e)) return;
      else if (e.key === '/' && !mod) { e.preventDefault(); store.openAsk(); }
      else if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        // Say what was undone: the toast that offered it may be gone (m16).
        const d = undo();
        if (d) setToast({ id: Date.now(), message: `Undid: ${decisionLabel(d)}` });
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });

  const paletteShown = useLeaving(palette, 220);
  const askShown = useLeaving(ask.open, 260);
  const live = host.slot(route.path[0]!, route.path[1]);
  const { node, shell } = live !== undefined ? { node: live, shell: undefined } : resolve(route);
  const centred = route.path[0] === 'home';
  // Linear 36: settings replaces the app sidebar and band with its own nav (with Back to app).
  // Full-window pages, as their references are: Linear 36 settings, and Mercury 34's payment review for a finding page.
  const bare = route.path[0] === 'settings' || (route.path[0] === 'findings' && !!route.path[1]);
  const noband = route.path[0] === 'ask'; // Claude's chat has no search band: the page owns the full height
  const section = sectionOf(route.path[0], route.path[1]);
  return (
    <StoreContext.Provider value={store}>
      <div className="v4">
      {shell === false ? <main>{node}</main> : (
        // Home: band and page share Mercury 24's centred 969 column and the band scrolls away (Mercury 48).
        // Every other page: Mercury 12's full-width band, fixed above the page.
        <div className={`app ${ask.open ? 'dock' : ''} ${centred ? 'centred' : ''} ${bare ? 'chromeless' : ''} ${noband ? 'noband' : ''} ${navOpen ? 'nav-open' : ''}`}>
          {!bare && (
            <button type="button" className="nav-btn" aria-label="Menu" aria-expanded={navOpen} onClick={() => setNavOpen((o) => !o)}>
              <Icon name={navOpen ? 'x' : 'panel'} />
            </button>
          )}
          {!bare && navOpen && <div className="nav-scrim" aria-hidden="true" onClick={() => setNavOpen(false)} />}
          {!bare && <Sidebar />}
          {!centred && !bare && !noband && <TopBand />}
          <main className="main" key={route.path.join('/')}>{centred && <TopBand />}{host.notices}{section && <SectionTabs section={section} />}{node}</main>
          {askShown && <AskPanel leaving={!ask.open} />}
          <ToastView />
        </div>
      )}
      {paletteShown && <CommandPalette leaving={!palette} />}
      <SampleTutorial />
      {win && <Celebration win={win} onClose={() => setWin(null)} />}
      </div>
    </StoreContext.Provider>
  );
}
