// #/vendors/:id  (?tab=payments|bills|findings|recoveries|contacts, ?pay=<QuickBooks id> opens a payment panel,
// ?ask=<answer id> docks Ask Reclaim scoped to this vendor with that question)
// The full profile (D4/D12): 40 px name, one figure in a sentence (no KPI row, amendment 9), tabs, then the
// leak-focused chart with its reading beside it, open findings, recovery history and payments; facts in the rail.
import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { PaymentPanel } from '../components/PaymentPanel';
import { PaymentsTable } from '../components/PaymentsTable';
import { SpendChart } from '../components/SpendChart';
import { StatusGlyph } from '../components/StatusGlyph';
import { Tabs, type TabDef } from '../components/PageTitle';
import { RecoveryAmount } from '../components/VendorPreview';
import { VerdictWord } from '../components/VerdictWord';
import { Amount, Button, IconButton, Monogram } from '../components/primitives';
import { openFindings, vendorBank, vendorBills, vendorOrder, vendorPayments, vendorRecoveries } from '../data/vendors-extra';
import { answers, company, type Finding, type Recovery, type Vendor } from '../data/sample';
import { day } from '../format';
import { navigate, useStore } from '../store';
import '../styles/records.css';

export function VendorPage({ id }: { id: string }) {
  const { route, statuses, ask, openAsk, showToast } = useStore();
  const v = vendorOrder.find((x) => x.id === id);
  const tab = route.query.get('tab') ?? 'overview';
  const pay = route.query.get('pay');
  const askId = route.query.get('ask');

  // Deep link to a docked answer. Open the panel first and ask once it is on screen, so the question
  // reaches an already-mounted panel (a panel mounting with a question would ask it twice under StrictMode).
  const asked = useRef<string | null>(null);
  useEffect(() => {
    if (!v || !askId || asked.current === askId) return;
    if (!ask.open) { openAsk({ scopeVendorId: v.id, question: undefined }); return; }
    asked.current = askId;
    const q = answers.find((x) => x.id === askId)?.question;
    if (q) openAsk({ question: q });
  }, [v, askId, ask.open, openAsk]);

  if (!v) return <div className="page"><p className="empty">No vendor with this link.</p></div>;

  const pos = vendorOrder.indexOf(v) + 1;
  const go = (vid: string) => navigate(`#/vendors/${vid}${tab !== 'overview' ? `?tab=${tab}` : ''}`, true);
  const href = (over: Record<string, string | null>) => {
    const next = new URLSearchParams(route.query);
    next.delete('ask');
    for (const [k, val] of Object.entries(over)) { if (val) next.set(k, val); else next.delete(k); }
    const s = next.toString();
    return `#/vendors/${id}${s ? `?${s}` : ''}`;
  };

  const fs = openFindings(id, (fid) => statuses[fid]);
  const rs = vendorRecoveries(id);
  const ps = vendorPayments(id);
  const bills = vendorBills(id);
  const tabs: TabDef[] = [
    { id: 'overview', label: 'Overview', href: href({ tab: null, pay: null }) },
    { id: 'payments', label: 'Payments', count: v.payments, href: href({ tab: 'payments', pay: null }) },
    { id: 'bills', label: 'Bills', count: v.bills, href: href({ tab: 'bills', pay: null }) },
    { id: 'findings', label: 'Findings', count: fs.length, href: href({ tab: 'findings', pay: null }) },
    { id: 'recoveries', label: 'Recoveries', count: rs.length, href: href({ tab: 'recoveries', pay: null }) },
    { id: 'contacts', label: 'Contacts', href: href({ tab: 'contacts', pay: null }) },
  ];
  const openPay = (pid: string) => navigate(href({ pay: pid }));
  const payments = (limit?: number) => (
    <>
      <PaymentsTable list={limit ? ps.slice(0, limit) : ps} current={pay} onOpen={openPay} showVendor={false} />
      <p className="vfoot">
        Latest {limit ? Math.min(limit, ps.length) : ps.length} of {v.payments} payments
        {limit
          ? <a className="inline-act" href={href({ tab: 'payments' })}>All payments</a>
          : <a className="inline-act" href={`#/payments?vendor=${id}`}>Open in Payments</a>}
      </p>
    </>
  );

  let body: ReactNode;
  if (tab === 'payments') body = <div className="vp-wide">{payments()}</div>;
  else if (tab === 'bills') body = <div className="vp-wide"><BillList vendor={v} bills={bills} /></div>;
  else if (tab === 'findings') body = <div className="vp-wide"><FindingList list={fs} short={v.short} /></div>;
  else if (tab === 'recoveries') body = <div className="vp-wide"><RecoveryList list={rs} short={v.short} /></div>;
  else if (tab === 'contacts') body = <div className="vp-wide"><Details vendor={v} /></div>;
  else body = (
    <div className="vp-cols">
      <div className="vp-main">
        <SpendChart vendor={v} />
        <section className="vsec">
          <h2 className="slabel">Open findings {fs.length > 0 && <span className="ink3 meta">{fs.length}</span>}</h2>
          <FindingList list={fs} short={v.short} />
        </section>
        <section className="vsec">
          <h2 className="slabel">Recovery history {rs.length > 0 && <span className="ink3 meta">{rs.length}</span>}</h2>
          <RecoveryList list={rs} short={v.short} />
        </section>
        <section className="vsec">
          <h2 className="slabel">Payments</h2>
          {payments(6)}
        </section>
      </div>
      <aside className="vp-rail">
        <Details vendor={v} />
      </aside>
    </div>
  );

  return (
    <div className="page vpage">
      <div className="vp-top">
        <div className="fp-head">
          <a className="back" href="#/vendors"><Icon name="back" />Vendors</a>
          <span className="fp-sep" />
          <IconButton icon="up" label="Previous vendor" onClick={() => go(vendorOrder[pos - 2].id)} disabled={pos <= 1} />
          <IconButton icon="down" label="Next vendor" onClick={() => go(vendorOrder[pos].id)} disabled={pos >= vendorOrder.length} />
          <span className="pos">{pos} of {vendorOrder.length} · most paid first</span>
          <span className="sp" />
          <IconButton icon="collapse" label="Open as panel" onClick={() => navigate(`#/vendors?open=${id}`)} />
        </div>

        <div className="vtitle">
          <Monogram initials={v.initials} size="lg" />
          <h1>{v.name}</h1>
          <div className="acts">
            <Button kind="text" onClick={() => openAsk({ scopeVendorId: v.id })}>Ask about {v.short}</Button>
            <Button onClick={() => showToast({ message: `Open would leave Reclaim and show ${v.name} in ${company.source.name}, in a new tab.` })}>Open in {company.source.short}</Button>
          </div>
        </div>
        <p className="vsub">{v.category} · vendor since {v.since} · {v.terms}</p>
        <p className="vfig">
          <Amount cents={v.paidThisYear} raised className="vfig-amt" />
          <span className="ink2">paid this year across {v.payments} payments for {v.bills} bills, {company.source.covers}</span>
        </p>
        <Tabs tabs={tabs} current={tabs.some((t) => t.id === tab) ? tab : 'overview'} />
      </div>

      {body}

      {pay && <PaymentPanel id={pay} list={ps} onMove={(pid) => pid && navigate(href({ pay: pid }), true)} onClose={() => navigate(href({ pay: null }))} />}
    </div>
  );
}

