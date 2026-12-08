// #/recoveries  (?tab=all|ready|approved|vendor|returned|closed)  V4: Linear's issue list (linear/02, /04) drawn with the
// system. Linear's header row, its view tabs (system pill tabs; "All" in Linear's "All issues" slot, grouped by D2 status,
// then Reclaim's D2 tabs, grouped by whose turn, D10), the right-hand filter and display chips (vendor filter, grouping),
// group bands and 44 px rows: bill number, title (vendor › who acts next), then Linear's label slot (status tag, amount),
// whose turn (avatar) and date. Hover fills the row and shows Linear's checkbox.
import { Fragment, useState } from 'react';
import { Icon } from '../components/Icon';
import { StatusGlyph } from '../components/StatusGlyph';
import { Amount, Avatar, Chip, Tabs, vendorHue } from '../components/primitives';
import { RECOVERING } from '../data/derive';
import { approverName, turn, type Turn } from '../data/recoveries-extra';
import { findings, people, vendorById, type Recovery, type Status } from '../data/sample';
import { day } from '../format';
import { navigate, useEscape, useHost, useStore } from '../store';
import { billOf } from '../v4/recoveries/linear';
import { liveOf, openDraft, useRecoveryState } from './recoveryStore';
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

type Group = { key: string; name: string; who?: 'preparer' | 'approver'; test: (x: { r: Recovery; t: Turn }) => boolean };

const byTurn = (): Group[] => [
  { key: 'you', name: 'Your turn', who: 'preparer' as const },
  { key: 'approver', name: `Waiting on ${approverName()}`, who: 'approver' as const },
  { key: 'approved', name: 'Approved, not sent yet' },
  { key: 'vendor', name: 'With vendors' },
  { key: 'closed', name: 'Closed' },
].map((g) => ({ ...g, test: (x: { t: Turn }) => x.t.who === g.key }));

/** The All tab groups by the other tabs, so "With vendor" counts the same rows (With vendor, Vendor agreed, Partly returned) in both. */
const BY_STATUS: Group[] = TABS.slice(1).map((t) => ({ key: t.id, name: t.label, test: (x) => t.has.includes(x.r.status) }));

/** Asked for: approved or further, so the request amount is real and the outstanding figure means something. */
const sentOf = (r: Recovery) => ([...RECOVERING, 'Returned'] as Status[]).includes(r.status);

const href = (tab: string) => `#/recoveries${tab === 'all' ? '' : `?tab=${tab}`}`;

const whoAvatar = (t: Turn, r: Recovery) =>
  t.who === 'you' || t.who === 'approved' ? <Avatar initials={people.preparer.initials} /> : t.who === 'approver' ? <Avatar initials={people.approver.initials} />
    : t.who === 'vendor' ? <Avatar initials={vendorById(r.vendorId).initials} hue={vendorHue(r.vendorId)} /> : <span className="rc-noav" />;

