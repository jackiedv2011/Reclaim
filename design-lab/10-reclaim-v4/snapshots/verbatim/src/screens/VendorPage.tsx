// #/vendors/:id  (?tab=payments|bills|findings|recoveries|contacts, ?pay=<QuickBooks id> opens a payment panel,
// ?ask=<answer id> docks Ask Reclaim scoped to this vendor with that question)
// V4 copies Attio 34 (person record, Overview): a 48 px bar with close, ↑ ↓ and "3 of 10 in …", Ask on the right;
// a 368 px record column (avatar + name, a wide button and square buttons, Record Details, a second section);
// tabs with icons and count boxes; Highlights as six 85 px cards; Activity as bordered item lists; Notes and Tasks
// as task rows. Reclaim's facts fill the Highlights, its payments the Activity, the vendor note the Notes slot and
// open findings and recoveries (with their next steps) the Tasks slot. The leak-focused spend chart has its own tab.
import { useEffect, useRef, type ReactNode } from 'react';
import { PaymentPanel } from '../components/PaymentPanel';
import { SpendChart } from '../components/SpendChart';
import { StatusGlyph } from '../components/StatusGlyph';
import { RecoveryAmount } from '../components/VendorPreview';
import { VerdictWord } from '../components/VerdictWord';
import { Amount, Monogram } from '../components/primitives';
import { findingsForPayment, openFindings, recoveryFigure, vendorBank, vendorBills, vendorOrder, vendorPayments, vendorRecoveries } from '../data/vendors-extra';
import { answers, company, type Finding, type Payment, type Recovery, type Vendor } from '../data/sample';
import { day } from '../format';
import { navigate, useStore } from '../store';
import { RI, type RIcon } from '../v4/records/icons';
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

  if (!v) return <div className="page v4-a"><p className="a-empty">No vendor with this link.</p></div>;

  const pos = vendorOrder.indexOf(v) + 1;
  const go = (vid: string) => navigate(`#/vendors/${vid}${tab !== 'overview' ? `?tab=${tab}` : ''}`, true);
  const href = (over: Record<string, string | null>) => {
    const next = new URLSearchParams(route.query);
    next.delete('ask');
    for (const [k, val] of Object.entries(over)) { if (val) next.set(k, val); else next.delete(k); }
    const s = next.toString();
    return `#/vendors/${id}${s ? `?${s}` : ''}`;
  };
  const qb = () => showToast({ message: `Open would leave Reclaim and show ${v.name} in ${company.source.name}, in a new tab.` });

  const fs = openFindings(id, (fid) => statuses[fid]);
  const rs = vendorRecoveries(id);
  const ps = vendorPayments(id);
  const bills = vendorBills(id);
  const bank = vendorBank[id];
  const tabs: { id: string; label: string; icon: RIcon; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: 'grid' },
    { id: 'payments', label: 'Payments', icon: 'pulse', count: v.payments },
    { id: 'spend', label: 'Spend', icon: 'coins' },
    { id: 'bills', label: 'Bills', icon: 'bill', count: v.bills },
    { id: 'findings', label: 'Findings', icon: 'lens', count: fs.length },
    { id: 'recoveries', label: 'Recoveries', icon: 'tray', count: rs.length },
    { id: 'contacts', label: 'Contacts', icon: 'person' },
  ];
  const current = tabs.some((t) => t.id === tab) ? tab : 'overview';
  const openPay = (pid: string) => navigate(href({ pay: pid }));

  let body: ReactNode;
  if (current === 'payments') body = <><H title="Payments" count={v.payments} act={<a className="act" href={`#/payments?vendor=${id}`}>Open in Payments</a>} /><PayList list={ps} onOpen={openPay} who={v} /></>;
  else if (current === 'spend') body = <><H title="Paid each month" /><SpendChart vendor={v} /></>;
  else if (current === 'bills') body = <><H title="Bills" count={v.bills} /><BillList bills={bills} /></>;
  else if (current === 'findings') body = <><H title="Open findings" count={fs.length} /><FindingTasks list={fs} short={v.short} /></>;
  else if (current === 'recoveries') body = <><H title="Recoveries" count={rs.length} /><RecoveryTasks list={rs} short={v.short} /></>;
  else if (current === 'contacts') body = <><H title="Contacts" /><Contacts vendor={v} /></>;
  else body = (
    <>
      <H title="Highlights" />
      <Highlights vendor={v} findings={fs} recoveries={rs} payments={ps} />
      <div className="a-gap" />
      <H title="Activity" act={<a className="act" href={href({ tab: 'payments', pay: null })}>View all</a>} />
      <PayList list={ps.slice(0, 4)} onOpen={openPay} split who={v} />
      <div className="a-gap" />
      <H title="Notes" count={v.note ? 1 : 0} act={<a className="act" href={href({ tab: 'spend', pay: null })}>Spend chart</a>} />
      {v.note && <a className="a-task" href={href({ tab: 'spend', pay: null })}><RI name="doc" className="note-i" /><span className="txt">{v.note}</span>
        <span className="meta"><span className="muted">From your {company.source.short} bills</span></span></a>}
      <div className="a-gap" />
      <H title="Tasks" count={fs.length + rs.length} act={fs.length > 0 ? <a className="act" href={href({ tab: 'findings', pay: null })}>View all</a> : undefined} />
      {fs.length + rs.length > 0 && <><FindingTasks list={fs} short={v.short} /><RecoveryTasks list={rs} short={v.short} /></>}
    </>
  );

  return (
    <div className="page v4-a v4-vp">
      <div className="a-bar">
        <a className="a-ibtn" href="#/vendors" aria-label="Close, back to Vendors" title="Back to Vendors"><RI name="x" /></a>
        <button type="button" className="a-sq" aria-label="Previous vendor" onClick={() => go(vendorOrder[pos - 2].id)} disabled={pos <= 1}><RI name="up" /></button>
        <button type="button" className="a-sq" aria-label="Next vendor" onClick={() => go(vendorOrder[pos].id)} disabled={pos >= vendorOrder.length}><RI name="down" /></button>
        <span className="a-pos">{pos} of {vendorOrder.length} in Vendors, most paid first</span>
        <span className="sp" />
        <button type="button" className="a-ibtn" aria-label="Open as panel" title="Open as panel" onClick={() => navigate(`#/vendors?open=${id}`)}><RI name="expand" /></button>
      </div>

      <div className="a-body">
        <aside className="a-left">
          <div className="a-name">
            <span className="a-avatar">{v.initials}</span>
            <h1>{v.name}</h1>
            <button type="button" className="a-ibtn" aria-label={`Open in ${company.source.short}`} title={`Open in ${company.source.short}`} onClick={qb}><RI name="ext" /></button>
          </div>
          <div className="a-acts">
            <button type="button" className="a-btn" onClick={() => openAsk({ scopeVendorId: v.id })}><RI name="chat" />Ask about {v.short}</button>
            <a className="a-sq" href={`#/payments?vendor=${id}`} aria-label="Payments in the ledger" title="Payments in the ledger"><RI name="card" /></a>
            <a className="a-sq" href={href({ tab: 'bills', pay: null })} aria-label="Bills" title="Bills"><RI name="bill" /></a>
            <a className="a-sq" href={href({ tab: 'findings', pay: null })} aria-label="Findings" title="Findings"><RI name="lens" /></a>
            <a className="a-sq" href={href({ tab: 'recoveries', pay: null })} aria-label="Recoveries" title="Recoveries"><RI name="tray" /></a>
          </div>
          <section className="a-sec">
            <p className="a-sec-h">Record Details<RI name="caret" /></p>
            <div className="a-fields">
              <Field icon="idcard" l="Name">{v.name}</Field>
              <Field icon="tag" l="Category">{v.category}</Field>
              <Field icon="clock" l="Terms">{v.terms}</Field>
              <Field icon="person" l="Contact">{v.contact.name}, {v.contact.role}</Field>
              <Field icon="at" l="Email" link>{v.contact.email}</Field>
              <Field icon="calendar" l="Vendor since">{v.since}</Field>
              <Field icon="coins" l="Discount" ph={!v.discountTaken}>{v.discountTaken ? `Taken on ${v.discountTaken}` : 'None taken'}</Field>
            </div>
            <a className="a-more" href={href({ tab: 'contacts', pay: null })}>View all values</a>
          </section>
          <section className="a-sec">
            <p className="a-sec-h">Bank account<RI name="caret" /><button type="button" className="act" onClick={qb}>Open in {company.source.short}</button></p>
            <p className={`a-line ${bank.change ? 'risk-words' : ''}`}>{bank.account}</p>
            {bank.change
              ? <p className="a-sub">Changed {day(bank.change.on)} from {bank.change.from}. {bank.change.by}.</p>
              : <p className="a-sub">On file since {bank.since}, no changes</p>}
          </section>
        </aside>

        <div className="a-right">
          <nav className="a-tabs">
            {tabs.map((t, i) => (
              <span key={t.id} style={{ display: 'contents' }}>
                <a className={`a-tab ${t.id === current ? 'on' : ''}`} href={href({ tab: t.id === 'overview' ? null : t.id, pay: null })}>
                  <span><RI name={t.icon} />{t.label}{t.count !== undefined && <i className="ct">{t.count}</i>}</span>
                </a>
                {i === 0 && <i className="a-tab-sep" />}
              </span>
            ))}
          </nav>
          <div className="a-pane">{body}</div>
        </div>
      </div>

      {pay && <PaymentPanel id={pay} list={ps} onMove={(pid) => pid && navigate(href({ pay: pid }), true)} onClose={() => navigate(href({ pay: null }))} />}
    </div>
  );
}

