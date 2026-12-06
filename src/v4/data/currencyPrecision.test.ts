// QA Q8: findings in currencies with three or four decimals (KWD, BHD, OMR, JOD, TND, LYD, IQD; CLF, UYW). Each case
// runs a synthetic file through every step a value passes: parseCsv (import) → mergeImport (detection) → buildLive
// (finding display and totals) → findingsExportRows (CSV export). Before the fix, detection turned every amount into
// hundredths (lib/detection.ts toCents), so two KWD 1.234 payments made a 1.230 finding and KWD 1.234 and 1.235 counted
// as the same price. The controls pin what must not move: USD and zero-decimal amounts, currencies kept apart, blank
// currencies kept out of USD, decided findings kept as decided, and recovery still USD-only.
import { describe, expect, it } from 'vitest';
import { parseCsv } from '@/lib/csv';
import { toCents } from '@/lib/format';
import { canRecoverIn } from '@/lib/currency';
import { mergeImport, setCaseState, type LedgerEnvironment } from '@/ledger/store';
import { confirmCase } from '@/ledger/caseState';
import { findingsExportRows } from '@/workspace/findingsExport';
import { opportunities } from '@/workspace/selectors';
import { buildLive } from './live';
import { money } from '../format';

const H = 'vendor,invoice_number,invoice_date,payment_date,invoice_amount,amount_paid,currency';
const parse = (lines: string[]) => {
  const parsed = parseCsv(lines.join('\n'));
  expect(parsed.skippedCount).toBe(0);
  return parsed;
};
const liveOf = (env: LedgerEnvironment) => buildLive({ env, visible: new Set(env.result.findings.map((f) => f.id)), workspaceName: 'Precision', planLabel: 'Growth', user: null, approver: null, now: new Date(2025, 11, 1) });
function load(lines: string[], prior: LedgerEnvironment | null = null) {
  const env = mergeImport(prior, { sourceLabel: 'precision.csv', mode: 'upload', parsed: parse(lines) });
  return { env, live: liveOf(env) };
}
const exportOf = (env: LedgerEnvironment) => {
  const [header, ...rows] = findingsExportRows(opportunities(env), env.result.findings);
  const at = (name: string) => header.indexOf(name);
  return rows.map((r) => [r[0], r[at('Currency')], r[at('Flagged amount')], r[at('Flagged for review')]]);
};
/** Intl separates code and amount with a no-break space. */
const show = (s: string) => s.replace(/ /g, ' ');
/** A later, unrelated file: importing it reruns detection over the whole ledger (an identical file is ignored). */
const NEXT = [H, 'Unrelated Co,U-1,2025-04-01,2025-04-10,75.00,75.00,USD'];
/** A duplicate: one invoice paid twice, ten days apart. */
const dup = (vendor: string, ref: string, amount: string, currency: string) => [
  `${vendor},${ref},2025-03-05,2025-03-15,${amount},${amount},${currency}`,
  `${vendor},${ref},2025-03-05,2025-03-25,${amount},${amount},${currency}`,
];

describe('Q8: a three-decimal finding keeps every decimal from import to export', () => {
  const { env, live } = load([H, ...dup('Gulf Trading', 'GT-1', '1.234', 'KWD')]);

  it('detection: the finding is 1.234 KWD, not 1.23', () => {
    expect(env.result.findings.map((f) => [f.type, f.dollarImpact])).toEqual([['exact_duplicate', 1.234]]);
  });
  it('display: the finding shows KWD 1.234 in fils', () => {
    expect(live.findings.map((f) => [f.amount, f.currency, show(money(f.amount, f.currency))])).toEqual([[1234, 'KWD', 'KWD 1.234']]);
  });
  it('totals: KWD is listed on its own and never enters the USD headline', () => {
    expect(live.totals.flagged).toBe(0);
    expect(live.totals.others.flagged).toEqual([{ currency: 'KWD', amount: 1234 }]);
  });
  it('export: the CSV carries 1.234, not 1.23', () => {
    expect(exportOf(env)).toEqual([['Gulf Trading', 'KWD', '1.234', '1.234']]);
  });
  it('recovery stays USD-only: a KWD finding is shown but cannot be requested', () => {
    expect(canRecoverIn('KWD')).toBe(false);
    expect(live.findings[0].counts?.flagged).toBeUndefined();
  });
});