export function Recoveries() {
  const s = useRecoveryState();
  const host = useHost();
  const { route, recoveries, figures, statuses } = useStore();
  const [grouped, setGrouped] = useState(true);
  const [vendor, setVendor] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  useEscape(() => setMenu(false), menu);
  const all = recoveries.map((r) => ({ r, t: turn(r, liveOf(s, r.id, host.caseProps(r.findingId)?.state), !!openDraft(s, r)) }));
  const tab = TABS.find((t) => t.id === route.query.get('tab')) ?? TABS[0];
  const rows = all.filter((x) => tab.has.includes(x.r.status) && (!vendor || x.r.vendorId === vendor));
  const groupSet = tab.id === 'all' ? BY_STATUS : byTurn();
  const groups = grouped ? groupSet.map((g) => ({ ...g, list: rows.filter(g.test) })) : [{ ...groupSet[0], name: '', list: rows }];
  const vendorIds = [...new Set(all.map((x) => x.r.vendorId))];
  const by = tab.id === 'all' ? 'status' : 'whose turn';
  // The summary: what was asked for, what came back, what is still owed (the same figures Home shows), and the next step.
  const asked = all.filter((x) => x.r.currency === 'USD' && sentOf(x.r));
  const requested = asked.reduce((a, x) => a + x.r.requested, 0);
  // Confirmed money findings with no recovery yet: they need their evidence on the case page first (CaseNextStep).
  const needEvidence = findings.filter((f) => f.track === 'Recoverable' && statuses[f.id] === 'Investigating'
    && !recoveries.some((r) => r.findingId === f.id) && !!host?.caseProps(f.id));
  const nextUp = all.find((x) => x.t.who === 'you' || x.t.who === 'approved') ?? all.find((x) => x.t.who === 'approver') ?? all.find((x) => x.t.who === 'vendor');

  return (
    <div className="v4-rc">
      {/* The page title and "N waiting on you" sit above the section tabs (SectionTabs), aligned with Findings. */}
      {all.length > 0 && (
        <section className="rc-summary" aria-label="Recovery summary">
          <div><p className="t-label ink-3">Requested</p><p className="rc-fig"><Amount cents={requested} currency="USD" /></p></div>
          <div><p className="t-label ink-3">Returned</p><p className="rc-fig"><Amount cents={figures.Returned ?? 0} currency="USD" /></p></div>
          <div><p className="t-label ink-3">Still outstanding</p><p className="rc-fig"><Amount cents={figures.Outstanding ?? 0} currency="USD" /></p></div>
          <div className="rc-next"><p className="t-label ink-3">Next step</p>
            {nextUp ? <a href={`#/recoveries/${nextUp.r.id}`}><b>{vendorById(nextUp.r.vendorId).name}</b> · {nextUp.t.line}</a>
              : <p className="ink-2">Nothing waiting.</p>}
          </div>
        </section>
      )}

      {needEvidence.length > 0 && (
        <p className="rc-pending" role="note">
          <b>{needEvidence.length === 1 ? '1 confirmed finding needs' : `${needEvidence.length} confirmed findings need`} evidence</b> before you can ask for the money:{' '}
          {needEvidence.map((f, i) => <Fragment key={f.id}>{i ? ', ' : ''}<a href={`#/case/${f.id}`}>{vendorById(f.vendorId).name}</a></Fragment>)}
        </p>
      )}

      <div className="rc-tabrow">
        <Tabs label="Recovery status" current={tab.id} items={TABS.map((t) => {
          const n = all.filter((x) => t.has.includes(x.r.status)).length;
          return { id: t.id, label: t.label, href: href(t.id), count: n || undefined };
        })} />
        <span className="rc-right">
          <span className="menu-anchor">
            <Chip icon="filter" on={!!vendor} aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              {vendor ? vendorById(vendor).name : 'Vendor'}
            </Chip>
            {menu && (
              <div className="menu down rc-menu" role="menu">
                <p className="menu-label">Vendor</p>
                <button type="button" role="menuitemradio" aria-checked={!vendor} onClick={() => { setVendor(null); setMenu(false); }}>All vendors</button>
                {vendorIds.map((id) => (
                  <button key={id} type="button" role="menuitemradio" aria-checked={vendor === id} onClick={() => { setVendor(id); setMenu(false); }}>
                    {vendorById(id).name}{vendor === id && <Icon name="check" className="kn" />}
                  </button>
                ))}
              </div>
            )}
          </span>
          <Chip icon="sliders" caret={false} on={grouped} onClick={() => setGrouped(!grouped)} aria-label={`Group by ${by}`}>
            {grouped ? `Grouped by ${by}` : 'Not grouped'}
          </Chip>
        </span>
      </div>

      {rows.length ? (
        <div className="rc-list" role="table" aria-label={`Recoveries · ${tab.label}`}>
          {groups.map((g) => g.list.length > 0 && (
            <Fragment key={g.key}>
              {g.name && (
                <div className="rc-band" role="row">
                  <span role="rowheader" className="rc-band-in">
                    <Icon name="chevD" />
                    {g.who && <Avatar initials={people[g.who].initials} />}
                    <span className="nm">{g.name}</span>
                    <span className="ink-3">{g.list.length}</span>
                  </span>
                </div>
              )}
              {g.list.map(({ r, t }) => {
                const v = vendorById(r.vendorId);
                const open = () => navigate(`#/recoveries/${r.id}`);
                return (
                  <div key={r.id} role="row" className="rc-row" tabIndex={0} aria-label={`${v.name}, ${r.title}`} onClick={open}
                    onKeyDown={(e) => { if (e.key === 'Enter') open(); }}>
                    <span className="rc-check" aria-hidden="true" />
                    <span role="cell" className="rc-id t-mono" title={billOf(r)}>{billOf(r)}</span>
                    <span role="cell" className="rc-title"><b>{v.name}</b><Icon name="chevR" /><span className="par">{t.line}</span></span>
                    <span role="cell"><StatusGlyph status={r.status} /></span>
                    {/* Returned in full shows what came back; anything still with the vendor shows what is outstanding. */}
                    <span role="cell" className="rc-amt" title={r.status === 'Returned' ? 'Returned' : sentOf(r) ? 'Still outstanding' : 'To request'}>
                      <Amount cents={r.status === 'Returned' ? r.returned : sentOf(r) ? r.outstanding : r.requested} currency={r.currency} />
                      {r.status === 'Returned'
                        ? <span className="rc-orig t-label ink-3">{r.outstanding > 0 ? <>Returned · <Amount cents={r.outstanding} currency={r.currency} /> not back</> : 'Returned in full'}</span>
                        : sentOf(r) && r.outstanding !== r.requested && <span className="rc-orig t-label ink-3">Original request <Amount cents={r.requested} currency={r.currency} /></span>}
                    </span>
                    <span role="cell">{whoAvatar(t, r)}</span>
                    <span role="cell" className="rc-date">{r.activity[0] ? day(r.activity[0].date) : ''}</span>
                  </div>
                );
              })}
            </Fragment>
          ))}
        </div>
      ) : (
        !all.length ? (
          <p className="rc-empty">A recovery starts when you confirm a finding and choose to ask the vendor for the money back.{' '}
            <a href="#/findings">Review findings</a></p>
        ) : (
          <p className="rc-empty">{vendor ? `No recoveries with ${vendorById(vendor).name} here.`
            : tab.id === 'all' ? 'No recoveries yet.' : `No recoveries are ${tab.label.toLowerCase()}${tab.id === 'returned' || tab.id === 'closed' ? ' yet' : ''}.`}</p>
        )
      )}
    </div>
  );
}
