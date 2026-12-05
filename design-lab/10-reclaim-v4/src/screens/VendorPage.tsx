// #/vendors/:id  (?tab=payments|spend|bills|findings|recoveries|contacts, ?pay=<QuickBooks id> opens a payment panel,
// ?ask=<answer id> docks Ask Reclaim scoped to this vendor with that question)
// V4 keeps Attio 34's layout (person record, Overview): a bar with close, ↑ ↓ and "3 of 10 in …", expand on the right;
// a 368 px record column (avatar + name, the wide button and icon buttons, Record Details, a second section); tabs with
// icons and counts; Highlights as six cards; Activity as item lists; Notes and Tasks as cards of rows. Reclaim's facts
// fill the Highlights, its payments the Activity, the vendor note the Notes slot and open findings and recoveries
// (with their next steps) the Tasks slot. The leak-focused spend chart has its own tab. All system components.
import { useEffect, useRef, type ReactNode } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { PaymentPanel } from '../components/PaymentPanel';
import { SpendChart } from '../components/SpendChart';
import { StatusGlyph } from '../components/StatusGlyph';
import { RecoveryAmount } from '../components/VendorPreview';
import { VerdictWord } from '../components/VerdictWord';
import { Amount, Avatar, Button, IconButton, Tabs, WithAmounts, vendorHue } from '../components/primitives';
import { findingsForPayment, openFindings, recoveryFigure, vendorBank, vendorBills, vendorOrder, vendorPayments, vendorRecoveries } from '../data/vendors-extra';
import { answers, company, type Finding, type Payment, type Recovery, type Vendor } from '../data/sample';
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

  if (!v) return <div className="page rec"><p className="rec-empty">No vendor with this link.</p></div>;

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
  const tabs: { id: string; label: string; icon: IconName; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: 'grid' },
    { id: 'payments', label: 'Payments', icon: 'pulse', count: v.payments },
    { id: 'spend', label: 'Spend', icon: 'coins' },
    { id: 'bills', label: 'Bills', icon: 'form', count: v.bills },
    { id: 'findings', label: 'Findings', icon: 'findings', count: fs.length },
    { id: 'recoveries', label: 'Recoveries', icon: 'recoveries', count: rs.length },
    { id: 'contacts', label: 'Contacts', icon: 'person' },
  ];
  const current = tabs.some((t) => t.id === tab) ? tab : 'overview';
  const payHref = (pid: string) => href({ pay: pid });
  const more = (to: string, label: string) => <a className="link" href={to}>{label}</a>;

  let body: ReactNode;
  if (current === 'payments') body = <><H title="Payments" count={v.payments} act={more(`#/payments?vendor=${id}`, 'Open in Payments')} /><PayList list={ps} hrefOf={payHref} who={v} /></>;
  else if (current === 'spend') body = <><H title="Paid each month" /><SpendChart vendor={v} /></>;
  else if (current === 'bills') body = <><H title="Bills" count={v.bills} /><BillList bills={bills} /></>;
  else if (current === 'findings') body = <><H title="Open findings" count={fs.length} /><div className="card rec-rows"><FindingTasks list={fs} short={v.short} /></div></>;
  else if (current === 'recoveries') body = <><H title="Recoveries" count={rs.length} /><div className="card rec-rows"><RecoveryTasks list={rs} short={v.short} /></div></>;
  else if (current === 'contacts') body = <><H title="Contacts" /><Contacts vendor={v} /></>;
  else body = (
    <>
      <H title="Highlights" />
      <Highlights vendor={v} findings={fs} recoveries={rs} payments={ps} />
      <H title="Activity" act={more(href({ tab: 'payments', pay: null }), 'View all')} />
      <PayList list={ps.slice(0, 4)} hrefOf={payHref} split who={v} />
      <H title="Notes" count={v.note ? 1 : 0} act={more(href({ tab: 'spend', pay: null }), 'Spend chart')} />
      {v.note && <div className="card rec-rows"><a className="rec-task" href={href({ tab: 'spend', pay: null })}><Icon name="doc" className="ink-3" /><span className="txt ink-1"><WithAmounts text={v.note} /></span>
        <span className="meta">From your {company.source.short} bills</span></a></div>}
      <H title="Tasks" count={fs.length + rs.length} act={fs.length > 0 ? more(href({ tab: 'findings', pay: null }), 'View all') : undefined} />
      {fs.length + rs.length > 0 && <div className="card rec-rows"><FindingTasks list={fs} short={v.short} /><RecoveryTasks list={rs} short={v.short} /></div>}
    </>
  );

  return (
    <div className="page rec v4-vp">
      <div className="rec-bar">
        <a className="btn icon" href="#/vendors" aria-label="Close, back to Vendors" title="Back to Vendors"><Icon name="x" /></a>
        <IconButton icon="chevU" label="Previous vendor" onClick={() => go(vendorOrder[pos - 2].id)} disabled={pos <= 1} />
        <IconButton icon="chevD" label="Next vendor" onClick={() => go(vendorOrder[pos].id)} disabled={pos >= vendorOrder.length} />
        <span className="t-small ink-3">{pos} of {vendorOrder.length} in Vendors, most paid first</span>
        <span className="sp" />
        <IconButton icon="expand" label="Open as panel" onClick={() => navigate(`#/vendors?open=${id}`)} />
      </div>

      <div className="rec-body">
        <aside className="rec-left">
          <div className="rec-name">
            <Avatar initials={v.initials} size="lg" hue={vendorHue(v.id)} />
            <h1 className="t-heading ink-1 ell">{v.name}</h1>
            <IconButton icon="ext" label={`Open in ${company.source.short}`} onClick={qb} />
          </div>
          <div className="rec-acts">
            <Button kind="primary" className="rec-wide" onClick={() => openAsk({ scopeVendorId: v.id })}><Icon name="chat" />Ask about {v.short}</Button>
            <a className="btn icon" href={`#/payments?vendor=${id}`} aria-label="Payments in the ledger" title="Payments in the ledger"><Icon name="card" /></a>
            <a className="btn icon" href={href({ tab: 'bills', pay: null })} aria-label="Bills" title="Bills"><Icon name="form" /></a>
            <a className="btn icon" href={href({ tab: 'findings', pay: null })} aria-label="Findings" title="Findings"><Icon name="findings" /></a>
            <a className="btn icon" href={href({ tab: 'recoveries', pay: null })} aria-label="Recoveries" title="Recoveries"><Icon name="recoveries" /></a>
          </div>
          <section className="rec-sec">
            <p className="rec-sec-h t-small ink-3">Record Details<Icon name="chevD" /></p>
            <dl className="fields rec-fields">
              <Field icon="idcard" l="Name">{v.name}</Field>
              <Field icon="tag" l="Category">{v.category}</Field>
              <Field icon="clock" l="Terms">{v.terms}</Field>
              <Field icon="person" l="Contact">{v.contact.name}, {v.contact.role}</Field>
              <Field icon="at" l="Email"><span className="rec-link">{v.contact.email}</span></Field>
              <Field icon="calendar" l="Vendor since">{v.since}</Field>
              <Field icon="coins" l="Discount">{v.discountTaken ? `Taken on ${v.discountTaken}` : <span className="ink-4">None taken</span>}</Field>
            </dl>
            {more(href({ tab: 'contacts', pay: null }), 'View all values')}
          </section>
          <section className="rec-sec">
            <p className="rec-sec-h t-small ink-3">Bank account<Icon name="chevD" /><Button kind="ghost" className="act" onClick={qb}>Open in {company.source.short}</Button></p>
            <p className={`t-ui ${bank.change ? 'risk-words' : 'ink-2'}`}>{bank.account}</p>
            {bank.change
              ? <p className="t-small ink-3">Changed {day(bank.change.on)} from {bank.change.from}. {bank.change.by}.</p>
              : <p className="t-small ink-3">On file since {bank.since}, no changes</p>}
          </section>
        </aside>

        <div className="rec-right">
          <Tabs className="rec-vtabs" label={`${v.name} record`} current={current} items={tabs.map((t) => ({
            id: t.id, count: t.count, href: href({ tab: t.id === 'overview' ? null : t.id, pay: null }),
            label: <><Icon name={t.icon} />{t.label}</>,
          }))} />
          <div className="rec-pane">{body}</div>
        </div>
      </div>

      {pay && <PaymentPanel id={pay} list={ps} onMove={(pid) => pid && navigate(href({ pay: pid }), true)} onClose={() => navigate(href({ pay: null }))} />}
    </div>
  );
}

