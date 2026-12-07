// #/findings  (?tab=review|info|risk|prevention|dismissed|all, ?open=<finding id> opens the review panel)
// Filters live in the URL too, so Home's links and the back button keep them: ?check=<group> (data/checks.ts),
// ?track=Recoverable|Risk|Prevention, ?vendor=<id>, ?conf=strong|more|weak, ?status=review|info|confirmed|recovery|dismissed.
// Demo simplification (2026-12-06): an intro line, three figures (never summed) with a caption, To review / All as the
// visible tabs (the others still resolve by link), and one compact Filters control in place of the chips.
import { useCallback, useLayoutEffect, useMemo } from 'react';
import { Drawer } from '../components/Drawer';
import { EmptyState, FindingsTable } from '../components/FindingsTable';
import type { TabDef } from '../components/PageTitle';
import { Icon } from '../components/Icon';
import { useMenu } from '../components/useMenu';
import { Amount, IconButton, Tabs } from '../components/primitives';
import '../styles/v4-findings.css';
import { TRACK_ORDER, figureLabel, isOpen, queue } from '../data/derive';
import { CHECK_GROUPS, TRACK_LABEL, checkGroupById, checkGroupOf } from '../data/checks';
import { company, totals, vendorById, type Finding, type Status, type Track } from '../data/sample';
import { OtherCurrencies } from '../components/OtherCurrencies';
import { navigate, useHost, useStore } from '../store';
import { useTriage } from '../useTriage';

// D2 tabs (amendment 3). Counts are the rows each tab shows (amendment 4).
const active = (s: Status) => isOpen(s) || s === 'Investigating';
const TABS: { id: string; label: string; test: (s: Status, f: Finding) => boolean }[] = [
  // The pipeline (2026-12-06): Needs review is everything nobody has confirmed yet; Confirmed — needs evidence is what
  // was confirmed and still needs its proof (or its internal check) before it becomes a recovery case.
  { id: 'review', label: 'Needs review', test: (s) => s === 'Needs review' || s === 'Needs info' },
  { id: 'confirmed', label: 'Confirmed — needs evidence', test: (s) => s === 'Investigating' },
  { id: 'info', label: 'Needs info', test: (s) => s === 'Needs info' },
  { id: 'risk', label: 'Risk', test: (s, f) => f.track === 'Risk' && active(s) },
  { id: 'prevention', label: 'Prevention', test: (s, f) => f.track === 'Prevention' && active(s) },
  { id: 'dismissed', label: 'Dismissed', test: (s) => s === 'Dismissed' },
  { id: 'all', label: 'All', test: () => true },
];
/** The tabs always shown; any other tab shows only while it is the current one (a deep link). */
const VISIBLE = ['review', 'confirmed', 'all'];

/** The first tab that shows a finding with this status (All when none does). */
export const tabOf = (s: Status, f: Finding) => TABS.find((t) => t.id !== 'all' && t.test(s, f))?.id ?? 'all';

// ---------- filters (URL) ----------
const FILTER_KEYS = ['check', 'track', 'vendor', 'conf', 'status'] as const;
type FilterKey = typeof FILTER_KEYS[number];
type Filters = Partial<Record<FilterKey, string>>;

const CONF: Record<string, Finding['verdict']['word']> = { strong: 'Stronger signal', more: 'Needs more evidence', weak: 'Weak signal' };
const STATUS: Record<string, { label: string; test: (s: Status) => boolean }> = {
  review: { label: 'To review', test: (s) => s === 'Needs review' },
  info: { label: 'Needs info', test: (s) => s === 'Needs info' },
  confirmed: { label: 'Confirmed', test: (s) => s === 'Investigating' },
  recovery: { label: 'In a recovery', test: (s) => !isOpen(s) && s !== 'Investigating' && s !== 'Dismissed' && s !== 'Resolved' },
  dismissed: { label: 'Dismissed', test: (s) => s === 'Dismissed' || s === 'Resolved' },
};

const currentFilters = (): Filters => {
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '');
  return Object.fromEntries(FILTER_KEYS.flatMap((k) => (q.get(k) ? [[k, q.get(k)!]] : [])));
};

/** A Findings link. Filters carry over from the current URL unless `filters` replaces them. */
export const findingsHref = (tab: string, open?: string | null, filters: Filters = currentFilters()) => {
  const q = new URLSearchParams();
  if (tab !== 'review') q.set('tab', tab);
  for (const k of FILTER_KEYS) if (filters[k]) q.set(k, filters[k]!);
  if (open) q.set('open', open);
  const s = q.toString();
  return `#/findings${s ? `?${s}` : ''}`;
};

const passes = (f: Finding, s: Status, filt: Filters) =>
  (!filt.check || checkGroupOf(f)?.id === filt.check)
  && (!filt.track || f.track === filt.track)
  && (!filt.vendor || f.vendorId === filt.vendor)
  && (!filt.conf || f.verdict.word === CONF[filt.conf])
  && (!filt.status || !!STATUS[filt.status]?.test(s));