/* ---------------------------------------------------------------- Attio pieces */

const H = ({ title, count, act }: { title: string; count?: number; act?: ReactNode }) => (
  <h2 className="a-h">{title}{count !== undefined && <i className="ct">{count}</i>}{act}</h2>
);

function Field({ icon, l, children, link, ph }: { icon: RIcon; l: string; children: ReactNode; link?: boolean; ph?: boolean }) {
  return (
    <div className="a-field">
      <span className="l"><RI name={icon} /><span>{l}</span></span>
      <span className={`v ${link ? 'link' : ''} ${ph ? 'ph' : ''}`}>{children}</span>
    </div>
  );
}

function Card({ title, icon, children }: { title: string; icon: RIcon; children: ReactNode }) {
  return (
    <div className="a-card">
      <div className="a-card-h"><span>{title}</span><RI name={icon} /></div>
      <div className="a-card-b">{children}</div>
    </div>
  );
}

function Highlights({ vendor: v, findings: fs, recoveries: rs, payments: ps }: { vendor: Vendor; findings: Finding[]; recoveries: Recovery[]; payments: Payment[] }) {
  const bank = vendorBank[v.id];
  const last = ps[0];
  const rec = rs[0] && recoveryFigure(rs[0]);
  return (
    <div className="a-hl">
      <Card title="Paid this year" icon="coins">
        <p className="big"><Amount cents={v.paidThisYear} /></p>
        <p className="sub">{v.payments} payments for {v.bills} bills</p>
      </Card>
      <Card title="Last paid" icon="calendar">
        <p className="big">{last ? `${last.bill} · ${last.method}` : day(v.lastPaid)}</p>
        <p className="sub">{day(last ? last.date : v.lastPaid)}{last && <> · <Amount cents={last.amount} /></>}</p>
      </Card>
      <Card title="Bank account" icon="bank">
        <p className={`big ${bank.change ? 'risk-words' : ''}`}><i className={`dot ${bank.change ? 'risk' : ''}`} />{bank.account}</p>
        <p className="sub">{bank.change ? `Changed ${day(bank.change.on)}, was ${bank.change.from}` : `On file since ${bank.since}`}</p>
      </Card>
      <Card title="Average bill" icon="bill">
        <p className="big"><Amount cents={v.averageBill} /></p>
        <p className="sub">{v.terms}</p>
      </Card>
      <Card title="Open findings" icon="lens">
        {fs.length
          ? <><p className={`big ${fs[0].risk ? 'risk-words' : ''}`}>{fs[0].type}</p><p className="sub">{fs.length > 1 ? `and ${fs.length - 1} more` : <><Amount cents={fs[0].amount} /> · {fs[0].verdict.word}</>}</p></>
          : <p className="none">No open findings</p>}
      </Card>
      <Card title="Recoveries" icon="tray">
        {rec
          ? <><p className={`big ${rec.returned ? 'returned-words' : ''}`}><Amount cents={rec.amount} />&nbsp;{rec.name}</p><p className="sub ell">{rs[0].title}{rs.length > 1 ? ` · ${rs.length - 1} more` : ''}</p></>
          : <p className="none">No recoveries</p>}
      </Card>
    </div>
  );
}

