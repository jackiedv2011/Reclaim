// #/vendors  (?open=<vendor id> opens the quick preview; ?items=1 and ?bank=1 filter, ?sort=name sorts by name)
// V4 keeps Mercury 01's table layout: title, chips with a divider and right-hand tools, the summary
// strip, then rows of checkbox, date, avatar, name with its risk tag, amount on one right edge, category, payments,
// the open-items picker and the round profile button. Drawn with system components; rows at --row-table.
// Strip slots carry counts, never a sum of spend (D2, D12).
import { ListFooter } from '../components/FindingsTable';
import { Icon } from '../components/Icon';
import { Amount, Avatar, Button, Chip, IconButton, Tag, vendorHue } from '../components/primitives';
import { VendorPreview } from '../components/VendorPreview';
import { openFindings, bankOf, vendorOrder, vendorRecoveries } from '../data/vendors-extra';
import { company } from '../data/sample';
import { csvAmount, day, downloadCsv } from '../format';
import { navigate, useStore } from '../store';
import '../styles/records.css';

// Mercury 01 fills the window: 15 rows a page.
const PAGE = 15;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function Vendors() {
  const { route, statuses } = useStore();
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
    .filter((v) => (!items || openCount(v.id) > 0) && (!bankOnly || !!bankOf(v.id).change))
    .sort((a, b) => (byName ? a.name.localeCompare(b.name) : 0));
  const filtered = items || bankOnly;
  const page = Math.max(1, Number(q.get('page')) || 1);
  const rows = list.slice((page - 1) * PAGE, page * PAGE);
  const withItems = vendorOrder.filter((v) => openCount(v.id) > 0).length;
  const changed = vendorOrder.filter((v) => bankOf(v.id).change).length;
  const toggle = (k: string, on: boolean, label: string) => (
    <Chip on={on} caret={!on} onClick={() => navigate(href({ [k]: on ? null : '1', open: null, page: null }))}>
      {label}{on && <Icon name="x" />}
    </Chip>
  );
  const exportCsv = () => downloadCsv('vendors.csv', [['Vendor', 'Category', 'Last paid', 'Paid this year', 'Currency', 'Payments', 'Open findings', 'Open recoveries', 'Bank changed'],
    ...list.map((v) => [v.name, v.category, v.lastPaid, csvAmount(v.paidThisYear, v.currency), v.currency, v.payments,
      openFindings(v.id, (f) => statuses[f]).length, vendorRecoveries(v.id).length, bankOf(v.id).change?.on ?? ''])]);
  const toPage = (n: number) => navigate(href({ page: n > 1 ? String(n) : null, open: null }), true);

  return (
    <div className={`page rec v4-ven ${open ? 'split' : ''}`}>
      <section className="rec-vhead">
        <div className="rec-titlerow">
          <h1 className="t-title ink-1">Vendors</h1>
        </div>
        <div className="rec-toolbar">
          <Chip icon="bookmark" onClick={() => navigate(href({ sort: byName ? null : 'name' }))}>Sort: {byName ? 'Name' : 'Paid this year'}</Chip>
          <span className="rec-vsep" />
          {toggle('items', items, 'Open items')}
          {toggle('bank', bankOnly, 'Bank changed')}
          {filtered && <Button kind="ghost" onClick={() => navigate(href({ items: null, bank: null, open: null }))}>Clear filters</Button>}
          <div className="rec-tools">
            <IconButton icon="sort" label="Sort" onClick={() => navigate(href({ sort: byName ? null : 'name' }), true)} />
            <Button kind="ghost" onClick={exportCsv}><Icon name="download" />Export all</Button>
          </div>
        </div>
      </section>

      <section className="rec-strip" aria-label="Vendor counts">
        <div className="rec-stat"><span className="t-label ink-3">Vendors paid, {company.source.covers.replace(', 2026', '')}</span><b className="t-heading ink-1 num">{company.source.vendors}</b></div>
        <div className="rec-stat"><span className="t-label ink-3">With open items</span><b className="t-heading ink-1 num">{withItems}</b></div>
        <div className="rec-stat"><span className="t-label ink-3">Bank details changed</span><b className={`t-heading num ${changed ? 'risk-words' : 'ink-1'}`}>{changed}</b></div>
        <Icon name="chevD" className="ink-3 more" />
      </section>

      <div className="table rec-vtbl" role="grid" aria-label="Vendors">
        <div className="rec-vr rec-vh t-label ink-3" role="row">
          <i className="rec-check" />
          <span className="c-date">Last paid<Icon name="arrowD" /></span>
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
          const bank = bankOf(v.id);
          const cur = v.id === open;
          const openText = [fs.length && plural(fs.length, 'finding', 'findings'), rs.length && plural(rs.length, 'recovery', 'recoveries')].filter(Boolean).join(' · ');
          const go = () => navigate(`#/vendors?open=${v.id}`);
          return (
            <div key={v.id} role="row" tabIndex={0} aria-selected={cur} className="rec-vr"
              onClick={go} onKeyDown={(e) => { if (e.key === 'Enter') go(); }}>
              <i className="rec-check" />
              <span className="c-date">{day(v.lastPaid)}</span>
              <span className="c-logo"><Avatar initials={v.initials} hue={vendorHue(v.id)} /></span>
              <span className="c-name"><span className="ell ink-1">{v.name}</span>{bank.change && <span className="tagwrap" title={`Bank details changed ${day(bank.change.on)}`}><Tag tone="risk">Bank changed</Tag></span>}</span>
              <span className="c-amt amt-r"><Amount cents={v.paidThisYear} currency={v.currency} /></span>
              <span className="c-acct ell">{v.category}</span>
              <span className="c-meth">{plural(v.payments, 'payment', 'payments')}</span>
              <span className="c-cat">
                <Chip icon={openText ? 'findings' : undefined} className="rec-pick" tabIndex={-1} onClick={(e) => { e.stopPropagation(); go(); }}>
                  <span className="ell">{openText || 'Nothing open'}</span>
                </Chip>
              </span>
              <span className="c-att">
                <IconButton icon="arrowR" label={`Open ${v.name} profile`}
                  onClick={(e) => { e.stopPropagation(); navigate(`#/vendors/${v.id}`); }} />
              </span>
            </div>
          );
        })}
      </div>

      <ListFooter>
        {filtered ? `${list.length} ${list.length === 1 ? 'vendor' : 'vendors'} in this view` : <>{(page - 1) * PAGE + 1}–{(page - 1) * PAGE + rows.length} of {list.length} vendors</>}
        {list.length > PAGE && <span className="rec-pager">
          <IconButton icon="chevL" label="Previous page" disabled={page <= 1} onClick={() => toPage(page - 1)} />
          <IconButton icon="chevR" label="Next page" disabled={page * PAGE >= list.length} onClick={() => toPage(page + 1)} /></span>}
      </ListFooter>

      {open && (
        <VendorPreview id={open} list={list}
          onMove={(id) => navigate(href({ open: id }), true)} onClose={() => navigate(href({ open: null }))} />
      )}
    </div>
  );
}