/** The triage session: decisions made since this tab came into view. Module scope, so it survives the
 *  panel expanding to the full page and collapsing back; App resets it when you leave Findings. */
let session: { tab: string; seq: number } | null = null;
let groupingDefaulted = false;
export const resetFindingsSession = () => { session = null; };

/** The rows a tab shows, after the filters. Findings decided during the session stay put with
 *  their new status, so rows never jump during triage (D4); they leave the tab when you come back to it. */
export function useFindingsList(tabId: string) {
  const { statuses, log, route } = useStore();
  const tab = TABS.find((t) => t.id === tabId) ?? TABS[0];
  if (!session || session.tab !== tabId || session.seq > log.length) session = { tab: tabId, seq: log.length };
  const kept = new Set(log.slice(session.seq).map((d) => d.findingId));
  const filt: Filters = Object.fromEntries(FILTER_KEYS.flatMap((k) => (route.query.get(k) ? [[k, route.query.get(k)!]] : [])));
  const inTab = queue(statuses, (s, f) => tab.test(s, f) || kept.has(f.id));
  const list = inTab.filter((f) => passes(f, statuses[f.id], filt));
  const tabs: TabDef[] = TABS.filter((t) => VISIBLE.includes(t.id) || t.id === tab.id)
    .map((t) => ({ id: t.id, label: t.label, count: queue(statuses, t.test).length, href: findingsHref(t.id, null, filt) }));
  return { list, inTab, tab, tabs, filt };
}

export function Findings() {
  const { route, statuses, figures, findingsView: view, setFindingsView } = useStore();
  const host = useHost();
  const tabId = route.query.get('tab') ?? 'review';
  const open = route.query.get('open');
  const { list, inTab, tab, tabs, filt } = useFindingsList(tabId);
  const ids = useMemo(() => list.map((f) => f.id), [list]);
  const current = open;

  const onMove = useCallback((id: string | null) => navigate(findingsHref(tabId, id), true), [tabId]);
  const onOpen = useCallback((id: string) => navigate(findingsHref(tabId, id)), [tabId]);
  // Confirming moves the finding to Confirmed — needs evidence, open, so its evidence is the next thing in view.
  const onConfirmed = useCallback((id: string) => navigate(findingsHref('confirmed', id)), []);
  const { act, move, menuOpen, setMenuOpen } = useTriage({ ids, current, onMove, onOpen, onConfirmed });

  const pos = current ? ids.indexOf(current) + 1 : 0;
  const left = list.filter((f) => tab.test(statuses[f.id], f)).length;
  const hidden = inTab.length - list.length;
  const setFilter = (k: FilterKey, v: string | undefined) => navigate(findingsHref(tabId, null, { ...filt, [k]: v }));
  const clear = () => navigate(findingsHref(tabId, null, {}));
  const vendorIds = [...new Set(inTab.map((f) => f.vendorId))];

  // V4 opens on Mercury 01's flat table: grouping starts off once per session; the toolbar toggle still turns it on.
  useLayoutEffect(() => {
    if (groupingDefaulted) return;
    groupingDefaulted = true;
    if (view.grouped) setFindingsView({ ...view, grouped: false });
  }, [view, setFindingsView]);

  // Headline figures are USD only (derive.ts figures, selectors.ts ladder). Money in other currencies, and in none
  // the file names, is listed beside them as on Home, so the list and its totals cover the same findings (QA Q6).
  // Each is a different question, so the three are never added together.
  const others = { 'Flagged for review': totals.others.flagged, 'Payments to verify': totals.others.atRisk, Prevention: [] };
  const fig = (name: 'Flagged for review' | 'Payments to verify' | 'Prevention') => (
    <div className="mf-stat" key={name}><span className="t-ui">{figureLabel(name, statuses)}</span><Amount className="t-heading ink-1" cents={figures[name]} currency="USD" />
      <OtherCurrencies list={others[name]} className="mf-other" /></div>
  );

  const applied = FILTER_KEYS.filter((k) => filt[k]);
  const valueLabel = (k: FilterKey, v: string) =>
    k === 'check' ? checkGroupById(v)?.label ?? v
      : k === 'track' ? TRACK_LABEL[v as Track] ?? v
        : k === 'vendor' ? vendorById(v)?.name ?? v
          : k === 'conf' ? CONF[v] ?? v
            : STATUS[v]?.label ?? v;

  return (
    <div className="page v4-findings">
      <section className="mf-head">
        <div className="mf-titlerow">
          <div>
            <h1 className="t-title ink-1">Findings</h1>
            <p className="mf-intro t-body ink-2">Review payments that may need a closer look.</p>
          </div>
        </div>
      </section>

      {/* three finding-level figures, never summed */}
      <section className="mf-strip">
        {fig('Flagged for review')}{fig('Payments to verify')}{fig('Prevention')}
      </section>
      <p className="mf-caption t-small ink-3">Flagged amounts need review before you request a refund.</p>
      {!!company.source.currencyNotes?.length && (
        <ul className="mf-notes t-small ink-3" aria-label="Currency notes">
          {company.source.currencyNotes.map((t) => <li key={t}>{t}</li>)}
        </ul>
      )}

      <div className="mf-toolbar">
        <Tabs items={tabs.map((t) => ({ ...t, count: t.count || undefined }))} current={tab.id} label="Findings tabs" />
        <span className="mf-vsep" />
        <FiltersMenu filt={filt} setFilter={setFilter} clear={clear} vendorIds={vendorIds} />
        {applied.map((k) => (
          <span key={k} className="chip on chip-set">
            <span className="chip-main">{valueLabel(k, filt[k]!)}</span>
            <button type="button" className="chip-x" aria-label={`Clear ${k === 'conf' ? 'confidence' : k} filter`} onClick={() => setFilter(k, undefined)}><Icon name="x" /></button>
          </span>
        ))}
        <div className="mf-tools">
          <IconButton icon="sliders" label="Group by kind" aria-pressed={view.grouped}
            onClick={() => setFindingsView({ ...view, grouped: !view.grouped })} />
        </div>
      </div>

      {tab.id === 'confirmed' && list.length > 0 && (
        <p className="mf-caption t-small ink-3">Confirmed findings wait here until their evidence is complete. Open one and add its evidence; it then becomes a recovery case.</p>
      )}
      {list.length ? (
        <FindingsTable list={list} statuses={statuses} current={current} onOpen={onOpen} grouped={view.grouped}
          riskTag={!view.grouped && filt.track !== 'Risk' && tab.id !== 'risk'}
          hideStatus={['review', 'confirmed', 'info', 'dismissed'].includes(tab.id) && list.every((f) => tab.test(statuses[f.id], f))} />
      ) : (
        <EmptyState>
          {hidden
            ? <>No findings match. {hidden} {hidden === 1 ? 'is' : 'are'} hidden by filters · <button type="button" className="mf-link" onClick={clear}>Clear filters</button></>
            : tab.id === 'review'
              // No source syncs on a schedule, so this names no next check time.
              ? <>No findings to review. <a className="mf-link" href={findingsHref('all', null, {})}>See all findings</a></>
              : tab.id === 'confirmed'
                ? <>Nothing is waiting on evidence. Confirm a finding under <a className="mf-link" href={findingsHref('review', null, {})}>Needs review</a> and it comes here until its proof is in.</>
                : `No findings are ${tab.label.toLowerCase()}.`}
        </EmptyState>
      )}
      <div className="mf-foot t-ui">
        {left} {left === 1 ? 'finding' : 'findings'} · {company.source.short}
        {hidden > 0 && list.length > 0 && <span className="ink-3">&nbsp;· {hidden} hidden by filters · <button type="button" className="mf-link" onClick={clear}>Clear filters</button></span>}
        {host.lockedCount > 0 && <span className="ink-3">&nbsp;· {host.lockedCount} more locked on your plan · <a className="mf-link" href="#/plans">See plans</a></span>}
      </div>

      {current && (
        <Drawer
          id={current} position={pos} total={ids.length}
          onStep={move} onClose={() => navigate(findingsHref(tabId))} onExpand={() => navigate(`#/findings/${current}${tabId !== 'review' ? `?tab=${tabId}` : ''}`)}
          onAct={act} menuOpen={menuOpen} setMenuOpen={setMenuOpen}
        />
      )}
    </div>
  );
}

