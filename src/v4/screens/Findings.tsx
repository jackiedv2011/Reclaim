// #/findings  (?tab=review|info|risk|prevention|dismissed|all, ?open=<finding id> opens the drawer)
import { useCallback, useLayoutEffect, useMemo } from 'react';
import { ChipMenu } from '../components/ChipMenu';
import { Drawer } from '../components/Drawer';
import { EmptyState, FindingsTable } from '../components/FindingsTable';
import type { TabDef } from '../components/PageTitle';
import { Icon } from '../components/Icon';
import { Amount, Button, IconButton, Tabs } from '../components/primitives';
import '../styles/v4-findings.css';
import { TRACK_ORDER, isOpen, queue } from '../data/derive';
import { company, totals, vendorById, type Finding, type Status } from '../data/sample';
import { OtherCurrencies } from '../components/OtherCurrencies';
import { navigate, useHost, useStore } from '../store';
import { useTriage } from '../useTriage';

// D2 tabs (amendment 3). Counts are the rows each tab shows (amendment 4).
const active = (s: Status) => isOpen(s) || s === 'Investigating';
const TABS: { id: string; label: string; test: (s: Status, f: Finding) => boolean }[] = [
  { id: 'review', label: 'To review', test: (s) => s === 'Needs review' },
  { id: 'info', label: 'Needs info', test: (s) => s === 'Needs info' },
  { id: 'risk', label: 'Risk', test: (s, f) => f.track === 'Risk' && active(s) },
  { id: 'prevention', label: 'Prevention', test: (s, f) => f.track === 'Prevention' && active(s) },
  { id: 'dismissed', label: 'Dismissed', test: (s) => s === 'Dismissed' },
  { id: 'all', label: 'All', test: () => true },
];

/** The first tab that shows a finding with this status (All when none does). */
export const tabOf = (s: Status, f: Finding) => TABS.find((t) => t.id !== 'all' && t.test(s, f))?.id ?? 'all';

export const findingsHref = (tab: string, open?: string | null) => {
  const q = new URLSearchParams();
  if (tab !== 'review') q.set('tab', tab);
  if (open) q.set('open', open);
  const s = q.toString();
  return `#/findings${s ? `?${s}` : ''}`;
};

/** The triage session: decisions made since this tab came into view. Module scope, so it survives the
 *  drawer expanding to the full page and collapsing back; App resets it when you leave Findings. */
let session: { tab: string; seq: number } | null = null;
let groupingDefaulted = false;
export const resetFindingsSession = () => { session = null; };

/** The rows a tab shows, after the toolbar filters. Findings decided during the session stay put with
 *  their new status, so rows never jump during triage (D4); they leave the tab when you come back to it. */
export function useFindingsList(tabId: string) {
  const { statuses, log, findingsView: view } = useStore();
  const tab = TABS.find((t) => t.id === tabId) ?? TABS[0];
  if (!session || session.tab !== tabId || session.seq > log.length) session = { tab: tabId, seq: log.length };
  const kept = new Set(log.slice(session.seq).map((d) => d.findingId));
  const inTab = queue(statuses, (s, f) => tab.test(s, f) || kept.has(f.id));
  const list = inTab.filter((f) => (!view.track || f.track === view.track) && (!view.vendor || f.vendorId === view.vendor));
  const tabs: TabDef[] = TABS.map((t) => ({ id: t.id, label: t.label, count: queue(statuses, t.test).length, href: findingsHref(t.id) }));
  return { list, inTab, tab, tabs };
}

