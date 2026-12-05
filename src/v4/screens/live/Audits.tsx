// #/audits on live data, drawn with V4's system: every audit in this workspace, the open audit's coverage, and the
// files it was built from. Same props, selectors and actions as workspace/views/Audits.tsx; its coverage matrix and
// fact tape are reused in a .wk frame.
import { useState } from 'react';
import { useEntitlements } from '@/lib/auth/AuthContext';
import { formatCurrency, plural } from '@/lib/format';
import { overviewSummary } from '@/ledger/views';
import { assessRecordReadiness } from '@/audit/dataReadiness';
import { readingNotes } from '@/lib/csvMapping';
import type { LedgerEnvironment } from '@/ledger/store';
import { describeQuickBooksSync } from '@/ledger/quickbooksSync';
import type { LedgerProjectSummary } from '@/ledger/projects';
import { ladder } from '@/workspace/selectors';
import { useHeadlineMoney } from '@/workspace/preferences';
import { AuditTape, CoverageMatrix } from '@/workspace/views/AuditVisuals';
import '@/workspace/views/audits.css';
import { Icon } from '../../components/Icon';
import { PageTitle } from '../../components/PageTitle';
import { Button, Fields, Tag } from '../../components/primitives';
import './live.css';

export interface AuditsProps {
  env: LedgerEnvironment;
  projects: LedgerProjectSummary[];
  activeProjectId: string | null;
  /** Set when the open ledger is the demo session, which is never saved. */
  sampleSession: boolean;
  onOpenProject: (id: string) => void;
  onStartAudit: () => void;
  onAddRecords: () => void;
  onRunSample: () => void;
  /** Takes one uploaded file back out of the open audit. */
  onRemoveImport: (batchId: string) => void;
}

const when = (ts: number) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(ts));

