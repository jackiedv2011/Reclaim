// Ask Reclaim and Insights over a ledger paid in several currencies: no answer adds, ranks or takes a share across
// currencies, and a supplier paid in two currencies reads one figure per currency. Synthetic fixture only.
import { beforeAll, describe, expect, it } from 'vitest';
import { parseCsv } from '@/lib/csv';
import { mergeImport } from '@/ledger/store';
import { applyLive } from './live';
import { answer } from './askEngine';
import { leakInsights, otherCurrencyVendors, paidCurrency, paidToVendors, topVendors } from './insights-extra';
import { vendors } from './sample';

const CSV = [
  'vendor,invoice_number,invoice_date,payment_date,invoice_amount,amount_paid,currency',
  'Northwind Supply,NW-1,2025-03-01,2025-03-10,100,100,USD',
  'Northwind Supply,NW-C1,2025-03-01,2025-03-12,100,100,CAD',
  'Northwind Supply,NW-2,2025-04-01,2025-04-10,250,250,USD',
  'Northwind Supply,NW-2,2025-04-01,2025-04-24,250,250,USD',
  'Kyoto Parts,KY-1,2025-04-01,2025-04-10,12000,12000,JPY',
  'Kyoto Parts,KY-1,2025-04-01,2025-04-24,12000,12000,JPY',
  'Gulf Trading,GT-1,2025-05-01,2025-05-10,1.234,1.234,KWD',
  'Gulf Trading,GT-2,2025-05-15,2025-05-20,1.235,1.235,KWD',
  'Euro GmbH,EU-1,2025-05-01,2025-05-10,100,100,EUR',
  'Euro GmbH,EU-1,2025-05-01,2025-05-24,100,100,EUR',
].join('\n');

const text = (q: string) => {
  const a = answer(q);
  if (!a) return '';
  return [a.lead, ...a.paragraphs.map((p) => p.text), ...(a.table?.rows.map((r) => r.join(' | ')) ?? [])].join('\n');
};

beforeAll(() => {
  const parsed = parseCsv(CSV);
  const env = mergeImport(null, { sourceLabel: 'mixed.csv', mode: 'upload', parsed });
  applyLive({ env, visible: new Set(env.result.findings.map((f) => f.id)), workspaceName: 'Mixed', planLabel: 'Growth', user: null, approver: null, now: new Date(2025, 5, 1) });
});

describe('Ask Reclaim over several currencies', () => {
  it('ranks vendors within one currency and states the others separately', () => {
    const a = answer('Which vendors did we pay the most this year?')!;
    expect(a).not.toBeNull();
    // Kyoto's ¥24,000 is not "the most" against dollars.
    expect(a.lead).not.toMatch(/Kyoto/);
    expect(a.lead).toMatch(/^Northwind Supply \(USD\) was paid the most in 2025: \$600\.00, 100% of the \$600\.00 paid to 1 vendor in USD\.$/);
    // Each figure stays in its own currency; nothing is summed across them.
    for (const row of a.table!.rows) expect(row[1]).toMatch(/^\$/);
    const others = a.paragraphs.map((p) => p.text).find((t) => t.startsWith('Also paid in other currencies'))!;
    expect(others).toContain('¥24,000 to Kyoto Parts (JPY)');
    expect(others).toContain('CA$100.00 to Northwind Supply (CAD)');
    expect(others).toContain('€200.00 to Euro GmbH (EUR)');
    expect(others).toContain('These are not ranked against dollars');
  });

  it('gives paid-twice money per currency, never one mixed total', () => {
    const t = text('Have we paid anything twice?');
    expect(t).toContain('¥12,000');
    expect(t).toContain('$250.00');
    expect(t).toContain('€100.00');
    expect(t).toContain('separate currencies, not added together');
    expect(t).not.toContain('$12,350');
    expect(t).not.toContain('$12,000');
  });

  it("states a supplier's total per currency", () => {
    const a = answer('How much did we pay Northwind Supply this year?')!;
    expect(a).not.toBeNull();
    expect(a.lead).toContain('$600.00');
    expect(a.lead).toContain('CA$100.00');
    expect(a.lead).toContain('separate currencies, not added together');
    expect(a.lead).not.toContain('$700.00');
    expect(a.table!.heads).toEqual(['Month', 'Currency', 'Paid']);
  });

  it('keeps open findings per currency', () => {
    const t = text('What findings are open, by type?');
    expect(t).not.toContain('$12,350');
    expect(t).toContain('¥12,000');
  });
});

describe('Insights over several currencies', () => {
  it('measures concentration within USD and names the vendors left out', () => {
    expect(paidCurrency).toBe('USD');
    expect(topVendors.every((v) => v.currency === 'USD')).toBe(true);
    expect(paidToVendors).toBe(60000);
    expect(otherCurrencyVendors.map((v) => v.currency).sort()).toEqual(['CAD', 'EUR', 'JPY', 'KWD']);
    for (const i of leakInsights) expect(i.sentence).not.toContain('$12,350');
    const dups = leakInsights.find((i) => i.id === 'duplicates');
    if (dups) expect(dups.sentence).toContain('separate currencies, not added together');
    expect(vendors.some((v) => v.currency === 'JPY')).toBe(true);
  });
});
