// #/vendors  (?open=<vendor id> opens the quick preview; ?items=1 and ?bank=1 filter, ?sort=name sorts by name)
// V4 copies Mercury 01's table system: 25 px title with a pill action, 32 px chips with a divider and right-hand
// tools, the 75 px summary strip, a 41 px header and 50 px rows (checkbox, date, 28 px logo, name with its pink
// tag, amount on one right edge, account, method, the 208 px category select, the round + button).
// Strip slots carry counts, never a sum of spend (D2, D12).
import { ListFooter } from '../components/FindingsTable';
import { Amount, Monogram } from '../components/primitives';
import { VendorPreview } from '../components/VendorPreview';
import { openFindings, vendorBank, vendorOrder, vendorRecoveries } from '../data/vendors-extra';
import { company } from '../data/sample';
import { day } from '../format';
import { navigate, useStore } from '../store';
import { RI } from '../v4/records/icons';
import '../styles/records.css';

// Mercury 01 fills the window: 15 rows a page. shortcut: sample.ts holds 10 vendor records, so one page shows 10 until it holds more.
const PAGE = 15;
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
  const openCount = (id: string) => openFindings(id, (f) => statuses[f]).length + vendorRecoveries(id).length;
  const list = vendorOrder
    .filter((v) => (!items || openCount(v.id) > 0) && (!bankOnly || !!vendorBank[v.id].change))
    .sort((a, b) => (byName ? a.name.localeCompare(b.name) : 0));
  const filtered = items || bankOnly;
  const page = Math.max(1, Number(q.get('page')) || 1);
  const rows = list.slice((page - 1) * PAGE, page * PAGE);
  const withItems = vendorOrder.filter((v) => openCount(v.id) > 0).length;
  const changed = vendorOrder.filter((v) => vendorBank[v.id].change).length;
  const toggle = (k: string, on: boolean, label: string) => (
    <a className={`fchip ${on ? 'on' : ''}`} href={href({ [k]: on ? null : '1', open: null, page: null })} aria-pressed={on}>
      {label}<RI name={on ? 'x' : 'caret'} className="cv" />
    </a>
  );
  const toast = (message: string) => () => showToast({ message });

  return (
    <div className={`page v4-m v4-ven ${open ? 'split' : ''}`}>
      <section className="mv-head">
        <div className="mv-titlerow">
          <h1>Vendors</h1>
          <button type="button" className="mv-pill" onClick={toast(`Open would leave Reclaim and show your vendor list in ${company.source.name}, in a new tab.`)}>
            <RI name="ext" />Open in {company.source.short}
          </button>
        </div>
        <div className="mv-toolbar">
          <a className="fchip" href={href({ sort: byName ? null : 'name' })}><RI name="bookmark" />Sort: {byName ? 'Name' : 'Paid this year'}<RI name="caret" className="cv" /></a>
          <span className="mv-vsep" />
          <span className="fchip" aria-hidden="true"><RI name="filter" />Filters</span>
          {toggle('items', items, 'Open items')}
          {toggle('bank', bankOnly, 'Bank changed')}
          {filtered && <a className="fchip" href={href({ items: null, bank: null, open: null })}>Clear filters</a>}
          <div className="mv-tools">
            <button type="button" className="mv-tool" aria-label="Group rows" onClick={toast('Grouping vendors is not in this preview.')}><RI name="grid" /></button>
            <button type="button" className="mv-tool" aria-label="Sort" onClick={() => navigate(href({ sort: byName ? null : 'name' }), true)}><RI name="sort" /></button>
            <button type="button" className="mv-tool" aria-label="Display options" onClick={toast('Column choice is not in this preview.')}><RI name="sliders" /></button>
            <button type="button" className="mv-export" onClick={toast(`Export would download the ${list.length} vendors in this view as a CSV file.`)}><RI name="dl" />Export all</button>
          </div>
        </div>
      </section>

      <section className="mv-strip" aria-label="Vendor counts">
        <div className="mv-stat"><small>Vendors paid, {company.source.covers.replace(', 2026', '')}</small><b>{company.source.vendors}</b></div>
        <div className="mv-stat"><small>With open items</small><b>{withItems}</b></div>
        <div className="mv-stat"><small>Bank details changed</small><b className={changed ? 'risk-words' : ''}>{changed}</b></div>
        <RI name="caret" className="more" />
      </section>

      <div className="m-vtbl" role="grid" aria-label="Vendors">
        <div className="mv-r mv-h" role="row">
          <i className="m-check" />
          <span className="c-date">Last paid<RI name="arrD" /></span>
          <span className="c-name">Vendor</span>
          <span className="c-amt">Paid this year</span>
          <span className="c-acct">Category</span>
          <span className="c-meth">Payments</span>
          <span className="c-cat">Open</span>
          <span className="c-att">Profile</span>
        </div>
        {rows.map((v) => {
          const fs = openFindings(v.id, (id) => statuses[id]);
          const rs = vendorRecoveries(v.id);
          const bank = vendorBank[v.id];
          const cur = v.id === open;
          const openText = [fs.length && plural(fs.length, 'finding', 'findings'), rs.length && plural(rs.length, 'recovery', 'recoveries')].filter(Boolean).join(' · ');
          const go = () => navigate(`#/vendors?open=${v.id}`);
          return (
            <div key={v.id} role="row" tabIndex={0} aria-selected={cur} className={`mv-r ${cur ? 'cur' : ''}`}
              onClick={go} onKeyDown={(e) => { if (e.key === 'Enter') go(); }}>
              <i className="m-check" />
              <span className="c-date">{day(v.lastPaid)}</span>
              <span className="c-logo"><Monogram initials={v.initials} /></span>
              <span className="c-name"><span className="ell">{v.name}</span>{bank.change && <span className="m-tag">Bank changed {day(bank.change.on)}</span>}</span>
              <span className="c-amt"><Amount cents={v.paidThisYear} raised /></span>
              <span className="c-acct">{v.category}</span>
              <span className="c-meth">{plural(v.payments, 'payment', 'payments')}</span>
              <span className="c-cat">{openText
                ? <span className="m-ai"><RI name="sparkle" /><span className="ell">{openText}</span><RI name="caret" className="chev" /></span>
                : <span className="m-ai"><span className="ell" /><RI name="caret" className="chev" /></span>}</span>
              <span className="c-att">
                <button type="button" className="m-plus" aria-label={`Open ${v.name} profile`}
                  onClick={(e) => { e.stopPropagation(); navigate(`#/vendors/${v.id}`); }}><RI name="arrR" /></button>
              </span>
            </div>
          );
        })}
      </div>

      <ListFooter>
        {filtered ? `${list.length} ${list.length === 1 ? 'vendor' : 'vendors'} in this view` : <>{(page - 1) * PAGE + 1}–{(page - 1) * PAGE + rows.length} of {company.source.vendors} vendors
          <span className="pager"><button type="button" aria-label="Previous page" disabled><RI name="chevR" className="flip" /></button>
            {/* shortcut: the preview holds the vendors paid most; the product pages through all of them */}
            <button type="button" aria-label="Next page" onClick={toast(`This preview holds the ${vendorOrder.length} vendors paid most this year. The product loads the other ${company.source.vendors - vendorOrder.length} on the next page.`)}><RI name="chevR" /></button></span></>}
      </ListFooter>

      {open && (
        <VendorPreview id={open} list={list}
          onMove={(id) => navigate(href({ open: id }), true)} onClose={() => navigate(href({ open: null }))} />
      )}
    </div>
  );
}