describe('Q8: a supported four-decimal unit (CLF)', () => {
  it('keeps 1.2345 through detection, display and export', () => {
    const { env, live } = load([H, ...dup('Chile UF', 'C-1', '1.2345', 'CLF')]);
    expect(env.result.findings.map((f) => f.dollarImpact)).toEqual([1.2345]);
    expect(live.findings.map((f) => [f.amount, f.currency])).toEqual([[12345, 'CLF']]);
    expect(live.totals.flagged).toBe(0);
    expect(exportOf(env)).toEqual([['Chile UF', 'CLF', '1.2345', '1.2345']]);
  });
});

describe('Q8: amounts that differ only in the third decimal are different amounts', () => {
  it('KWD 1.234 and 1.235 on separate invoices are not the same price', () => {
    const { env } = load([H, 'Gulf Trading,GT-1,2025-03-05,2025-03-15,1.234,1.234,KWD', 'Gulf Trading,GT-2,2025-03-06,2025-03-16,1.235,1.235,KWD']);
    expect(env.result.findings).toEqual([]);
  });
  it('an overpayment of one fils is rounding; two fils is an overpayment, as one and two cents are in USD', () => {
    const over = (paid: string, currency: string) => load([H, `Gulf Trading,GT-9,2025-03-05,2025-03-15,10.000,${paid},${currency}`]).env.result.findings.map((f) => [f.type, f.dollarImpact]);
    expect(over('10.001', 'KWD')).toEqual([]);
    expect(over('10.002', 'KWD')).toEqual([['overpayment', 0.002]]);
    expect(over('10.01', 'USD')).toEqual([]);
    expect(over('10.02', 'USD')).toEqual([['overpayment', 0.02]]);
  });
  it('a 2% early-payment discount on KWD 10.125 is 0.203 (0.2025 to the fils), not 0.20', () => {
    const { env } = load(['vendor,invoice_number,invoice_date,payment_date,invoice_amount,amount_paid,currency,terms', 'Gulf Trading,GT-5,2025-01-01,2025-01-08,10.125,10.125,KWD,2/10 net 30']);
    expect(env.result.findings.map((f) => [f.type, f.dollarImpact])).toEqual([['unclaimed_discount', 0.203]]);
  });
});

describe('Q8 controls: two-decimal and zero-decimal currencies are unchanged', () => {
  it('USD 100.25 is 10025 cents everywhere', () => {
    const { env, live } = load([H, ...dup('Acme', 'A-1', '100.25', 'USD')]);
    expect(env.result.findings.map((f) => f.dollarImpact)).toEqual([100.25]);
    expect(live.findings.map((f) => [f.amount, money(f.amount, f.currency)])).toEqual([[10025, '$100.25']]);
    expect(exportOf(env)).toEqual([['Acme', 'USD', '100.25', '100.25']]);
  });
  it('a USD amount written with three decimals is rounded to the cent exactly as before', () => {
    const { env } = load([H, ...dup('Acme', 'A-2', '10.005', 'USD')]);
    expect(env.result.findings.map((f) => f.dollarImpact)).toEqual([toCents(10.005) / 100]);
  });
  it('JPY 12,000 stays 12000 (no minor unit), exported with the usual two places', () => {
    const { env, live } = load([H, ...dup('Kyoto Parts', 'KP-1', '12000', 'JPY')]);
    expect(live.findings.map((f) => [f.amount, money(f.amount, f.currency)])).toEqual([[12000, '¥12,000']]);
    expect(exportOf(env)).toEqual([['Kyoto Parts', 'JPY', '12000.00', '12000.00']]);
  });
  it('mixed currencies: the USD headline holds only USD; KWD and JPY are listed separately', () => {
    const { live } = load([H, ...dup('Acme', 'A-1', '100.25', 'USD'), ...dup('Gulf Trading', 'GT-1', '1.234', 'KWD'), ...dup('Kyoto Parts', 'KP-1', '12000', 'JPY')]);
    expect(live.findings.map((f) => [f.currency, f.amount]).sort()).toEqual([['JPY', 12000], ['KWD', 1234], ['USD', 10025]]);
    expect(live.totals.others.flagged).toEqual([{ currency: 'JPY', amount: 12000 }, { currency: 'KWD', amount: 1234 }]);
    expect(live.totals.flagged).not.toBe(10025 + 1234 + 12000);
  });
});

