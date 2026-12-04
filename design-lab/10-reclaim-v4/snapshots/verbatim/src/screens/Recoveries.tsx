// #/recoveries  (?tab=all|ready|approved|vendor|returned|closed)  V4: a verbatim copy of Linear's issue list (linear/02,
// /04) on Linear's inset canvas. Linear's header row, its view-tab pills ("All" in Linear's "All issues" slot, grouped by
// D2 status, then Reclaim's D2 tabs, grouped by whose turn, D10), the right-hand filter and display buttons (vendor
// filter, grouping), group bands and 44 px rows: id (the bill), status icon (D2), title (vendor › who acts next),
// label chips (status, amount), assignee avatar (whose turn) and date. Hover fills the row and shows Linear's checkbox.
import { Fragment, useState } from 'react';
import { Amount } from '../components/primitives';
import { turn, type Turn } from '../data/recoveries-extra';
import { people, vendorById, type Recovery, type Status } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useStore } from '../store';
import { LI } from '../v4/recoveries/icons';
import { Av, billOf, LinearStatus } from '../v4/recoveries/linear';
import { eventsOf, liveOf, openDraft, useRecoveryState } from './recoveryStore';
import '../styles/recoveries.css';

const ORDER: Status[] = ['Ready to request', 'Approved', 'With vendor', 'Vendor agreed', 'Partly returned', 'Returned', 'Closed (nothing returned)'];

const TABS: { id: string; label: string; has: Status[] }[] = [
  { id: 'all', label: 'All', has: ORDER },
  { id: 'ready', label: 'Ready to request', has: ['Ready to request'] },
  { id: 'approved', label: 'Approved', has: ['Approved'] },
  { id: 'vendor', label: 'With vendor', has: ['With vendor', 'Vendor agreed', 'Partly returned'] },
  { id: 'returned', label: 'Returned', has: ['Returned'] },
  { id: 'closed', label: 'Closed', has: ['Closed (nothing returned)'] },
];

type Group = { key: string; name: string; icon: Status | 'dana' | 'marco'; test: (x: { r: Recovery; t: Turn }) => boolean };

const BY_TURN: Group[] = [
  { key: 'you', name: 'Your turn', icon: 'dana' },
  { key: 'marco', name: 'Waiting on Marco', icon: 'marco' },
  { key: 'approved', name: 'Approved, not sent yet', icon: 'Approved' as Status },
  { key: 'vendor', name: 'With vendors', icon: 'With vendor' as Status },
  { key: 'closed', name: 'Closed', icon: 'Closed (nothing returned)' as Status },
].map((g) => ({ ...g, icon: g.icon as Group['icon'], test: (x: { t: Turn }) => x.t.who === g.key }));

const BY_STATUS: Group[] = ORDER.map((st) => ({ key: st, name: st, icon: st, test: (x) => x.r.status === st }));

const href = (tab: string) => `#/recoveries${tab === 'all' ? '' : `?tab=${tab}`}`;

const whoAvatar = (t: Turn, r: Recovery) =>
  t.who === 'you' ? <Av initials={people.dana.initials} /> : t.who === 'marco' || t.who === 'approved' ? <Av initials={people.marco.initials} tone="m" />
    : t.who === 'vendor' ? <Av initials={vendorById(r.vendorId).initials} tone="v" /> : <span className="ln-av none" />;

