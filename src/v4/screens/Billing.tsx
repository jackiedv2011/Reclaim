// Settings › Plan & billing, laid out as Linear 39 (billing) and Linear 40 (plans):
// - Billing: the title with "All plans →" at its right; the current-plan card; a second card with the plan's checklist in
//   three columns and a note strip (on Free it is the upgrade card, with Upgrade at its right); then Recent invoices.
// - Plans: "‹ Plan & billing" crumb, the plan columns (name, price, billing line, button), then Usage and Features rows
//   with checks. Reclaim has two plans (D6), so two columns.
// Prices and plan contents are D6's ($15 a month Growth; Free keeps every finding, one open recovery, no AI).
// shortcut: invoices and the payment card are sample values, for the layout; real ones come from billing.
import type { ReactNode } from 'react';
import { company } from '../data/sample';
import { useStore } from '../store';
import { Icon } from '../components/Icon';
import { Button, Tag } from '../components/primitives';

const GROWTH = [
  'Every check on every payment', 'Every recovery open at once', 'Ask Reclaim',
  'Sync every morning', 'Vendor replies filed for you', 'Follow-ups drafted after 7 days',
  'Known facts pre-filled for proof', 'Monthly insights email', 'Up to 5 preparers',
];
const INVOICES = [
  { date: 'Nov 1, 2026', what: 'Growth, monthly', amount: '$15.00' },
  { date: 'Oct 1, 2026', what: 'Growth, monthly', amount: '$15.00' },
  { date: 'Sep 1, 2026', what: 'Growth, monthly', amount: '$15.00' },
];