export function Findings() {
  const { route, statuses, figures, findingsView: view, setFindingsView } = useStore();
  const host = useHost();
  const tabId = route.query.get('tab') ?? 'review';
  const open = route.query.get('open');
  const { list, inTab, tab, tabs } = useFindingsList(tabId);
  const ids = useMemo(() => list.map((f) => f.id), [list]);
  const current = open;

  const onMove = useCallback((id: string | null) => navigate(findingsHref(tabId, id), true), [tabId]);
  const onOpen = useCallback((id: string) => navigate(findingsHref(tabId, id)), [tabId]);
  const { act, move, menuOpen, setMenuOpen } = useTriage({ ids, current, onMove, onOpen });

  const pos = current ? ids.indexOf(current) + 1 : 0;
  const left = list.filter((f) => tab.test(statuses[f.id], f)).length;
  const hidden = inTab.length - list.length;
  const clear = () => setFindingsView({ ...view, track: undefined, vendor: undefined });
  const vendorIds = [...new Set(inTab.map((f) => f.vendorId))];

  // V4 opens on Mercury 01's flat table: grouping starts off once per session; the toolbar toggle still turns it on.
  useLayoutEffect(() => {
    if (groupingDefaulted) return;
    groupingDefaulted = true;
    if (view.grouped) setFindingsView({ ...view, grouped: false });
  }, [view, setFindingsView]);

  // Headline figures are USD only (derive.ts figures, selectors.ts ladder). Money in other currencies, and in none
  // the file names, is listed beside them as on Home, so the list and its totals cover the same findings (QA Q6).
  const others = { 'Flagged for review': totals.others.flagged, 'Payments to verify': totals.others.atRisk, Prevention: [] };
  const fig = (name: 'Flagged for review' | 'Payments to verify' | 'Prevention') => (
    <div className="mf-stat" key={name}><span className="t-ui">{name}</span><Amount className="t-heading ink-1" cents={figures[name]} currency="USD" />
      <OtherCurrencies list={others[name]} className="mf-other" /></div>
  );

  return (
    <div className="page v4-findings">
      <section className="mf-head">
        <div className="mf-titlerow">
          <h1 className="t-title ink-1">Findings</h1>
          <Button onClick={host.importPayments} disabled={!host.canImport}>
            <Icon name="inbox" />Import payments
          </Button>
        </div>
        <div className="mf-toolbar">
          {/* D2 tabs as system pill tabs (out of Mercury 01's "Saved views" chip), then the divider and the filter chips */}
          <Tabs items={tabs.map((t) => ({ ...t, count: t.count || undefined }))} current={tab.id} label="Findings tabs" />
          <span className="mf-vsep" />
          <ChipMenu label="Track" value={view.track} options={TRACK_ORDER.map((t) => ({ id: t, label: t }))}
            onPick={(t) => setFindingsView({ ...view, track: t as typeof view.track })} />
          <ChipMenu label="Vendor" value={view.vendor && vendorById(view.vendor).name}
            options={vendorIds.map((v) => ({ id: v, label: vendorById(v).name }))}
            onPick={(v) => setFindingsView({ ...view, vendor: v })} />
          <div className="mf-tools">
            <IconButton icon="sliders" label="Group by track" aria-pressed={view.grouped}
              onClick={() => setFindingsView({ ...view, grouped: !view.grouped })} />
          </div>
        </div>
      </section>

      {/* Mercury's Net change / Money in / Money out slots carry the three finding-level D2 figures, never summed */}
      <section className="mf-strip">
        {fig('Flagged for review')}{fig('Payments to verify')}{fig('Prevention')}
        <Icon name="chevD" className="mf-more" />
      </section>
      {!!company.source.currencyNotes?.length && (
        <ul className="mf-notes t-small ink-3" aria-label="Currency notes">
          {company.source.currencyNotes.map((t) => <li key={t}>{t}</li>)}
        </ul>
      )}

      {list.length ? (
        <FindingsTable list={list} statuses={statuses} current={current} onOpen={onOpen} grouped={view.grouped}
          riskTag={!view.grouped && view.track !== 'Risk' && tab.id !== 'risk'}
          hideStatus={['review', 'info', 'dismissed'].includes(tab.id) && list.every((f) => tab.test(statuses[f.id], f))} />
      ) : (
        <EmptyState>
          {hidden
            ? <>No findings match. {hidden} {hidden === 1 ? 'is' : 'are'} hidden by filters · <button type="button" className="mf-link" onClick={clear}>Clear filters</button></>
            : tab.id === 'review'
              ? `No findings to review. The next check runs after ${company.source.short} syncs at ${company.source.synced} tomorrow.`
              : `No findings are ${tab.label.toLowerCase()}.`}
        </EmptyState>
      )}
      <div className="mf-foot t-ui">
        {left} {left === 1 ? 'finding' : 'findings'} · {company.source.short}
        {hidden > 0 && list.length > 0 && <span className="ink-3">&nbsp;· {hidden} hidden by filters · <button type="button" className="mf-link" onClick={clear}>Clear filters</button></span>}
        {host.lockedCount > 0 && <span className="ink-3">&nbsp;· {host.lockedCount} more locked on your plan · <a className="mf-link" href="#/plans">See plans</a></span>}
        <span className="mf-pager"><IconButton icon="chevL" label="Previous page" disabled /><IconButton icon="chevR" label="Next page" disabled /></span>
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