function PayList({ list, onOpen, who, split = false }: { list: Payment[]; onOpen: (id: string) => void; who: Vendor; split?: boolean }) {
  if (!list.length) return <p className="a-empty">No payments in this preview.</p>;
  // Attio puts the next item in its own box above the rest; the latest payment takes that slot.
  const groups = split && list.length > 1 ? [list.slice(0, 1), list.slice(1)] : [list];
  return (
    <>
      {groups.map((g, gi) => (
        <div className="a-list" key={gi}>
          {g.map((p) => {
            const f = findingsForPayment(p.id)[0];
            return (
              <button type="button" className="a-item" key={p.id} onClick={() => onOpen(p.id)}>
                <Monogram initials={who.initials} />
                <span className="txt"><b>{who.short}</b> was paid <b><Amount cents={p.amount} /></b> by {p.method} for <b>{p.bill}</b>
                  {f && <span className={f.risk ? 'risk-words' : ''}> · {f.type}</span>}</span>
                <span className={`when ${gi === 0 && split ? 'soon' : ''}`}>{day(p.date)}</span>
              </button>
            );
          })}
        </div>
      ))}
    </>
  );
}

function FindingTasks({ list, short }: { list: Finding[]; short: string }) {
  const { statuses: st } = useStore();
  if (!list.length) return <p className="a-empty">No open findings with {short}.</p>;
  return (
    <>
      {list.map((f) => (
        <a className="a-task" key={f.id} href={`#/findings?tab=all&open=${f.id}`}>
          <span className="circle"><StatusGlyph status={st[f.id]} word={false} /></span>
          <span className={`txt ${f.risk ? 'risk-words' : ''}`}>{f.type}</span>
          <span className="meta">
            <VerdictWord word={f.verdict.word} unconfirmed={false} />
            <StatusGlyph status={st[f.id]} />
            <Amount cents={f.amount} />
            <span className="muted">{day(f.date)}</span>
          </span>
        </a>
      ))}
    </>
  );
}