describe('Q6: a blank currency cell in a file with a currency column', () => {
  it('stays Unknown and never enters the USD totals', () => {
    const { env, live } = load([H, ...dup('Acme', 'A-1', '100.25', 'USD'), ...dup('Mystery Co', 'M-1', '50.00', '')]);
    expect(live.findings.map((f) => [f.currency, f.amount]).sort()).toEqual([['USD', 10025], ['Unknown', 5000]]);
    const usdOnly = load([H, ...dup('Acme', 'A-1', '100.25', 'USD')]).live;
    expect(live.totals.flagged).toBe(usdOnly.totals.flagged);
    expect(live.totals.others.flagged).not.toContainEqual(expect.objectContaining({ currency: 'USD' }));
    expect(exportOf(env).map((r) => [r[0], r[1]])).toEqual(expect.arrayContaining([['Mystery Co', 'Mixed']]));
  });
  it('a blank row beside a KWD supplier is compared in fils, not hundredths', () => {
    const { env } = load([H, 'Gulf Trading,GT-1,2025-03-05,2025-03-15,1.234,1.234,KWD', 'Gulf Trading,GT-2,2025-03-06,2025-03-16,1.235,1.235,']);
    expect(env.result.findings.filter((f) => f.type !== 'exact_duplicate').map((f) => [f.type, f.dollarImpact])).toEqual([]);
  });
});

describe('Q8: saved decisions keep the amount that was decided', () => {
  it('a finding decided before the fix keeps 1.23 when the next file reruns detection', () => {
    const lines = [H, ...dup('Gulf Trading', 'GT-1', '1.234', 'KWD')];
    const first = load(lines).env;
    // What a ledger saved before the fix holds: the finding computed in hundredths, then confirmed by a person.
    const [f] = first.result.findings;
    let saved: LedgerEnvironment = { ...first, result: { ...first.result, findings: [{ ...f, dollarImpact: 1.23 }] } };
    saved = setCaseState(saved, f.id, confirmCase('Paid twice'));
    const again = load(NEXT, saved).env;
    expect(again.imports).toHaveLength(2);
    expect(again.result.findings.map((x) => [x.id, x.dollarImpact])).toEqual([[f.id, 1.23]]);
    expect(again.caseStates[f.id].decision).toBe(saved.caseStates[f.id].decision);
  });
  it('an undecided finding from before the fix is recomputed at 1.234 when the next file reruns detection', () => {
    const lines = [H, ...dup('Gulf Trading', 'GT-1', '1.234', 'KWD')];
    const first = load(lines).env;
    const [f] = first.result.findings;
    const saved: LedgerEnvironment = { ...first, result: { ...first.result, findings: [{ ...f, dollarImpact: 1.23 }] } };
    expect(load(lines, saved).env).toBe(saved); // the same file again changes nothing
    expect(load(NEXT, saved).env.result.findings.map((x) => x.dollarImpact)).toEqual([1.234]);
  });
});
