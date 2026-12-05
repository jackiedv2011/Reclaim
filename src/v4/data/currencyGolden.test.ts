// Currency goldens for the pilot (docs/overnight/HANDOFF.md, "Currency contract"). Each case runs a synthetic file through
// the real pipeline: parseCsv → mergeImport (detection) → buildLive (what V4 shows). Expected values come from the rules,
// not from a run: amounts are integer minor units of their own currency, never added across currencies, and a currency
// nobody wrote down is never USD. Recovery lifecycle goldens (partial return, issued and applied credit, reversal) live in
// src/recovery/{model,ledger,reversals,settlements}.test.ts; FX-mismatched proof in src/recovery/eligibility.test.ts and below.
import { describe, expect, it } from 'vitest';
import { parseCsv, type ParseOptions } from '@/lib/csv';
import { mergeImport } from '@/ledger/store';
import { currencyIssues } from '@/lib/currencyCheck';
import { evaluateEligibility, EVIDENCE_CHECKS, type RecoveryEvidence } from '@/recovery/eligibility';
import { buildLive } from './live';
import { money } from '../format';

const H = 'vendor,invoice_number,invoice_date,payment_date,invoice_amount,amount_paid,currency';
function load(lines: string[], opts?: ParseOptions) {
  const parsed = parseCsv(lines.join('\n'), opts);
  const env = mergeImport(null, { sourceLabel: 'golden.csv', mode: 'upload', parsed });
  const live = buildLive({ env, visible: new Set(env.result.findings.map((f) => f.id)), workspaceName: 'Golden', planLabel: 'Growth', user: null, approver: null, now: new Date(2025, 11, 1) });
  return { parsed, env, live, notes: currencyIssues(parsed.records) };
}
const vendorsOf = (live: ReturnType<typeof buildLive>) => live.vendors.map((v) => [v.name, v.currency, v.paidThisYear]);
const noDollar = (s: string) => expect(s).not.toMatch(/\$/);

describe('one supplier, two currencies', () => {
  it('keeps USD 100 and CAD 100 apart: two rows, never 200, one supplier', () => {
    const { live } = load([H, 'Northwind Supply,NW-1,2025-03-01,2025-03-10,100,100,USD', 'Northwind Supply,NW-2,2025-03-02,2025-03-12,100,100,CAD']);
    expect(vendorsOf(live)).toEqual([['Northwind Supply (USD)', 'USD', 10000], ['Northwind Supply (CAD)', 'CAD', 10000]]);
    expect(live.company.source.vendors).toBe(1);
    expect(live.payments.map((p) => money(p.amount, p.currency)).sort()).toEqual(['$100.00', 'CA$100.00']);
  });
});