export function Recoveries() {
  const s = useRecoveryState();
  const { route, recoveries } = useStore();
  const [grouped, setGrouped] = useState(true);
  const [vendor, setVendor] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  useEscape(() => setMenu(false), menu);
  const all = recoveries.map((r) => ({ r, t: turn(r, liveOf(s, r.id), !!openDraft(s, r)) }));
  const tab = TABS.find((t) => t.id === route.query.get('tab')) ?? TABS[0];
  const rows = all.filter((x) => tab.has.includes(x.r.status) && (!vendor || x.r.vendorId === vendor));
  const yours = all.filter((x) => x.t.who === 'you').length; // the sidebar's Recoveries count
  const groupSet = tab.id === 'all' ? BY_STATUS : BY_TURN;
  const groups = grouped ? groupSet.map((g) => ({ ...g, list: rows.filter(g.test) })) : [{ ...groupSet[0], name: '', list: rows }];
  const vendorIds = [...new Set(all.map((x) => x.r.vendorId))];

  return (
    <div className="ln-frame">
    <div className="v4-rc ln">
      <header className="ln-head">
        <span className="ln-team" aria-hidden="true" />
        <h1>Recoveries</h1>
        <span className="ln-crumb-sub">{yours} waiting on you</span>
        <span className="ln-right"><span className="ln-ib"><LI n="bell" /></span></span>
      </header>

      <div className="ln-tabrow">
        <nav className="ln-tabs" aria-label="Recovery status">
          {TABS.map((t) => {
            const n = all.filter((x) => t.has.includes(x.r.status)).length;
            return (
              <a key={t.id} href={href(t.id)} className={`ln-tab ${t.id === tab.id ? 'sel' : ''}`} aria-current={t.id === tab.id ? 'page' : undefined}>
                {t.label}{n > 0 && <span className="ct">{n}</span>}
              </a>
            );
          })}
          <span className="ln-ib ghost" aria-hidden="true"><LI n="layers" /></span>
        </nav>
        <span className="ln-right">
          <span className="menu-anchor">
            <button type="button" className={`ln-ib ring ${vendor ? 'dot' : ''}`} aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}
              title={vendor ? `Vendor: ${vendorById(vendor).name}` : 'Filter by vendor'} aria-label="Filter by vendor"><LI n="filter" /></button>
            {menu && (
              <div className="menu down ln-menu" role="menu">
                <p className="menu-label">Vendor</p>
                <button type="button" role="menuitemradio" aria-checked={!vendor} onClick={() => { setVendor(null); setMenu(false); }}>All vendors</button>
                {vendorIds.map((id) => (
                  <button key={id} type="button" role="menuitemradio" aria-checked={vendor === id} onClick={() => { setVendor(id); setMenu(false); }}>
                    {vendorById(id).name}{vendor === id && <LI n="check" className="kn" />}
                  </button>
                ))}
              </div>
            )}
          </span>
          <button type="button" className={`ln-ib ring ${grouped ? 'dot' : ''}`} aria-pressed={grouped} onClick={() => setGrouped(!grouped)}
            title={grouped ? `Grouped by ${tab.id === 'all' ? 'status' : 'whose turn'}` : 'Not grouped'} aria-label={`Group by ${tab.id === 'all' ? 'status' : 'whose turn'}`}><LI n="display" /></button>
        </span>
      </div>

      {rows.length ? (
        <div className="ln-list" role="table" aria-label={`Recoveries · ${tab.label}`}>
          {groups.map((g) => g.list.length > 0 && (
            <Fragment key={g.key}>
              {g.name && (
                <div className="ln-band" role="row">
                  <span role="rowheader" className="ln-band-in">
                    <LI n="caret" className="cr" />
                    {g.icon === 'dana' ? <Av initials={people.dana.initials} /> : g.icon === 'marco' ? <Av initials={people.marco.initials} tone="m" /> : <LinearStatus status={g.icon} />}
                    <span className="nm">{g.name}</span>
                    <span className="ct">{g.list.length}</span>
                  </span>
                </div>
              )}
              {g.list.map(({ r, t }) => {
                const v = vendorById(r.vendorId);
                const open = () => navigate(`#/recoveries/${r.id}`);
                return (
                  <div key={r.id} role="row" className="ln-row" tabIndex={0} aria-label={`${v.name}, ${r.title}`} onClick={open}
                    onKeyDown={(e) => { if (e.key === 'Enter') open(); }}>
                    <span className="ln-check" aria-hidden="true" />
                    <span role="cell" className="ln-id">{billOf(r)}</span>
                    <span role="cell"><LinearStatus status={r.status} /></span>
                    <span role="cell" className="ln-title"><b>{v.name}</b><span className="par"><LI n="chevR" />{t.line}</span></span>
                    <span role="cell" className="ln-chip st" data-s={r.status}><i />{r.status}</span>
                    <span role="cell" className="ln-chip"><Amount cents={r.requested} /></span>
                    <span role="cell">{whoAvatar(t, r)}</span>
                    <span role="cell" className="ln-date">{day(eventsOf(s, r.id)[0].date)}</span>
                  </div>
                );
              })}
            </Fragment>
          ))}
        </div>
      ) : (
        <p className="ln-empty">{vendor ? `No recoveries with ${vendorById(vendor).name} here.`
          : tab.id === 'all' ? 'No recoveries yet.' : `No recoveries are ${tab.label.toLowerCase()}${tab.id === 'returned' || tab.id === 'closed' ? ' yet' : ''}.`}</p>
      )}
    </div>
    </div>
  );
}
