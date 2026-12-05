// #/vendors  (?open=<vendor id> opens the quick preview; ?items=1 and ?bank=1 filter, ?sort=name sorts by name)
// One-line rows (44, 20 px monogram), most paid first. "Open" says in words what is open with each vendor;
// only a changed bank account is set in risk ink. Footer counts, never sums (D2, D12: spend is not recovery money).
import { ListFooter } from '../components/FindingsTable';
import { Icon } from '../components/Icon';
import { PageTitle } from '../components/PageTitle';
import { Amount, IconButton, Monogram } from '../components/primitives';
import { VendorPreview } from '../components/VendorPreview';
import { openFindings, vendorBank, vendorOrder, vendorRecoveries } from '../data/vendors-extra';
import { company } from '../data/sample';
import { day } from '../format';
import { navigate, useStore } from '../store';
import '../styles/records.css';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function Vendors() {
  const { route, statuses, showToast } = useStore();
  const q = route.query;
  const open = q.get('open');
  const items = q.get('items') === '1';
  const bankOnly = q.get('bank') === '1';
  const byName = q.get('sort') === 'name';
  const href = (over: Record<string, string | null>) => {
    const next = new URLSearchParams(q);
    for (const [k, v] of Object.entries(over)) { if (v) next.set(k, v); else next.delete(k); }
    return `#/vendors${next.toString() ? `?${next}` : ''}`;
  };
  const hasOpen = (id: string) => openFindings(id, (f) => statuses[f]).length + vendorRecoveries(id).length > 0;
  const list = vendorOrder
    .filter((v) => (!items || hasOpen(v.id)) && (!bankOnly || !!vendorBank[v.id].change))
    .sort((a, b) => (byName ? a.name.localeCompare(b.name) : 0));
  const filtered = items || bankOnly;
  const toggle = (k: string, on: boolean, label: string) => (
    <a className={`fchip ${on ? 'on' : ''}`} href={href({ [k]: on ? null : '1', open: null })} aria-pressed={on}>
      {on ? <>{label}<Icon name="x" /></> : <><Icon name="plus" />{label}</>}
    </a>
  );

  return (
    <div className="page">
      <div className="phead">
        <PageTitle title="Vendors" sub={`Paid ${company.source.covers}`} />
        <div className="toolbar">
          {toggle('items', items, 'Open items')}
          {toggle('bank', bankOnly, 'Bank changed')}
          {filtered && <a className="fchip" href={href({ items: null, bank: null, open: null })}>Clear filters</a>}
          <span className="sp" />
          <a className="fchip" href={href({ sort: byName ? null : 'name' })}>Sort: {byName ? 'Name' : 'Paid this year'}</a>
        </div>
      </div>

      <div className="tbl vendors" role="grid" aria-label="Vendors">
        <div className="th" role="row">
          <span /><span>Vendor</span><span className="r">Paid this year</span><span className="c-method">Open</span>
          <span className="r">Payments</span><span className="r">Average bill</span><span className="r">Last paid</span>
        </div>
        {list.map((v) => {
          const fs = openFindings(v.id, (id) => statuses[id]);
          const rs = vendorRecoveries(v.id);
          const bank = vendorBank[v.id];
          const cur = v.id === open;
          const openText = [fs.length && plural(fs.length, 'finding', 'findings'), rs.length && plural(rs.length, 'recovery', 'recoveries')].filter(Boolean).join(' · ');
          const go = () => navigate(`#/vendors?open=${v.id}`);
          return (
            <div key={v.id} role="row" tabIndex={0} aria-selected={cur} className={`tr ${cur ? 'cur' : ''}`}
              onClick={go} onKeyDown={(e) => { if (e.key === 'Enter') go(); }}>
              <span className="c-mono"><Monogram initials={v.initials} /></span>
              <span>{v.name}<span className="ink3">&nbsp;· {v.category}</span></span>
              <span className="r"><Amount cents={v.paidThisYear} /></span>
              <span className={`c-method ${bank.change ? 'risk-words' : 'ink2'}`}>
                {bank.change ? `Bank details changed ${day(bank.change.on)}` : openText}
              </span>
              <span className="r ink2">{v.payments}</span>
              <span className="r"><Amount cents={v.averageBill} /></span>
              <span className="r ink3 meta">{day(v.lastPaid)}</span>
            </div>
          );
        })}
      </div>

      <ListFooter>
        {filtered ? `${list.length} ${list.length === 1 ? 'vendor' : 'vendors'} in this view` : <>1–{list.length} of {company.source.vendors} vendors
          <span className="pager"><IconButton icon="back" label="Previous page" disabled />
            {/* shortcut: the preview holds the vendors paid most; the product pages through all of them */}
            <IconButton icon="chev" label="Next page" onClick={() => showToast({ message: `This preview holds the ${vendorOrder.length} vendors paid most this year. The product loads the other ${company.source.vendors - vendorOrder.length} on the next page.` })} /></span></>}
      </ListFooter>

      {open && (
        <VendorPreview id={open} list={list}
          onMove={(id) => navigate(href({ open: id }), true)} onClose={() => navigate(href({ open: null }))} />
      )}
    </div>
  );
}