describe('decimal conventions', () => {
  const comma = ['vendor;invoice_number;payment_date;amount_paid;currency', 'Euro GmbH;EU-1;2025-03-15;"1.234,56";EUR', 'Euro GmbH;EU-1;2025-03-29;"1.234,56";EUR'];
  it('reads a EUR comma decimal when the file says so, and keeps it out of the USD figures', () => {
    const { live } = load(comma, { amountStyle: 'comma' });
    expect(live.findings.map((f) => [f.amount, f.currency])).toEqual([[123456, 'EUR']]);
    expect(money(123456, 'EUR')).toBe('€1,234.56');
    expect(live.totals.flagged).toBe(0);
    expect(live.totals.others.flagged).toEqual([{ currency: 'EUR', amount: 123456 }]);
  });
  it('never reads "1.234,56" as 1.23456 or 123456 in a point-decimal file: the rows are refused', () => {
    const { parsed } = load(comma);
    expect(parsed.records).toEqual([]);
    expect(parsed.skippedCount).toBe(2);
  });
  it('JPY has no minor unit: ¥12,000 stays 12000, never ¥120 or $12,000', () => {
    const { live } = load([H, 'Kyoto Parts,KP-1,2025-03-05,2025-03-15,12000,12000,JPY', 'Kyoto Parts,KP-1,2025-03-05,2025-03-25,12000,12000,JPY']);
    expect(live.findings.map((f) => [f.amount, f.currency, money(f.amount, f.currency)])).toEqual([[12000, 'JPY', '¥12,000']]);
    expect(live.totals.flagged).toBe(0);
  });
  it('KWD and BHD keep three decimals on every payment', () => {
    const { live, notes } = load([H, 'Gulf Trading,GT-1,2025-03-05,2025-03-15,1.234,1.234,KWD', 'Gulf Trading,GT-2,2025-03-06,2025-03-16,1.235,1.235,KWD', 'Bahrain Co,B-1,2025-03-05,2025-03-15,10.125,10.125,BHD']);
    expect(vendorsOf(live)).toEqual([['Gulf Trading', 'KWD', 2469], ['Bahrain Co', 'BHD', 10125]]);
    expect(money(2469, 'KWD')).toBe('KWD 2.469');
    expect(money(10125, 'BHD')).toBe('BHD 10.125');
    // Detection works in hundredths whatever the currency (lib/detection.ts, protected): the import says so.
    expect(notes.filter((n) => n.kind === 'precision').map((n) => n.code)).toEqual(['BHD', 'KWD']);
  });
  it('documents the hundredths limit on a three-decimal finding instead of hiding it', () => {
    const { live } = load([H, 'Gulf Trading,GT-1,2025-03-05,2025-03-15,1.234,1.234,KWD', 'Gulf Trading,GT-1,2025-03-05,2025-03-25,1.234,1.234,KWD']);
    // Known limit (QA.md Q8): the payments are 1.234 KWD each; the finding is computed as 1.23. Change this only with detection.
    expect(live.findings.map((f) => [f.amount, f.currency])).toEqual([[1230, 'KWD']]);
    expect(live.vendors[0].paidThisYear).toBe(2468);
  });
  it('a four-decimal unit (CLF) is shown exactly on payments and flagged as not cash', () => {
    const { live, notes } = load([H, 'Chile UF,C-1,2025-03-01,2025-03-10,1.2345,1.2345,CLF']);
    expect(vendorsOf(live)).toEqual([['Chile UF', 'CLF', 12345]]);
    expect(notes.map((n) => [n.kind, n.code])).toEqual([['not_cash', 'CLF']]);
  });
  it('flags amounts written with more decimals than the currency has', () => {
    const { notes } = load([H, 'Acme,A-1,2025-03-01,2025-03-10,10.005,10.005,USD', 'Yen Co,Y-1,2025-03-01,2025-03-10,1200.5,1200.5,JPY', 'Fine Co,F-1,2025-03-01,2025-03-10,10.05,10.05,USD']);
    expect(notes.map((n) => [n.kind, n.code, n.rows])).toEqual([['excess_digits', 'JPY', [3]], ['excess_digits', 'USD', [2]]]);
  });
});

describe('codes Reclaim cannot vouch for', () => {
  const file = [H,
    'Bogus,B-1,2025-03-01,2025-03-10,100,100,XYZ', 'Bogus,B-1,2025-03-01,2025-03-20,100,100,XYZ',
    'Old Mark,D-1,2025-03-01,2025-03-10,100,100,DEM', 'Old Mark,D-1,2025-03-01,2025-03-20,100,100,DEM',
    'Gold,G-1,2025-03-01,2025-03-10,5,5,XAU',
    'Blank,K-1,2025-03-01,2025-03-10,100,100,', 'Blank,K-1,2025-03-01,2025-03-20,100,100,'];
  it('keeps invalid, withdrawn, non-cash and blank currencies out of the USD figures', () => {
    const { live } = load(file);
    expect(live.totals.flagged).toBe(0);
    expect(live.totals.atRisk).toBe(0);
    expect(live.findings.map((f) => f.currency).sort()).toEqual(['DEM', 'Unknown', 'XYZ']);
    for (const v of live.vendors) noDollar(money(v.paidThisYear, v.currency));
    for (const f of live.findings) noDollar(money(f.amount, f.currency));
  });
  it('says what it could not vouch for, row by row', () => {
    const { notes } = load(file);
    expect(notes.map((n) => [n.kind, n.code, n.rows])).toEqual([
      ['invalid', 'XYZ', [2, 3]], ['historic', 'DEM', [4, 5]], ['not_cash', 'XAU', [6]], ['blank', 'Unknown', [7, 8]],
    ]);
  });
  it('a blank cell in a currency column is not USD even when no row names a currency', () => {
    const { live, notes } = load([H, 'Blank,K-1,2025-03-01,2025-03-10,100,100,', 'Blank,K-1,2025-03-01,2025-03-20,100,100,']);
    expect(live.findings.map((f) => f.currency)).toEqual(['Unknown']);
    expect(live.totals.flagged).toBe(0);
    expect(notes.map((n) => n.kind)).toEqual(['blank']);
  });
  it('a file with no currency column is read as USD, and the import says so', () => {
    const { live, notes } = load(['vendor,invoice_number,payment_date,amount_paid', 'Acme,A-1,2025-03-01,250', 'Acme,A-1,2025-03-20,250']);
    expect(live.findings.map((f) => [f.amount, f.currency])).toEqual([[25000, 'USD']]);
    expect(live.totals.flagged).toBe(25000);
    expect(notes.map((n) => [n.kind, n.rows])).toEqual([['assumed_usd', [2, 3]]]);
  });
});