export function BillingView({ free, note }: { free: boolean; note?: ReactNode }) {
  const { showToast } = useStore();
  const say = (message: string) => () => showToast({ message });
  const q = free ? '&plan=free' : '';
  return (
    <>
      <div className="bill-title">
        <h1>Plan &amp; billing</h1>
        <a className="bill-all" href={`#/settings?tab=plans${q}`}>All plans <Icon name="arrowR" /></a>
      </div>
      <p className="expl">Approvers are free on every plan. For questions about billing, <button type="button" className="inline-act" onClick={say('Contact would open an email to Reclaim support.')}>contact us</button>.</p>
      {note}

      <section>
        <div className="card group">
          <div className="srow">
            <span className="tile"><Icon name="card" /></span>
            <div className="txt">
              <b>{free ? 'Free' : `${company.plan} plan`} <Tag tone="neutral">Current</Tag></b>
              <span>{free ? 'Every finding in full, one open recovery at a time, no AI.' : '$15 a month, billed monthly. Next invoice Dec 1, 2026.'}</span>
            </div>
            <span className="val">{free ? '1 preparer' : '1 preparer · 1 approver'}</span>
          </div>
          {!free && (
            <div className="srow">
              <span className="tile"><Icon name="receipt" /></span>
              <div className="txt"><b>Payment method</b><span>Card ending 0418, expires 08/28</span></div>
              <button type="button" className="val link" aria-label="Change: Payment method" onClick={say('Change would open secure checkout to update the card.')}>Change<Icon name="chevR" /></button>
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="card bill-feat">
          <div className="bill-feat-head">
            <div className="txt">
              <b>{free ? 'Upgrade to Growth' : 'What Growth includes'}</b>
              <span>$15 a month for the company</span>
            </div>
            {free
              ? <span className="acts"><Button kind="ghost" onClick={() => { location.hash = `#/settings?tab=plans${q}`; }}>Compare plans</Button>
                  <Button kind="primary" onClick={say('Upgrade would leave Reclaim for secure checkout: Growth, $15 a month.')}>Upgrade</Button></span>
              : <Button kind="ghost" onClick={() => { location.hash = '#/settings?tab=plans'; }}>Compare plans</Button>}
          </div>
          <ul className="bill-checks">
            {GROWTH.map((g) => <li key={g}><Icon name="check" />{g}</li>)}
          </ul>
          <p className="bill-note"><Icon name="info" />{free
            ? 'Your findings and recoveries stay as they are when you upgrade. Nothing is sent until you approve it.'
            : 'Switching to Free keeps every finding. Recoveries already open stay workable; new ones open one at a time.'}</p>
        </div>
      </section>

      <section>
        <h2>Recent invoices</h2>
        <div className="card group">
          {free
            ? <div className="srow"><div className="txt"><span>No invoices yet</span></div></div>
            : INVOICES.map((i) => (
              <div className="srow" key={i.date}>
                <span className="tile"><Icon name="doc" /></span>
                <div className="txt"><b>{i.date}</b><span>{i.what}</span></div>
                <span className="val">{i.amount} <Tag tone="positive">Paid</Tag></span>
                <button type="button" className="btn icon" aria-label={`Download invoice for ${i.date}`} onClick={say(`Download would save the ${i.date} invoice as a PDF.`)}><Icon name="download" /></button>
              </div>
            ))}
        </div>
      </section>
    </>
  );
}

type Cell = boolean | string;
const PLAN_ROWS: { group: string; rows: [string, Cell, Cell][] }[] = [
  { group: 'Usage', rows: [
    ['Payments checked', 'Unlimited', 'Unlimited'],
    ['Recoveries open at once', '1', 'Unlimited'],
    ['Preparers', '1', 'Up to 5'],
    ['Approvers', 'Free, unlimited', 'Free, unlimited'],
  ] },
  { group: 'Checks and recoveries', rows: [
    ['Every check, every finding in full', true, true],
    ['Proof before any vendor is contacted', true, true],
    ['Requests drafted for you to approve', true, true],
    ['Sync every morning', false, true],
  ] },
  { group: 'AI', rows: [
    ['Ask Reclaim', false, true],
    ['Vendor replies filed in the right recovery', false, true],
    ['Follow-ups drafted after 7 days', false, true],
    ['Monthly insights email', false, true],
  ] },
];

const PLANS = [['Free', '$0', 'Free for one preparer'], ['Growth', '$15 a month', 'For the company, billed monthly']] as const;

export function PlansView({ free }: { free: boolean }) {
  const { showToast } = useStore();
  const cur = free ? 'Free' : 'Growth';
  const cell = (c: Cell) => c === true ? <Icon name="check" className="yes" /> : c === false ? <span className="no" aria-label="Not included">–</span> : c;
  return (
    <>
      <h1>Plans</h1>
      <p className="expl">You are on the {cur} plan. Approvers are free on every plan, and no plan changes what Reclaim may send without a person.</p>
      {/* The plan columns sit above the table (Linear 40), on the same 40/30/30 grid as its rows. */}
      <div className="plans-cols">
        <span />
        {PLANS.map(([n, p, sub]) => (
          <div key={n} className={n === cur ? 'cur' : ''}>
            <b>{n}</b><span className="price">{p}</span><span className="sub">{sub}</span>
            {n === cur
              ? <Button kind="secondary" disabled>Current plan</Button>
              : <Button kind={n === 'Growth' ? 'primary' : 'secondary'}
                  onClick={() => showToast({ message: n === 'Growth' ? 'Upgrade would leave Reclaim for secure checkout: Growth, $15 a month.' : 'Switch to Free would take effect at the end of this billing month, Nov 30.' })}>
                  {n === 'Growth' ? 'Upgrade' : 'Switch to Free'}
                </Button>}
          </div>
        ))}
      </div>
      <table className="plans" aria-label="What each plan includes">
        {PLAN_ROWS.map((g) => (
          <tbody key={g.group}>
            <tr className="plans-grp"><th scope="rowgroup" colSpan={3}>{g.group}</th></tr>
            {g.rows.map(([label, a, b]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td><span className="sr">Free: </span>{cell(a)}</td>
                <td><span className="sr">Growth: </span>{cell(b)}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </>
  );
}
