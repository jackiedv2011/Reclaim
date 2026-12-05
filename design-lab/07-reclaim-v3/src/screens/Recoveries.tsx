// #/recoveries  (?tab=ready|approved|vendor|returned|closed)  D2's Recoveries tabs (M4), the same Tabs as Findings,
// with counts that are the rows each tab shows. Who acts next stays visible: in the Next column, and as the
// "Group: Whose turn" option (D10). Same table grammar as Findings: 44 rows, 36 header, a count-only footer.
import { Fragment, useState } from 'react';
import { GroupHeader, ListFooter } from '../components/FindingsTable';
import { PageTitle, Tabs, type TabDef } from '../components/PageTitle';
import { StatusGlyph } from '../components/StatusGlyph';
import { Amount, Monogram } from '../components/primitives';
import { turn, type Turn } from '../data/recoveries-extra';
import { vendorById, type Status } from '../data/sample';
import { day } from '../format';
import { navigate, useStore } from '../store';
import { eventsOf, liveOf, openDraft, useRecoveryState } from './recoveryStore';
import '../styles/recoveries.css';

const TABS: { id: string; label: string; has: Status[] }[] = [
  { id: 'ready', label: 'Ready to request', has: ['Ready to request'] },
  { id: 'approved', label: 'Approved', has: ['Approved'] },
  { id: 'vendor', label: 'With vendor', has: ['With vendor', 'Vendor agreed', 'Partly returned'] },
  { id: 'returned', label: 'Returned', has: ['Returned'] },
  { id: 'closed', label: 'Closed', has: ['Closed (nothing returned)'] },
];

const GROUPS: { who: Turn['who']; name: string }[] = [
  { who: 'you', name: 'Your turn' },
  { who: 'marco', name: 'Waiting on Marco' },
  { who: 'approved', name: 'Approved, not sent yet' },
  { who: 'vendor', name: 'With vendors' },
  { who: 'closed', name: 'Closed' },
];

const href = (tab: string) => `#/recoveries${tab === 'ready' ? '' : `?tab=${tab}`}`;

export function Recoveries() {
  const s = useRecoveryState();
  const { route, recoveries } = useStore();
  const [grouped, setGrouped] = useState(true);
  const all = recoveries.map((r) => ({ r, live: liveOf(s, r.id), t: turn(r, liveOf(s, r.id), !!openDraft(s, r)) }));
  const tab = TABS.find((t) => t.id === route.query.get('tab')) ?? TABS[0];
  const rows = all.filter((x) => tab.has.includes(x.r.status));
  const tabs: TabDef[] = TABS.map((t) => ({ id: t.id, label: t.label, count: all.filter((x) => t.has.includes(x.r.status)).length, href: href(t.id) }));
  const yours = all.filter((x) => x.t.who === 'you').length; // the sidebar's Recoveries count
  const groups = grouped ? GROUPS.map((g) => ({ ...g, list: rows.filter((x) => x.t.who === g.who) })) : [{ who: 'you', name: '', list: rows }];

  return (
    <div className="page">
      <div className="phead rc-listhead">
        <PageTitle title="Recoveries" sub={`${yours} waiting on you across all tabs`} />
        <Tabs tabs={tabs} current={tab.id} />
        <div className="toolbar">
          <button type="button" className="fchip" aria-pressed={grouped} onClick={() => setGrouped(!grouped)}>
            Group: {grouped ? 'Whose turn' : 'None'}
          </button>
        </div>
      </div>
      {rows.length ? (
        <div className="tbl rc-tbl" role="table" aria-label={`Recoveries · ${tab.label}`}>
          <div className="th" role="row">
            <span role="columnheader" /><span role="columnheader">Vendor</span><span role="columnheader">Recovery</span>
            <span role="columnheader" className="r">Amount</span><span role="columnheader">Status</span>
            <span role="columnheader">Next</span><span role="columnheader" className="r">Updated</span>
          </div>
          {groups.map((g) => g.list.length > 0 && (
            <Fragment key={g.who}>
              {g.name && <GroupHeader name={g.name} count={g.list.length} />}
              {g.list.map(({ r, t }) => {
                const v = vendorById(r.vendorId);
                const open = () => navigate(`#/recoveries/${r.id}`);
                return (
                  <div key={r.id} role="row" className="tr" tabIndex={0} aria-label={`${v.name}, ${r.title}`} onClick={open}
                    onKeyDown={(e) => { if (e.key === 'Enter') open(); }}>
                    <span role="cell"><Monogram initials={v.initials} /></span>
                    <span role="cell">{v.name}</span>
                    <span role="cell" className="ink2">{r.title}</span>
                    <span role="cell" className="r"><Amount cents={r.requested} /></span>
                    <span role="cell"><StatusGlyph status={r.status} /></span>
                    <span role="cell" className="ink2">{t.line}</span>
                    <span role="cell" className="r ink3 meta">{day(eventsOf(s, r.id)[0].date)}</span>
                  </div>
                );
              })}
            </Fragment>
          ))}
        </div>
      ) : (
        <div className="empty">No recoveries are {tab.label.toLowerCase()}{tab.id === 'returned' || tab.id === 'closed' ? ' yet' : ''}.</div>
      )}
      <ListFooter>{rows.length} {rows.length === 1 ? 'recovery' : 'recoveries'}</ListFooter>
    </div>
  );
}