/* ---------------------------------------------------------------- record pieces */

const H = ({ title, count, act }: { title: string; count?: number; act?: ReactNode }) => (
  <h2 className="rec-h card-label">{title}{count !== undefined && <span className="ct">{count}</span>}{act}</h2>
);

const Field = ({ icon, l, children }: { icon: IconName; l: string; children: ReactNode }) => (
  <div><dt><Icon name={icon} /><span className="ell">{l}</span></dt><dd className="ell">{children}</dd></div>
);

function HCard({ title, icon, children }: { title: string; icon: IconName; children: ReactNode }) {
  return (
    <section className="card rec-hcard">
      <h3 className="rec-hcard-h t-small ink-3"><span>{title}</span><Icon name={icon} /></h3>
      {children}
    </section>
  );
}

function Highlights({ vendor: v, findings: fs, recoveries: rs, payments: ps }: { vendor: Vendor; findings: Finding[]; recoveries: Recovery[]; payments: Payment[] }) {
  const bank = vendorBank[v.id];
  const last = ps[0];
  const rec = rs[0] && recoveryFigure(rs[0]);
  return (
    <div className="rec-hl">
      <HCard title="Paid this year" icon="coins">
        <p className="big"><Amount cents={v.paidThisYear} /></p>
        <p className="sub">{v.payments} payments for {v.bills} bills</p>
      </HCard>
      <HCard title="Last paid" icon="calendar">
        <p className="big">{last ? `${last.bill} · ${last.method}` : day(v.lastPaid)}</p>
        <p className="sub">{day(last ? last.date : v.lastPaid)}{last && <> · <Amount cents={last.amount} /></>}</p>
      </HCard>
      <HCard title="Bank account" icon="bank">
        <p className={`big ${bank.change ? 'risk-words' : ''}`}>{bank.account}</p>
        <p className="sub">{bank.change ? `Changed ${day(bank.change.on)}, was ${bank.change.from}` : `On file since ${bank.since}`}</p>
      </HCard>
      <HCard title="Average bill" icon="form">
        <p className="big"><Amount cents={v.averageBill} /></p>
        <p className="sub">{v.terms}</p>
      </HCard>
      <HCard title="Open findings" icon="findings">
        {fs.length
          ? <><p className={`big ${fs[0].risk ? 'risk-words' : ''}`}>{fs[0].type}</p><p className="sub">{fs.length > 1 ? `and ${fs.length - 1} more` : <><Amount cents={fs[0].amount} /> · {fs[0].verdict.word}</>}</p></>
          : <p className="sub">No open findings</p>}
      </HCard>
      <HCard title="Recoveries" icon="recoveries">
        {rec
          ? <><p className={`big ${rec.returned ? 'returned-words' : ''}`}><Amount cents={rec.amount} />&nbsp;{rec.name}</p><p className="sub">{rs[0].title}{rs.length > 1 ? ` · ${rs.length - 1} more` : ''}</p></>
          : <p className="sub">No recoveries</p>}
      </HCard>
    </div>
  );
}