/** One compact Filters control: four selects in a popover. Esc and an outside click close it. */
function FiltersMenu({ filt, setFilter, clear, vendorIds }:
  { filt: Filters; setFilter: (k: FilterKey, v: string | undefined) => void; clear: () => void; vendorIds: string[] }) {
  const { open, ref, toggle } = useMenu();
  const n = FILTER_KEYS.filter((k) => filt[k]).length;
  const select = (k: FilterKey, label: string, options: [string, string][]) => (
    <label className="mf-filter">
      <span className="t-label ink-3">{label}</span>
      <select className="input" value={filt[k] ?? ''} onChange={(e) => setFilter(k, e.target.value || undefined)}>
        <option value="">Any</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
  return (
    <div className="menu-anchor" ref={ref} onKeyDown={(e) => e.stopPropagation()}>
      <button type="button" className={`chip ${n ? 'on' : ''}`} {...toggle}>
        <Icon name="sliders" />Filters{n ? <span className="ct">{n}</span> : null}
      </button>
      {open && (
        <div className="menu mf-filters" role="dialog" aria-label="Filters">
          {select('check', 'Check', CHECK_GROUPS.map((g) => [g.id, g.label]))}
          {select('track', 'Kind', TRACK_ORDER.map((t) => [t, TRACK_LABEL[t]]))}
          {select('status', 'Status', Object.entries(STATUS).map(([v, s]) => [v, s.label]))}
          {select('vendor', 'Vendor', vendorIds.map((v) => [v, vendorById(v).name]))}
          {select('conf', 'Confidence', Object.entries(CONF))}
          {n > 0 && <button type="button" className="mf-link" onClick={clear}>Clear filters</button>}
        </div>
      )}
    </div>
  );
}
