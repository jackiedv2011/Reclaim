// #/payments  (?open=<QuickBooks id> opens the side panel; ?vendor=<id>, ?date=YYYY-MM, ?min=<dollars>, ?method=,
// ?finding=1 filter, and each active filter is a removable chip; ?page=N pages the ledger)
// V4 copies Mercury 03 (Books › Transactions): title with a grey chip and a pill split button, All/Bank tabs (here
// All payments / In a finding), the dismissible explainer card, filter chips, the bordered ledger, and the 584 px
// split panel. A ledger to check findings against: a count-and-pager footer, no money total (D2).
import { useState } from 'react';
import { ChipMenu } from '../components/ChipMenu';
import { ListFooter } from '../components/FindingsTable';
import { PaymentPanel } from '../components/PaymentPanel';
import { PaymentsTable } from '../components/PaymentsTable';
import { findingsForPayment, ledger } from '../data/vendors-extra';
import { company, vendorById } from '../data/sample';
import { navigate, useStore } from '../store';
import { RI } from '../v4/records/icons';
import '../styles/records.css';

const PAGE = 18;
const MONTHS = [{ id: '2026-11', label: 'November' }, { id: '2026-10', label: 'October' }];
const METHODS = [{ id: 'ACH', label: 'ACH' }, { id: 'Check', label: 'Check' }, { id: 'Card', label: 'Card' }];
const over = (dollars: string) => `Over $${Number(dollars).toLocaleString('en-US')}`;
const AMOUNTS = ['1000', '5000'].map((id) => ({ id, label: over(id) }));
const VENDORS = [...new Set(ledger.map((p) => p.vendorId))].map((id) => ({ id, label: vendorById(id).name }));

export function Payments() {
  const { route, showToast } = useStore();
  const [intro, setIntro] = useState(true);
  const q = route.query;
  const open = q.get('open');
  const vendor = q.get('vendor');
  const date = q.get('date');
  const min = q.get('min');
  const method = q.get('method');
  const inFinding = q.get('finding') === '1';

  const href = (over: Record<string, string | null>) => {
    const next = new URLSearchParams(q);
    for (const [k, v] of Object.entries(over)) { if (v) next.set(k, v); else next.delete(k); }
    const s = next.toString();
    return `#/payments${s ? `?${s}` : ''}`;
  };
  /** A filter change starts again at page 1 and closes the panel. */
  const setFilter = (k: string) => (v: string | undefined) => navigate(href({ [k]: v ?? null, open: null, page: null }), true);

  const list = ledger.filter((p) =>
    (!vendor || p.vendorId === vendor) && (!date || p.date.startsWith(date)) && (!min || p.amount > Number(min) * 100)
    && (!method || p.method.startsWith(method)) && (!inFinding || findingsForPayment(p.id).length > 0));
  const filtered = !!(vendor || date || min || method || inFinding);
  // A deep link to one payment (?open=) without ?page= lands on the page that holds it.
  const at = open ? list.findIndex((p) => p.id === open) : -1;
  const page = Math.max(1, Number(q.get('page')) || (at >= 0 ? Math.floor(at / PAGE) + 1 : 1));
  const rows = list.slice((page - 1) * PAGE, page * PAGE);
  const from = (page - 1) * PAGE + 1;
  const to = from + rows.length - 1;
  const more = page * PAGE < list.length;
  const onMove = (id: string | null) => navigate(href({ open: id, page: null }), true);
  const toPage = (n: number) => navigate(href({ page: n > 1 ? String(n) : null, open: null }), true);
  const next = () => (more ? toPage(page + 1)
    // shortcut: the preview holds the 36 newest payments; the product pages through all of them.
    : showToast({ message: `This preview holds the ${ledger.length} newest payments. The product loads older pages from ${company.source.short}.` }));
  const exportCsv = () => showToast({ message: `Export would download the ${list.length} payments in this view as a CSV file.` });

  return (
    <div className={`page v4-m v4-pay ${open ? 'split' : ''}`}>
      <div className="mp-col">
        <div className="mp-title">
          <h1>Payments</h1>
          <span className="mp-badge"><RI name="receipt" />{company.source.short} · synced {company.source.synced}</span>
          <span className="sp" />
          <span className="mp-split">
            <button type="button" onClick={() => showToast({ message: `Import would open ${company.source.name} to pull new payments. Last synced ${company.source.synced}.` })}>
              <RI name="list" />Import payments
            </button>
            <button type="button" aria-label="Import options" onClick={() => showToast({ message: `Imports come from ${company.source.name} only in this preview.` })}><RI name="caret" /></button>
          </span>
          <button type="button" className="mp-round" aria-label="Export" title="Export" onClick={exportCsv}><RI name="dl" /></button>
          <button type="button" className="mp-round" aria-label="Edit columns" title="Edit columns"
            onClick={() => showToast({ message: 'Column choice is not in this preview. The ledger shows its fixed columns.' })}><RI name="cols" /></button>
        </div>

        <nav className="mp-tabs">
          <a className={inFinding ? '' : 'on'} href={href({ finding: null, open: null, page: null })}>All payments</a>
          <a className={inFinding ? 'on' : ''} href={href({ finding: '1', open: null, page: null })} aria-pressed={inFinding}>In a finding</a>
        </nav>

        {intro && (
          <section className="mp-intro">
            <h2><RI name="sparkle" />A ledger to check findings against</h2>
            <button type="button" className="mp-x" aria-label="Dismiss" onClick={() => setIntro(false)}><RI name="x" /></button>
            <dl>
              <dt>Read from {company.source.short}</dt>
              <dd>Every payment in {company.source.name}, {company.source.covers}, synced at {company.source.synced}. Reclaim reads your books and never edits them.</dd>
              <dt>Linked to findings</dt>
              <dd>A payment a finding uses names it in the Finding column.</dd>
              <dt>Counted, never added up</dt>
              <dd>The ledger counts payments; it shows no total.</dd>
            </dl>
          </section>
        )}

        <div className="mp-chips">
          <ChipMenu label="Vendor" value={vendor ? vendorById(vendor).name : undefined} options={VENDORS} onPick={setFilter('vendor')} />
          <span className="mp-vsep" />
          <ChipMenu label="Date" value={MONTHS.find((m) => m.id === date)?.label} options={MONTHS} onPick={setFilter('date')} />
          <ChipMenu label="Amount" value={min ? over(min) : undefined} options={AMOUNTS} onPick={setFilter('min')} />
          <ChipMenu label="Method" value={method ?? undefined} options={METHODS} onPick={setFilter('method')} />
          {filtered && <a className="fchip" href="#/payments">Clear filters</a>}
        </div>

        <PaymentsTable list={rows} current={open} first={from} wide={!open} onOpen={(id) => navigate(href({ open: id }))} />

        <ListFooter>
          {filtered && list.length <= PAGE
            ? `${list.length} ${list.length === 1 ? 'payment' : 'payments'} in this view`
            : <>{rows.length ? `${from}–${to}` : '0'} of {filtered ? `${list.length} payments in this view` : `${company.source.payments.toLocaleString('en-US')} payments`}
                <span className="pager">
                  <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => toPage(page - 1)}><RI name="chevR" className="flip" /></button>
                  <button type="button" aria-label="Next page" disabled={filtered && !more} onClick={next}><RI name="chevR" /></button>
                </span></>}
        </ListFooter>
      </div>

      {open && <PaymentPanel id={open} list={list} onMove={onMove} onClose={() => navigate(href({ open: null }))} />}
    </div>
  );
}
