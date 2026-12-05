// #/home  Calm and leak-focused: one prepared item, what is waiting on whom, money coming back as a path,
// November's findings by D2 figure (each figure alone, never summed), leaks to watch, then the data line.
import { Icon } from '../components/Icon';
import { PageTitle } from '../components/PageTitle';
import { Amount, Button, Monogram } from '../components/primitives';
import { RECOVERING, describeTypes, figureFindings, isOpen, queue, type FigureName } from '../data/derive';
import { company, findings, insights, people, vendorById } from '../data/sample';
import { money } from '../format';
import { navigate, useStore } from '../store';
import { turn } from '../data/recoveries-extra';
import { approvalRows, isOpenRecovery, liveOf, openDraft, useRecoveryState } from './recoveryStore';

export function Home() {
  const { statuses, figures, counts, showToast, recoveries } = useStore();
  const toReview = queue(statuses, (s) => s === 'Needs review');
  const lead = [...toReview].filter((f) => f.track === 'Recoverable').sort((a, b) => b.amount - a.amount)[0] ?? toReview[0];
  const leadVendor = lead && vendorById(lead.vendorId);

  // Live from the recovery store, so Home agrees with Approvals and Recoveries after each action (amendment 4).
  const rs = useRecoveryState();
  const waitingApprovals = approvalRows(rs, recoveries).filter((a) => a.state === 'waiting');
  // Every open recovery that is Dana's turn, the same rows the sidebar counts (re-review n10).
  const yourTurn = recoveries.filter(isOpenRecovery).map((r) => ({ r, draft: !!openDraft(rs, r) }))
    .map((x) => ({ ...x, t: turn(x.r, liveOf(rs, x.r.id), x.draft) })).filter((x) => x.t.who === 'you');
  const needsInfo = findings.find((f) => statuses[f.id] === 'Needs info');
  const bank = findings.find((f) => f.risk && isOpen(statuses[f.id]));

  const waiting = [
    ...waitingApprovals.map((a) => ({ mono: vendorById(a.rec.vendorId), text: `${money(a.rec.requested)} request waiting on ${people.marco.name} · ${a.days ? `${a.days} days` : 'asked today'}`, act: `Nudge ${people.marco.name}`, href: `#/approvals?tab=waiting&id=${a.id}` })),
    ...yourTurn.map(({ r, draft, t }) => ({ mono: vendorById(r.vendorId), text: t.line, act: draft ? 'Review draft' : 'Open', href: `#/recoveries/${r.id}` })),
    needsInfo && { mono: vendorById(needsInfo.vendorId), text: `${needsInfo.type} · waiting on an invoice copy`, act: 'Open', href: `#/findings?tab=info&open=${needsInfo.id}` },
    // The sentence carries the risk; no tag on top of it (amendment 9).
    bank && { mono: vendorById(bank.vendorId), text: `Bank details changed, then ${money(bank.amount)} went to the new account`, act: 'Open', href: `#/findings?tab=risk&open=${bank.id}` },
  ].filter(Boolean) as { mono: ReturnType<typeof vendorById>; text: string; act: string; href: string }[];

  // Each line describes only what its figure counts, generated from those findings (M1, m7).
  const byFigure = figureFindings(statuses);
  const found: { name: FigureName; href: string }[] = [
    { name: 'Flagged for review', href: '#/findings' },
    { name: 'Payments to verify', href: '#/findings?tab=risk' },
    { name: 'Prevention', href: '#/findings?tab=prevention' },
  ];

  const names = (list: typeof recoveries) => [...new Set(list.map((r) => vendorById(r.vendorId).short))];
  const and = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs[0] ?? '');
  const readyWith = names(recoveries.filter((r) => r.status === 'Ready to request'));
  // Approved but not sent yet is not "with" the vendor (re-review n3).
  const outstandingWith = names(recoveries.filter((r) => RECOVERING.includes(r.status) && r.status !== 'Approved'));
  const approvedFor = names(recoveries.filter((r) => r.status === 'Approved'));
  const outstandingLine = [outstandingWith.length && `With ${and(outstandingWith)}`, approvedFor.length && `${and(approvedFor)} approved, not sent yet`]
    .filter(Boolean).join(' · ');
  const openCount = recoveries.filter(isOpenRecovery).length;

  return (
    <div className="page home">
      <div className="phead">
        <PageTitle title="Home" sub={company.todayLabel} actions={<Button onClick={() => showToast({ message: `Import would open ${company.source.name} to pull new payments. Last synced ${company.source.synced}.` })}>Import payments</Button>} />
      </div>

      <div className="home-col">
        {lead && (
          <section className="lead">
            <p className="eyebrow"><Monogram initials={leadVendor.initials} />{leadVendor.name} · {lead.type}</p>
            <p className="lead-amt"><Amount cents={lead.amount} raised /></p>
            <p className="vline">{lead.verdict.word}. {lead.verdict.sentence}</p>
            <div className="lead-acts">
              <Button kind="primary" onClick={() => navigate(`#/findings?open=${lead.id}`)}>Review {counts.findings} findings</Button>
              <span className="ink3">Starts with recoverable findings</span>
            </div>
          </section>
        )}

        <section className="hsec">
          <h2 className="slabel">Waiting</h2>
          <ul className="work">
            {waiting.map((w) => (
              <li key={w.href} onClick={() => navigate(w.href)}>
                <Monogram initials={w.mono.initials} />
                <span className="nm">{w.mono.name}</span>
                <span className="tx">{w.text}</span>
                <Button size="sm" onClick={(e) => { e.stopPropagation(); navigate(w.href); }}>{w.act}</Button>
              </li>
            ))}
          </ul>
        </section>

        <section className="hsec">
          <h2 className="slabel">Money coming back</h2>
          {/* One headline figure, then the D2 path: each amount once, at body size, under its D2 name (token-sheet recovery). */}
          <p className="path-head"><Amount cents={figures.Returned} raised className="returned-ink" /> returned this year <span className="ink3">· {openCount} recoveries open</span></p>
          <ol className="path">
            <li>
              <span className="lb">Ready to request</span>
              <span className="fv"><Amount cents={figures['Ready to request']} /></span>
              <span className="dt">{readyWith.length ? and(readyWith) : 'Nothing waiting'}</span>
            </li>
            <li>
              <span className="lb">Outstanding</span>
              <span className="fv"><Amount cents={figures.Outstanding} /></span>
              <span className="dt">{outstandingLine || 'Nothing outstanding'}</span>
            </li>
            <li className="returned">
              <span className="lb">Returned</span>
              <span className="dt">CM-1182 from Sierra, Nov 25</span>
            </li>
          </ol>
        </section>

        <section className="hsec">
          <h2 className="slabel">Found in November</h2>
          <ul className="figs">
            {found.map((r) => {
              const list = byFigure[r.name];
              const n = list.length;
              return (
                <li key={r.name}>
                  <a href={r.href}>
                    <span className="lb">{r.name}</span>
                    <span className="tx"><Amount cents={figures[r.name]} /> across {n} {n === 1 ? 'finding' : 'findings'}</span>
                    <span className="dt">{n ? describeTypes(list) : 'None open'}</span>
                    <Icon name="chev" />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="hsec">
          <h2 className="slabel">Leaks to watch</h2>
          <ul className="figs">
            {insights.filter((i) => !i.reviewed).map((i) => (
              <li key={i.id}>
                <a href="#/insights">
                  <span className="lb">{i.kind}</span>
                  <span className="tx">{i.headline}</span>
                  <Icon name="chev" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="dataline home-foot">
          {company.source.name} · synced {company.source.synced} · covers {company.source.covers} · {company.source.payments.toLocaleString('en-US')} payments · {company.source.vendors} vendors
        </p>
      </div>
    </div>
  );
}
