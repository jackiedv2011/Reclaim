// App-wide state shape, hash routing helpers and the Esc stack. State itself lives in App.tsx.
import { createContext, useContext, useEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import type { CaseDetail } from '@/workspace/views/CaseDetail';
import type { Statuses } from './data/derive';
import type { Cents, Recovery, Status, Track } from './data/sample';

/* ---------- routing: #/findings/f-pp-dup?open=x -> { path: ['findings','f-pp-dup'], query } */
export type Route = { path: string[]; query: URLSearchParams };

export function parseHash(hash: string): Route {
  const [p, q = ''] = hash.replace(/^#\/?/, '').split('?');
  const path = p.split('/').filter(Boolean);
  return { path: path.length ? path : ['home'], query: new URLSearchParams(q) };
}

/** Navigate by hash. `replace` keeps auto-advance and drawer steps out of the back stack. */
export function navigate(hash: string, replace = false) {
  if (replace) {
    history.replaceState(null, '', hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else location.hash = hash;
}

/* ---------- store */
export type Decision = { findingId: string; from: Status; to: Status; reason?: string; seq: number };
export type Toast = {
  id: number; message: string;
  /** Reversible: shows Undo and closes after --toast-time. */
  undo?: () => void;
  /** Send delay (D11): seconds left, with a progress line. */
  sendIn?: number;
  /** Message once the send delay ends, e.g. 'Sent from dana@copperkettle.cafe'. */
  sentMessage?: string;
  /** The next step, as a link: e.g. a confirmed finding points to Recoveries. */
  next?: { label: string; href: string };
};
export type AskState = { open: boolean; scopeVendorId?: string; question?: string };
/** Findings toolbar: filters and grouping, shared by the list, the drawer and the full page. */
export type FindingsView = { track?: Track; vendor?: string; grouped: boolean };

export type Store = {
  route: Route;
  /** Every finding's status: triage decisions, and for a finding in recovery its recovery's live status. */
  statuses: Statuses;
  /** The one live recovery list (sample + confirmed this session), with recoveryStore statuses. */
  recoveries: Recovery[];
  log: Decision[];
  /** Records a decision and returns its seq, so its toast undoes exactly that decision (m16). */
  decide: (findingId: string, to: Status, reason?: string) => number;
  /** Undoes the decision with this seq, or the newest one (⌘Z). */
  undo: (seq?: number) => Decision | undefined;
  /** Last undone decision; screens use it to bring the finding back into view. */
  undone?: Decision;
  checks: Record<string, boolean[]>;
  /** Toggles proof item i, or sets it to `value` (a written note is done once it has text, D5). */
  toggleCheck: (findingId: string, i: number, initial: boolean[], value?: boolean) => void;
  toast: Toast | null;
  showToast: (t: Omit<Toast, 'id'>) => void;
  closeToast: () => void;
  ask: AskState;
  openAsk: (a?: Omit<AskState, 'open'>) => void;
  closeAsk: () => void;
  palette: boolean;
  findingsView: FindingsView;
  setFindingsView: (v: FindingsView) => void;
  setPalette: (open: boolean) => void;
  figures: Record<string, Cents>;
  counts: { findings: number };
};

export const StoreContext = createContext<Store>(null as unknown as Store);
export const useStore = () => useContext(StoreContext);

/* ---------- host: the live app V4 runs inside. Every change to a case goes through it, never V4 state. */
export type Host = {
  /** Writes a triage decision to the live case (confirm, needs info, dismiss, resolve, or back to review).
   *  False when the case can't take it from triage (a request is out, or it isn't an internal review). */
  decide: (findingId: string, to: Status, reason?: string) => boolean;
  canImport: boolean;
  /** False for a workspace Viewer: case changes are hidden here and refused by the server (403). Absent means yes. */
  canWrite?: boolean;
  importPayments: () => void;
  /** Live screens V4 does not draw itself yet, by top-level route ('recoveries', 'audits', 'case', …). */
  slot: (top: string, id?: string) => ReactNode | undefined;
  /** Findings the plan hides: counted, never described. */
  lockedCount: number;
  /** Everything the live case page takes for one finding: its case state, records, sender, approval role and every
   *  recovery handler (approve, submit for approval, Gmail send, follow-ups, vendor replies, settlements, close).
   *  Null for a finding the plan locks. V4's recovery screens act only through these. */
  caseProps: (findingId: string) => ComponentProps<typeof CaseDetail> | null;
  /** Notices the live app shows above every page (imports, storage, account). */
  notices?: ReactNode;
};
export const HostContext = createContext<Host>(null as unknown as Host);
export const useHost = () => useContext(HostContext);

/* ---------- Esc closes the top-most open thing (menu > palette > drawer > panel) */
const escStack: (() => void)[] = [];

export function useEscape(handler: () => void, active = true) {
  const ref = useRef(handler);
  ref.current = handler;
  // Stack order = order of becoming active, so a menu opened inside the drawer closes first.
  useEffect(() => {
    if (!active) return;
    const fn = () => ref.current();
    escStack.push(fn);
    return () => {
      const i = escStack.lastIndexOf(fn);
      if (i >= 0) escStack.splice(i, 1);
    };
  }, [active]);
}

export function runEscape(): boolean {
  const top = escStack[escStack.length - 1];
  if (!top) return false;
  top();
  return true;
}

/** True while typing in a field, so single-key shortcuts stay quiet. */
export const isTyping = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  // Checkboxes and radios take no text, so shortcuts stay live after ticking a proof item (re-review N1).
  if (t instanceof HTMLInputElement && (t.type === 'checkbox' || t.type === 'radio')) return false;
  return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
};