/* ---------------------------------------------------------------- sections */

function FindingList({ list, short }: { list: Finding[]; short: string }) {
  const { statuses } = useStore();
  if (!list.length) return <p className="vnone">No open findings with {short}.</p>;
  return (
    <ul className="vlist">
      {list.map((f) => (
        <li key={f.id}><a href={`#/findings?tab=all&open=${f.id}`} className="vrow vrow-f">
          <span className={f.risk ? 'risk-words' : ''}>{f.type}</span>
          <span><VerdictWord word={f.verdict.word} unconfirmed={false} /></span>
          <span><StatusGlyph status={statuses[f.id]} /></span>
          <span className="r"><Amount cents={f.amount} /></span>
          <span className="r ink3 meta">{day(f.date)}</span>
        </a></li>
      ))}
    </ul>
  );
}

function RecoveryList({ list, short }: { list: Recovery[]; short: string }) {
  if (!list.length) return <p className="vnone">No recoveries with {short} yet.</p>;
  return (
    <ul className="vlist">
      {list.map((r) => (
        <li key={r.id}><a href={`#/recoveries/${r.id}`} className="vrow vrow-r">
          <span>{r.title}</span>
          <span><StatusGlyph status={r.status} /></span>
          <span className="r"><RecoveryAmount r={r} /></span>
          <span className="ink3">{r.nextStep}</span>
        </a></li>
      ))}
    </ul>
  );
}

function BillList({ vendor, bills }: { vendor: Vendor; bills: ReturnType<typeof vendorBills> }) {
  return (
    <>
      <div className="tbl bills" role="grid" aria-label="Bills">
        <div className="th" role="row"><span>Bill</span><span className="r">Amount</span><span>Paid</span><span className="r">Last paid</span></div>
        {bills.map((b) => (
          <div key={b.bill} role="row" className="tr">
            <span>{b.bill}</span>
            <span className="r"><Amount cents={b.amount} /></span>
            <span className={b.times > 1 ? 'risk-words' : 'ink2'}>{b.times > 1 ? `Paid ${b.times} times` : 'Paid once'}</span>
            <span className="r ink3 meta">{day(b.last)}</span>
          </div>
        ))}
      </div>
      <p className="vfoot">Latest {bills.length} of {vendor.bills} bills</p>
    </>
  );
}

function Details({ vendor: v }: { vendor: Vendor }) {
  const bank = vendorBank[v.id];
  return (
    <>
      <dl className="facts-grid">
        <div className="fr"><dt className="l">Terms</dt><dd>{v.terms}</dd></div>
        {v.discountTaken && <div className="fr"><dt className="l">Discount</dt><dd>{v.discountTaken}</dd></div>}
        <div className="fr"><dt className="l">Contact</dt><dd>{v.contact.name}</dd></div>
        <div className="fr"><dt className="l">Role</dt><dd>{v.contact.role}</dd></div>
        <div className="fr"><dt className="l">Email</dt><dd className="vmail">{v.contact.email}</dd></div>
        <div className="fr"><dt className="l">Last paid</dt><dd>{day(v.lastPaid)}</dd></div>
      </dl>
      <h2 className="slabel vbank-h">Bank account</h2>
      <p className={bank.change ? 'risk-words' : ''}>{bank.account}</p>
      {bank.change
        ? <p className="vbank-ch">Changed {day(bank.change.on)} from {bank.change.from}. {bank.change.by}.</p>
        : <p className="ink3">On file since {bank.since}, no changes</p>}
    </>
  );
}