function RecoveryTasks({ list, short }: { list: Recovery[]; short: string }) {
  if (!list.length) return <p className="a-empty">No recoveries with {short} yet.</p>;
  return (
    <>
      {list.map((r) => (
        <a className="a-task" key={r.id} href={`#/recoveries/${r.id}`}>
          <span className="circle"><StatusGlyph status={r.status} word={false} /></span>
          <span className="txt">{r.title}</span>
          <span className="meta">
            <StatusGlyph status={r.status} />
            <RecoveryAmount r={r} />
            <span className="muted ell">{r.nextStep}</span>
          </span>
        </a>
      ))}
    </>
  );
}

function BillList({ bills }: { bills: ReturnType<typeof vendorBills> }) {
  return (
    <div className="a-list">
      {bills.map((b) => (
        <div className="a-item" key={b.bill}>
          <span className="txt"><b>{b.bill}</b> for <b><Amount cents={b.amount} /></b>
            {b.times > 1 ? <span className="risk-words"> · paid {b.times} times</span> : ' · paid once'}</span>
          <span className="when">{day(b.last)}</span>
        </div>
      ))}
    </div>
  );
}

function Contacts({ vendor: v }: { vendor: Vendor }) {
  return (
    <div className="a-hl">
      <Card title="Contact" icon="person"><p className="big">{v.contact.name}</p><p className="sub">{v.contact.role}</p></Card>
      <Card title="Email addresses" icon="at"><p className="big"><span className="a-link">{v.contact.email}</span></p></Card>
      <Card title="Terms" icon="clock"><p className="big">{v.terms}</p><p className="sub">Vendor since {v.since}</p></Card>
    </div>
  );
}
