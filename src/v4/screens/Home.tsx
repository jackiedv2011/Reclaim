// #/home: the welcome actions, the largest vendor's monthly payments, vendors with open findings, the open figures,
// money coming back (Returned and Outstanding, never summed) and what is waiting on whom.
import { useState, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { AreaChart, MiniBars } from '../v4/shell/HomeCharts';
import { creep, leakInsights } from '../data/insights-extra';
import { Amount, Button, CountAmount, Monogram, WithAmounts, vendorHue, type Hue, LEAK_HUE } from '../components/primitives';
import { VerdictWord } from '../components/VerdictWord';
import { RECOVERING, describeTypes, figureFindings, isOpen, queue, type FigureName } from '../data/derive';
import { company, findings, me, payments, people, today, totals, vendorById, type CurrencyAmount, type Vendor } from '../data/sample';
import { formatTotals } from '@/lib/currency';
import { MONTH_LABELS, day } from '../format';
import { navigate, useHost, useStore } from '../store';
import { decisionFor, turn } from '../data/recoveries-extra';
import { approvalRows, isOpenRecovery, liveOf, openDraft, useRecoveryState } from './recoveryStore';

type Who = 'you' | 'approver' | 'vendor';
const WHO_LABEL = (): Record<Who, string> => ({ you: 'You', approver: 'Approver', vendor: 'Vendor' });
const CHIPS = (): Record<'all' | Who, string> => ({ all: 'All', you: 'On you', approver: `On ${people.approver.name}`, vendor: 'On vendors' });
/** Each figure and leak kind keeps one hue (system.css): clay to review, risk to verify, ochre prevention, plum patterns. */
const FIGURE_HUE: Partial<Record<FigureName, Hue>> = { 'Flagged for review': 'clay', 'Payments to verify': 'risk', Prevention: 'ochre' };
/** The three months ending at `anchor` (an ISO date; the newest payment by default) as 'YYYY-MM'. */
export const last3 = (anchor: string = payments[0]?.date ?? today) => {
  const [y, m] = anchor.split('-').map(Number) as [number, number];
  return [2, 1, 0].map((back) => { const d = new Date(y, m - 1 - back, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; });
};

/** Other-currency money behind a USD headline, shown beside it and never added to it. */
function OtherCurrencies({ list }: { list: CurrencyAmount[] }) {
  if (!list.length) return null;
  return <span className="h-other t-small ink-3">Also {formatTotals(list.map((x) => ({ currency: x.currency, amount: x.amount })))}</span>;
}

const count = (k: number, word: string) => `${k.toLocaleString('en-US')} ${word}${k === 1 ? '' : 's'}`;

export function Home() {
  const { statuses, figures, counts, recoveries } = useStore();
  const host = useHost();
  const LAST3 = last3();
  const year = (payments[0]?.date ?? today).slice(0, 4);
  const [chip, setChip] = useState<'all' | Who>('all');
  const toReview = queue(statuses, (s) => s === 'Needs review');
  const lead = [...toReview].filter((f) => f.track === 'Recoverable').sort((a, b) => b.amount - a.amount)[0] ?? toReview[0];
  const leadVendor = lead && vendorById(lead.vendorId);

  // Live from the recovery store, so Home agrees with Approvals and Recoveries after each action (amendment 4).
  const rs = useRecoveryState();
  const waitingApprovals = approvalRows(rs, recoveries).filter((a) => a.state === 'waiting');
  const yourTurn = recoveries.filter(isOpenRecovery).map((r) => ({ r, draft: !!openDraft(rs, r) }))
    .map((x) => ({ ...x, t: turn(x.r, liveOf(rs, x.r.id), x.draft) })).filter((x) => x.t.who === 'you');
  const needsInfo = findings.find((f) => statuses[f.id] === 'Needs info');
  const bank = findings.find((f) => f.risk && isOpen(statuses[f.id]));

  const waiting = [
    // On you when you may approve it (the case page's own rule, decisionFor); on the approver otherwise (Q25).
    ...waitingApprovals.map((a) => ({ a, mineToApprove: !!decisionFor(host?.caseProps(a.findingId) ?? null)?.canApprove }))
      .map(({ a, mineToApprove }) => ({ v: vendorById(a.rec.vendorId), who: (mineToApprove ? 'you' : 'approver') as Who, amount: a.rec.requested, currency: a.rec.currency,
        text: `${mineToApprove ? 'Request waiting on your approval' : `Request waiting on ${people.approver.name}`} · ${a.days ? `${a.days} days` : 'asked today'}`, since: a.askedOn, href: `#/approvals?tab=waiting&id=${a.id}` })),
    ...yourTurn.map(({ r, t }) => ({ v: vendorById(r.vendorId), who: 'you' as Who, amount: r.requested, currency: r.currency, text: t.line,
      since: r.activity[0]?.date ?? findings.find((f) => f.id === r.findingId)!.date, href: `#/recoveries/${r.id}` })),
    // Requests out with a vendor, waiting on their reply or payment (Q22).
    ...recoveries.filter(isOpenRecovery).map((r) => ({ r, t: turn(r, liveOf(rs, r.id), !!openDraft(rs, r)) })).filter((x) => x.t.who === 'vendor')
      .map(({ r, t }) => ({ v: vendorById(r.vendorId), who: 'vendor' as Who, amount: r.outstanding || r.requested, currency: r.currency, text: t.line,
        since: r.activity[0]?.date ?? findings.find((f) => f.id === r.findingId)!.date, href: `#/recoveries/${r.id}` })),
    needsInfo && { v: vendorById(needsInfo.vendorId), who: 'vendor' as Who, amount: needsInfo.amount, currency: needsInfo.currency, text: `${needsInfo.type} · needs information`,
      since: needsInfo.date, href: `#/findings?tab=info&open=${needsInfo.id}` },
    bank && { v: vendorById(bank.vendorId), who: 'you' as Who, amount: bank.amount, currency: bank.currency, text: <>Bank details changed, then <Amount cents={bank.amount} currency={bank.currency} /> went to the new account</>,
      since: bank.date, href: `#/findings?tab=risk&open=${bank.id}` },
  ].filter(Boolean) as { v: Vendor; who: Who; amount: number; currency: string; text: ReactNode; since: string; href: string }[];
  waiting.sort((a, b) => b.since.localeCompare(a.since)); // Since ↓, as 48's Date ↓
  const shown = waiting.filter((w) => chip === 'all' || w.who === chip);

  const byFigure = figureFindings(statuses);
  // A count of findings, not money, so every currency is in it; the dollar figure above stays USD only (Q17).
  const toReviewCount = findings.filter((f) => f.flaggedAnyCurrency ?? f.counts?.flagged !== undefined).length;
  const found: { name: FigureName; href: string }[] = [
    { name: 'Flagged for review', href: '#/findings' },
    { name: 'Payments to verify', href: '#/findings?tab=risk' },
    { name: 'Prevention', href: '#/findings?tab=prevention' },
  ];
  const leaks = leakInsights.filter((i) => !i.reviewed);

  // Vendors with open findings (24's Accounts rows): each shows its count, never a total across tracks.
  const openBy = new Map<string, number>();
  findings.filter((f) => isOpen(statuses[f.id])).forEach((f) => openBy.set(f.vendorId, (openBy.get(f.vendorId) ?? 0) + 1));
  const openVendors = [...openBy].sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ v: vendorById(id), n }));
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const months = creep.months;
  const n = months.length;
  const lastVsPrev = n > 1 ? months[n - 1]! - months[n - 2]! : 0;
  const span = n ? `${MONTH_LABELS[0]} – ${MONTH_LABELS[n - 1]} ${year}` : year;

  // 48's "Last 3 months" bars: Returned by the month its credit was matched; Ready to request by the month the finding was paid.
  // USD only, like the Returned figure above it; other currencies are listed beside it, never added in.
  // Each chart ends at its own newest date: money returned this month on a ledger from last year still shows (Q21).
  const returnedUsd = recoveries.filter((r) => r.returned > 0 && r.currency === 'USD');
  const newestReturn = returnedUsd.map((r) => r.returnedOn ?? '').sort().at(-1);
  const RETURNED3 = newestReturn && newestReturn > (payments[0]?.date ?? '') ? last3(newestReturn) : LAST3;
  const returnedByMonth = RETURNED3.map((m) => returnedUsd.filter((r) => r.returnedOn?.startsWith(m)).reduce((a, r) => a + r.returned, 0));
  // The same findings the Ready to request figure counts (figuresOf verified), by the month they were paid.
  const readyByMonth = LAST3.map((m) => findings.filter((f) => f.counts?.verified && f.date.startsWith(m)).reduce((a, f) => a + f.counts!.verified!, 0));
  const labelsOf = (ms: string[]) => ms.map((m) => MONTH_LABELS[Number(m.slice(5, 7)) - 1]);
  const last3Labels = labelsOf(LAST3);
  const returned3Labels = labelsOf(RETURNED3);

  const returnedBy = recoveries.filter((r) => r.returned > 0);
  const withVendors = recoveries.filter((r) => RECOVERING.includes(r.status));

  return (
    <div className="page home">
      <div className="phead">
        <div className="trow"><h1>{me.email ? `Welcome, ${me.name}` : 'Welcome'}</h1></div>
      </div>
      <div className="h-acts">
        <Button kind="primary" onClick={() => navigate(lead ? `#/findings?open=${lead.id}` : '#/findings')}>
          <Icon name="findings" />Review {count(counts.findings, 'finding')}
        </Button>
        <Button onClick={host.importPayments} disabled={!host.canImport}>
          <Icon name="inbox" className="ink-hue hue-slate" />Import payments
        </Button>
        <Button onClick={() => navigate('#/recoveries')}><Icon name="recoveries" className="ink-hue hue-green" />Recoveries</Button>
        <Button onClick={() => navigate('#/insights')}><Icon name="insights" className="ink-hue hue-plum" />Insights</Button>
        <span className="h-date">{company.todayLabel}</span>
      </div>

      <section className="h-big">
        {creep.vendor && (
        <article className="h-card h-bal hue-plum">
          <div className="h-bal-head">
            <div>
              <p className="h-bal-name">Paid to {creep.vendor.name}</p>
              <p className="h-bal-fig"><CountAmount cents={creep.vendor.paidThisYear} currency={creep.vendor.currency} /></p>
            </div>
            <div className="h-seg" role="group" aria-label="View">
              <button type="button" className="btn icon" aria-pressed={view === 'chart'} onClick={() => setView('chart')} aria-label="Chart"><Icon name="insights" /></button>
              <button type="button" className="btn icon" aria-pressed={view === 'table'} onClick={() => setView('table')} aria-label="Table"><Icon name="payments" /></button>
            </div>
          </div>
          <div className="h-bal-period">
            <span>{span}</span>
            {n > 1 && <span className="h-delta" title={`${MONTH_LABELS[n - 1]} against ${MONTH_LABELS[n - 2]}`}><Icon name="arrowUR" /><Amount cents={lastVsPrev} currency={creep.vendor.currency} /></span>}
          </div>
          {view === 'chart'
            ? <AreaChart values={months} labels={MONTH_LABELS.slice(0, n).map((m, i) => (n > 6 && i % 2 ? '' : m))} title={`Paid to ${creep.vendor.name} each month, ${span}`} />
            : (
              <ul className="h-months">
                {months.map((c, i) => <li key={i}><span>{MONTH_LABELS[i]}</span><Amount cents={c} currency={creep.vendor!.currency} /></li>)}
              </ul>
            )}
        </article>
        )}

        <article className="h-card h-acc">
          <div className="h-acc-in">
            <div className="h-cardhead">Vendors with open findings
              <a className="h-btn-circ" href="#/vendors" aria-label="Open vendors"><Icon name="arrowUR" /></a>
            </div>
            <ul className="h-acc-rows">
              {openVendors.slice(0, 4).map(({ v, n }) => (
                <li key={v.id}>
                  <a className="h-acc-row" href={`#/vendors/${v.id}`}>
                    <Monogram initials={v.initials} hue={vendorHue(v.id)} />
                    <span className="nm">{v.name}</span>
                    <span className="h-acc-n">{n} open</span>
                  </a>
                </li>
              ))}
            </ul>
            <a className="h-create" href="#/vendors"><span className="h-btn-circ"><Icon name="vendors" /></span>All {count(company.source.vendors, 'vendor')}</a>
          </div>
          {lead && (
            <a className="h-auto" href={`#/findings?open=${lead.id}`}>
              <div>
                <p className="h-auto-t">{leadVendor.name} · {lead.type} · <Amount cents={lead.amount} currency={lead.currency} /></p>
                <p className="h-auto-p"><VerdictWord word={lead.verdict.word} unconfirmed={false} /> <WithAmounts text={lead.verdict.sentence} /></p>
              </div>
              <span className="h-btn-circ"><Icon name="chev" /></span>
            </a>
          )}
        </article>
      </section>

      <section className="h-low">
        <article className="h-card h-lowcard">
          <div className="h-cardhead">Found to review
            <a className="h-btn-circ" href="#/findings" aria-label="Open findings"><Icon name="arrowUR" /></a>
          </div>
          <div className="h-stats three">
            {found.map((r) => (
              <a key={r.name} href={r.href}>
                <span className={`h-label hue-${FIGURE_HUE[r.name]}`}><span className="dot" />{r.name}</span>
                <span className="h-value"><CountAmount cents={figures[r.name]} currency="USD" /></span>
                {r.name === 'Flagged for review' && <OtherCurrencies list={totals.others.flagged} />}
                {r.name === 'Payments to verify' && <OtherCurrencies list={totals.others.atRisk} />}
              </a>
            ))}
          </div>
          <div className="h-foot">
            <div>
              <span className="h-label">To review</span>
              <span className="h-value" title={describeTypes(byFigure['Flagged for review']) || undefined}>{toReviewCount ? count(toReviewCount, 'finding') : 'None open'}{host.lockedCount > 0 && ` · ${host.lockedCount} locked`}</span>
            </div>
            <a className="h-link" href="#/findings">View <Icon name="chev" /></a>
          </div>
        </article>
        <article className="h-card h-lowcard">
          <div className="h-cardhead">Leaks to watch
            <a className="h-btn-circ" href="#/insights" aria-label="Open insights"><Icon name="arrowUR" /></a>
          </div>
          <div className="h-stats three">
            {leaks.slice(0, 3).map((i) => (
              <a key={i.id} href="#/insights" title={i.sentence}>
                <span className={`h-label hue-${LEAK_HUE[i.kind] ?? 'slate'}`}><span className="dot" />{i.kind}</span>
                <span className="h-value">{i.vendorId ? vendorById(i.vendorId).short : 'Several vendors'}</span>
              </a>
            ))}
          </div>
          <div className="h-foot">
            <div>
              <span className="h-label">Not reviewed</span>
              <span className="h-value">{count(leaks.length, 'pattern')}</span>
            </div>
            <a className="h-link" href="#/insights">View <Icon name="chev" /></a>
          </div>
        </article>
      </section>

      <h2 className="h-sec">Money coming back
        {/* Mercury's month stepper; the preview holds one year, so both arrows are off */}
        <span className="h-period">
          <button type="button" className="ibtn" aria-label="Previous year" disabled><Icon name="back" /></button>
          {year}
          <button type="button" className="ibtn" aria-label="Next year" disabled><Icon name="chev" /></button>
        </span>
      </h2>
      <section className="h-move">
        <article className="h-card hue-green">
          <div className="h-top">
            <span className="h-label2">Returned</span>
            <span className={`h-fig${figures.Returned > 0 ? ' returned-ink' : ''}`}><CountAmount cents={figures.Returned} currency="USD" /></span>
            <OtherCurrencies list={totals.others.returned} />
          </div>
          <div className="h-list">
            <p className="h-listhead">Returned by</p>
            {returnedBy.map((r) => (
              <a key={r.id} className="h-row" href={`#/recoveries/${r.id}`}>
                <Monogram initials={vendorById(r.vendorId).initials} hue={vendorHue(r.vendorId)} />
                <span className="nm">{vendorById(r.vendorId).name}</span>
                <Amount cents={r.returned} currency={r.currency} />
              </a>
            ))}
            <a className="h-row" href="#/recoveries"><span className="h-arrow"><Icon name="arrowUR" /></span><span className="nm">View all</span></a>
          </div>
          <div className="h-bottom">
            <div>
              <p className="h-label2">Last 3 months</p>
              <p className="h-sm"><Amount cents={returnedByMonth.reduce((x, y) => x + y, 0)} currency="USD" /></p>
            </div>
            <MiniBars values={returnedByMonth} labels={returned3Labels} title="Returned by month" currency="USD" />
          </div>
        </article>
        <article className="h-card hue-clay">
          <div className="h-top">
            <span className="h-label2">Outstanding</span>
            <span className="h-fig"><CountAmount cents={figures.Outstanding} currency="USD" /></span>
          </div>
          <div className="h-list">
            <p className="h-listhead">With vendors</p>
            {withVendors.map((r) => (
              <a key={r.id} className="h-row" href={`#/recoveries/${r.id}`}>
                <Monogram initials={vendorById(r.vendorId).initials} hue={vendorHue(r.vendorId)} />
                <span className="nm">{vendorById(r.vendorId).name}</span>
                <Amount cents={r.outstanding} currency={r.currency} />
              </a>
            ))}
            <a className="h-row" href="#/recoveries"><span className="h-arrow"><Icon name="arrowUR" /></span><span className="nm">View all</span></a>
          </div>
          <div className="h-bottom">
            <div>
              <p className="h-label2">Ready to request</p>
              <p className="h-sm"><Amount cents={figures['Ready to request']} currency="USD" /></p>
            </div>
            <MiniBars values={readyByMonth} labels={last3Labels} title="Ready to request by month paid" currency="USD" />
          </div>
        </article>
      </section>

      <h2 className="h-sec h-sec-t">Waiting <a className="h-link" href="#/approvals">View all <Icon name="chev" /></a></h2>
      <nav className="tabs h-chips">
        {(['all', 'you', 'approver', 'vendor'] as const).filter((c) => c !== 'approver' || people.approver.email !== people.preparer.email).map((c) => {
          const n = c === 'all' ? waiting.length : waiting.filter((w) => w.who === c).length;
          return (
            <a key={c} href="#/home" className={chip === c ? 'on' : ''} aria-current={chip === c ? 'true' : undefined}
              onClick={(e) => { e.preventDefault(); setChip(c); }}>
              {CHIPS()[c]}
              <span className="ct">{n}</span>
            </a>
          );
        })}
      </nav>
      <div className="h-table">
        <div className="h-tr h-th">
          <span>Since <span aria-hidden="true">↓</span></span><span>To/From</span>
          <span className="r">Amount</span><span>What</span><span>Waiting on</span>
        </div>
        {shown.map((w) => (
          <a key={w.href} className="h-tr" href={w.href}>
            <span>{day(w.since)}</span>
            <span className="h-who"><Monogram initials={w.v.initials} hue={vendorHue(w.v.id)} /><span className="nm">{w.v.name}</span></span>
            <span className="r"><Amount cents={w.amount} currency={w.currency} /></span>
            <span className="tx" title={typeof w.text === 'string' ? w.text : undefined}>{w.text}</span>
            <span className="tx">{WHO_LABEL()[w.who]}</span>
          </a>
        ))}
      </div>

      <p className="h-dataline">
        {company.source.name} · synced {company.source.synced} · covers {company.source.covers} · {count(company.source.payments, 'payment')} · {count(company.source.vendors, 'vendor')}
      </p>
      {!!company.source.currencyNotes?.length && (
        <ul className="h-dataline h-currency-notes" aria-label="Currency notes">
          {company.source.currencyNotes.map((t) => <li key={t}>{t}</li>)}
        </ul>
      )}
    </div>
  );
}