export function Audits({ env, projects, activeProjectId, sampleSession, onOpenProject, onStartAudit, onAddRecords, onRunSample, onRemoveImport }: AuditsProps) {
  const [removing, setRemoving] = useState<string | null>(null);
  const s = overviewSummary(env);
  const l = ladder(env);
  const entitlements = useEntitlements();
  const readiness = assessRecordReadiness(env.records, s.skippedCount, env.imports.flatMap((batch) => batch.detectedColumns ?? []));
  const money = useHeadlineMoney();
  // shortcut: an audit's flaggedValue is one figure across currencies; split it when audits carry per-currency totals.
  const flaggedOf = (p: LedgerProjectSummary) => (!sampleSession && p.id === activeProjectId ? l.flagged : p.flaggedValue);
  const latest = env.imports.at(-1);
  const allChecks = readiness.availableCheckCount === readiness.totalCheckCount;

  return (
    <div className="page lv">
      <div className="phead">
        <PageTitle title="Audits" sub="The open audit is what every other page shows." actions={<>
          <Button kind="ghost" onClick={onRunSample}>Try the sample ledger</Button>
          <Button onClick={onAddRecords}><Icon name="plus" />Add records</Button>
          <Button kind="primary" onClick={onStartAudit}><Icon name="plus" />Start a new audit</Button>
        </>} />
      </div>

      <div className="lv-body">
        {env.records.length > 0 && (
          <div className="wk v4-embed">
            <section className="au-bento" aria-label="The open audit at a glance">
              <CoverageMatrix records={env.records} findings={env.result.findings} />
              <AuditTape
                rows={[
                  ['PAYMENTS', s.recordCount.toLocaleString('en-US')],
                  ['VENDORS', s.vendorCount.toLocaleString('en-US')],
                  ['SPAN', s.dateRangeLabel ?? '—'],
                  ['CHECKS', `${readiness.availableCheckCount}/${readiness.totalCheckCount}`],
                  ['FLAGGED', `${money(l.flagged)} · ${l.flaggedCount}`],
                  ['OPEN', String(l.openCount)],
                  ['SKIPPED', String(s.skippedCount)],
                  ['FILES', String(env.imports.length)],
                ]}
                foot={latest ? `${latest.sourceLabel} · ${when(latest.importedAt)}` : undefined}
              />
            </section>
          </div>
        )}

        <section className="lv-sec">
          <h2>Your audits</h2>
          <p className="expl">Open one to work on it. Each audit keeps its own findings, decisions and recoveries.</p>
          {projects.length === 0 && !sampleSession ? (
            <div className="card lv-empty"><b>No audits yet</b><span>Start your first audit. Every audit is kept here so you can come back to it.</span></div>
          ) : (
            <div className="card lv-table">
              <table className="table">
                <thead>
                  <tr><th>Audit</th><th className="r">Records</th><th className="r">Open findings</th><th className="r">Flagged</th><th>Last updated</th><th className="r">Potential recovery (USD)</th></tr>
                </thead>
                <tbody>
                  {sampleSession && (
                    <tr aria-current="true">
                      <td><span className="lv-name">Sample payment ledger <Tag>Open</Tag></span><span className="lv-sub">Demo data — not saved to your account</span></td>
                      <td className="r num">{s.recordCount}</td>
                      <td className="r num">{l.openCount}</td>
                      <td className="r num">{money(l.flagged)}</td>
                      <td className="muted">Now</td>
                      <td className="r num">{formatCurrency(l.potential)}</td>
                    </tr>
                  )}
                  {projects.map((p) => {
                    const isActive = !sampleSession && p.id === activeProjectId;
                    return (
                      <tr key={p.id} className="lv-click" onClick={() => onOpenProject(p.id)} aria-current={isActive ? 'true' : undefined}>
                        <td>
                          <span className="lv-name">
                            <button type="button" className="lv-open" onClick={(e) => { e.stopPropagation(); onOpenProject(p.id); }} aria-label={`Open ${p.name} audit`}>{p.name}</button>
                            {isActive && <Tag>Open</Tag>}
                          </span>
                          <span className="lv-sub">{p.sourceLabel}</span>
                        </td>
                        <td className="r num">{p.recordCount}</td>
                        <td className="r num">{isActive ? l.openCount : p.openCaseCount}</td>
                        <td className="r num">{money(flaggedOf(p))}</td>
                        <td className="muted">{when(p.updatedAt)}</td>
                        <td className="r num">{isActive ? formatCurrency(l.potential) : p.potentialRecoveryValue === undefined ? '—' : formatCurrency(p.potentialRecoveryValue)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="lv-note" data-testid="audit-usage">
            {entitlements.limits.blocksRepeatUploads
              ? `Unlimited uploads on Free · the ${entitlements.limits.findingsVisible} lowest-value findings of each · one audit per ledger`
              : 'Unlimited uploads and re-audits · every finding'}
          </p>
        </section>

        <section className="lv-sec" data-testid="audits-explainer">
          <h2>What an audit is</h2>
          <p className="expl">
            One payment ledger — a CSV export from your accounting system — run through Reclaim&apos;s eight checks. Start a new audit for a new
            file (a new month, a new entity); add records to the open audit when you export more of the same books.
          </p>
          <ol className="lv-steps" aria-label="How an audit works">
            <li className="card"><Icon name="inbox" /><b>1. Upload</b><span>A CSV with vendor, payment date and amount paid. More columns, more checks.</span></li>
            <li className="card"><Icon name="search" /><b>2. Review findings</b><span>Open each one, read the rows behind it, and say whether it&apos;s real.</span></li>
            <li className="card"><Icon name="coins" /><b>3. Recover</b><span>Send the request from your own email, then record what came back.</span></li>
          </ol>
        </section>

        <section className="lv-sec">
          <h2>What the open audit was built from <Tag tone={allChecks ? 'positive' : 'caution'}>{readiness.availableCheckCount} of {readiness.totalCheckCount} checks</Tag></h2>
          <div className="card">
            <Fields rows={[
              ['Payment records', <span className="num">{s.recordCount}</span>],
              ['Vendors', <span className="num">{s.vendorCount}</span>],
              ['Date range', s.dateRangeLabel ?? '—'],
              ['Rows skipped', <span className="num">{s.skippedCount}</span>],
            ]} />
            {readiness.weakerChecks.length > 0
              ? <ul className="lv-notes">{readiness.weakerChecks.map((check) => <li key={check.label}>{check.label}</li>)}</ul>
              : <p className="lv-note">These records carry every column all {readiness.totalCheckCount} checks need.</p>}
          </div>
        </section>

        <section className="lv-sec">
          <h2>Sources</h2>
          <p className="expl">{env.imports.length} {plural(env.imports.length, 'file')} in this audit. Reclaim only reads the files you give it. It has no connection to your accounting system and cannot change your books.</p>
          <div className="card lv-rows">
            {env.imports.map((batch) => (
              <div className="lv-row" key={batch.id}>
                <div className="lv-row-main">
                  <b>{batch.sourceLabel}</b>
                  <span className="lv-sub">
                    {batch.quickbooksSync
                      ? `QuickBooks · ${describeQuickBooksSync(batch.quickbooksSync)}`
                      : `${batch.mode === 'sample' ? 'Sample data' : 'Uploaded file'} · ${batch.recordCount} newly imported · ${batch.skippedCount} rejected · ${(batch.rowResults ?? []).filter((row) => row.status === 'exact_duplicate' || row.status === 'possible_overlap').length} overlapping`}
                  </span>
                  {readingNotes(batch.reading).map((note) => <span className="lv-sub" key={note}>{note}</span>)}
                  {batch.mode === 'upload' && !batch.quickbooks && (removing === batch.id ? (
                    <div className="lv-confirm" role="group" aria-label={`Remove ${batch.sourceLabel}`}>
                      <p>Remove “{batch.sourceLabel}” from this audit? Its payments, and findings nobody has decided on, go with it. Payments another file here also lists stay. Decided findings are kept and marked to be checked again. You can upload the file again afterwards.</p>
                      <span className="lv-acts">
                        <Button kind="danger" onClick={() => { setRemoving(null); onRemoveImport(batch.id); }}>Remove this file</Button>
                        <Button kind="ghost" onClick={() => setRemoving(null)}>Keep it</Button>
                      </span>
                    </div>
                  ) : (
                    <button type="button" className="link lv-linkbtn" aria-label={`Remove ${batch.sourceLabel} from this audit`} onClick={() => setRemoving(batch.id)}>Remove this file</button>
                  ))}
                  {batch.rowResults?.some((row) => row.status !== 'newly_imported') && (
                    <details className="lv-details">
                      <summary>Review skipped and uncertain rows</summary>
                      <ul>
                        {batch.rowResults.filter((row) => row.status !== 'newly_imported').map((row, index) => (
                          <li key={`${row.rowNumber}-${index}`}>Row {row.rowNumber}: {row.reason}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                </div>
                <span className="lv-sub">{when(batch.importedAt)}</span>
              </div>
            ))}
            <div className="lv-row"><Button onClick={onAddRecords}>Add records to this audit</Button></div>
          </div>
        </section>
      </div>
    </div>
  );
}