function PayList({ list, hrefOf, who, split = false }: { list: Payment[]; hrefOf: (id: string) => string; who: Vendor; split?: boolean }) {
  if (!list.length) return <p className="rec-empty">No payments in this preview.</p>;
  // Attio puts the next item in its own box above the rest; the latest payment takes that slot.
  const groups = split && list.length > 1 ? [list.slice(0, 1), list.slice(1)] : [list];
  return (
    <>
      {groups.map((g, gi) => (
        <div className="card rec-rows" key={gi}>
          {g.map((p) => {
            const f = findingsForPayment(p.id)[0];
            return (
              <a className="rec-item" key={p.id} href={hrefOf(p.id)}>
                <Avatar initials={who.initials} />
                <span className="txt"><b>{who.short}</b> was paid <b><Amount cents={p.amount} /></b> by {p.method} for <b>{p.bill}</b>
                  {f && <span className={f.risk ? 'risk-words' : ''}> · {f.type}</span>}</span>
                <span className="when">{day(p.date)}</span>
              </a>
            );
          })}
        </div>
      ))}
    </>
  );
}

function FindingTasks({ list, short }: { list: Finding[]; short: string }) {
  const { statuses: st } = useStore();
  if (!list.length) return <p className="rec-empty">No open findings with {short}.</p>;
  return (
    <>
      {list.map((f) => (
        <a className="rec-task" key={f.id} href={`#/findings?tab=all&open=${f.id}`}>
          <span className={`txt ${f.risk ? 'risk-words' : 'ink-1'}`}>{f.type}</span>
          <span className="meta">
            <VerdictWord word={f.verdict.word} unconfirmed={false} />
            <StatusGlyph status={st[f.id]} />
            <Amount cents={f.amount} />
            <span>{day(f.date)}</span>
          </span>
        </a>
      ))}
    </>
  );
}

function RecoveryTasks({ list, short }: { list: Recovery[]; short: string }) {
  if (!list.length) return <p className="rec-empty">No recoveries with {short} yet.</p>;
  return (
    <>
      {list.map((r) => (
        <a className="rec-task" key={r.id} href={`#/recoveries/${r.id}`}>
          <span className="txt ink-1">{r.title}</span>
          <span className="meta">
            <StatusGlyph status={r.status} />
            <RecoveryAmount r={r} />
            <span className="ell"><WithAmounts text={r.nextStep} /></span>
          </span>
        </a>
      ))}
    </>
  );
}

function BillList({ bills }: { bills: ReturnType<typeof vendorBills> }) {
  return (
    <div className="card rec-rows">
      {bills.map((b) => (
        <div className="rec-item" key={b.bill}>
          <span className="txt"><b className="t-mono">{b.bill}</b> for <b><Amount cents={b.amount} /></b>
            {b.times > 1 ? <span className="risk-words"> · paid {b.times} times</span> : ' · paid once'}</span>
          <span className="when">{day(b.last)}</span>
        </div>
      ))}
    </div>
  );
}

function Contacts({ vendor: v }: { vendor: Vendor }) {
  return (
    <div className="rec-hl">
      <HCard title="Contact" icon="person"><p className="big">{v.contact.name}</p><p className="sub">{v.contact.role}</p></HCard>
      <HCard title="Email addresses" icon="at"><p className="big"><span className="rec-link">{v.contact.email}</span></p></HCard>
      <HCard title="Terms" icon="clock"><p className="big">{v.terms}</p><p className="sub">Vendor since {v.since}</p></HCard>
    </div>
  );
}
