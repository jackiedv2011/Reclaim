// The adapter agrees with the live selectors: a confirmed finding becomes a V4 recovery only when the live Recoveries
// view lists it, and row amounts follow caseAmount. Also covers the CSV cell guard.
import { expect, it } from 'vitest';
import { mergeImport, setCaseState } from '@/ledger/store';
import { parseCsv } from '@/lib/csv';
import { confirmCase, markRecoveryRequested } from '@/ledger/caseState';
import { ladder, recoveries } from '@/workspace/selectors';
import { buildLive } from './live';
import { csvCell } from '../format';

const csv = 'vendor,invoice_number,payment_date,amount_paid\nAcme,1,2025-01-01,100\nAcme,1,2025-01-02,100\nBeta,9,2025-02-01,50\nBeta,9,2025-02-03,50';
const base = () => mergeImport(null, { mode: 'upload', sourceLabel: 'x.csv', parsed: parseCsv(csv) });
const live = (env: ReturnType<typeof base>, visible?: Set<string>) =>
  buildLive({ env, visible: visible ?? new Set(env.result.findings.map((f) => f.id)), workspaceName: 'w', planLabel: 'p', user: null, approver: null });

it('a confirmed finding whose evidence has not passed stays an internal review, not a recovery', () => {
  const env0 = base();
  const f = env0.result.findings[0]!;
  const env = setCaseState(env0, f.id, confirmCase(null));
  expect(recoveries(env).some((o) => o.finding.id === f.id)).toBe(false);
  const d = live(env);
  expect(d.recoveries.find((r) => r.findingId === f.id)).toBeUndefined();
  expect(d.findings.find((x) => x.id === f.id)?.status).toBe('Investigating');
  expect(d.totals.verified).toBe(Math.round(ladder(env).verified * 100));
});

it('an internal review filed with nothing asked is not shown as with the vendor', () => {
  const env0 = base();
  const f = env0.result.findings[0]!;
  const d = live(setCaseState(env0, f.id, markRecoveryRequested(confirmCase(null), 0)));
  expect(d.findings.find((x) => x.id === f.id)?.status).toBe('Investigating');
  expect(d.recoveries).toHaveLength(0);
});

it('headline totals count locked findings; rows and the locked count describe only what the plan shows', () => {
  const env = base();
  const d = live(env, new Set([env.result.findings[0]!.id]));
  expect(d.company.locked).toBe(env.result.findings.length - 1);
  expect(d.findings).toHaveLength(1);
  expect(d.totals.flagged).toBe(Math.round(ladder(env).flagged * 100));
});

it('csvCell quotes separators and neutralises formulas, keeping negative numbers', () => {
  expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
  expect(csvCell('@cmd')).toBe(`'@cmd`);
  expect(csvCell('-12.50')).toBe('-12.50');
  expect(csvCell('a,b')).toBe('"a,b"');
  expect(csvCell(42)).toBe('42');
});