describe('a file in one currency that is not USD', () => {
  it('shows CAD findings in CAD, outside the USD headline, and recovery refuses them', () => {
    const { live, env } = load([H, 'Maple Co,M-1,2025-03-01,2025-03-10,100,100,CAD', 'Maple Co,M-1,2025-03-01,2025-03-20,100,100,CAD']);
    expect(live.findings.map((f) => [f.amount, f.currency, f.counts?.flagged])).toEqual([[10000, 'CAD', undefined]]);
    expect(live.totals.flagged).toBe(0);
    expect(live.totals.others.flagged).toEqual([{ currency: 'CAD', amount: 10000 }]);
    const finding = env.result.findings[0];
    const stamp = { reference: 'Bank statement', confirmedBy: 'Reviewer', confirmedAt: 1 };
    const ids = finding.relatedRecords.map((r) => r.id);
    const evidence: RecoveryEvidence = {
      entity: { ...stamp, entityId: 'Golden' }, supplier: { ...stamp, supplierId: 'MAPLE-1' },
      payments: ids.map((recordId, i) => ({ ...stamp, recordId, paymentId: `p${i}`, amountMinor: 10000, currency: 'CAD', settled: true, obligationId: 'M-1' })),
      obligation: { ...stamp, obligationId: 'M-1', amountMinor: 10000, currency: 'CAD' },
      checks: Object.fromEntries(EVIDENCE_CHECKS.map(([k]) => [k, { ...stamp, confirmed: true }])), contradictions: [], notes: '',
    };
    const gate = evaluateEligibility(finding, evidence);
    expect(gate).toMatchObject({ eligible: false, potentialAmountMinor: null, currency: null });
    expect(gate.missingEvidence.join(' ')).toMatch(/USD currency is required/);
    expect(live.recoveries).toEqual([]);
  });
  it('refuses proof whose payment currency differs from the bill (FX-mismatched proof)', () => {
    const { env } = load([H, 'Acme,A-1,2025-03-01,2025-03-10,100,100,USD', 'Acme,A-1,2025-03-01,2025-03-20,100,100,USD']);
    const finding = env.result.findings[0];
    const stamp = { reference: 'Bank statement', confirmedBy: 'Reviewer', confirmedAt: 1 };
    const evidence: RecoveryEvidence = {
      entity: { ...stamp, entityId: 'Golden' }, supplier: { ...stamp, supplierId: 'ACME-1' },
      payments: finding.relatedRecords.map((r, i) => ({ ...stamp, recordId: r.id, paymentId: `p${i}`, amountMinor: 10000, currency: i ? 'CAD' : 'USD', settled: true, obligationId: 'A-1' })),
      obligation: { ...stamp, obligationId: 'A-1', amountMinor: 10000, currency: 'USD' },
      checks: Object.fromEntries(EVIDENCE_CHECKS.map(([k]) => [k, { ...stamp, confirmed: true }])), contradictions: [], notes: '',
    };
    const gate = evaluateEligibility(finding, evidence);
    expect(gate.eligible).toBe(false);
    expect(gate.contradictoryEvidence.join(' ')).toMatch(/currencies must match/);
  });
});

describe('several companies and years', () => {
  it('keeps each currency apart across entities and years, and counts the supplier once', () => {
    const { live } = load(['vendor,invoice_number,payment_date,amount_paid,currency,company',
      'Acme,A-1,2024-11-10,500,USD,East LLC', 'Acme,A-1,2024-11-20,500,USD,East LLC', 'Acme,A-9,2025-02-10,500,USD,West LLC', 'Acme,A-7,2025-02-10,700,EUR,West LLC']);
    expect(vendorsOf(live)).toEqual([['Acme (USD)', 'USD', 50000], ['Acme (EUR)', 'EUR', 70000]]); // paid this year: 2025 only
    expect(live.company.source.vendors).toBe(1);
    expect(live.company.source.covers).toBe('Nov 10, 2024 – Feb 10, 2025');
    expect(live.findings.map((f) => [f.amount, f.currency])).toEqual([[50000, 'USD']]);
    expect(live.totals.flagged).toBe(50000);
    expect(live.totals.others.flagged).toEqual([]);
  });
});
