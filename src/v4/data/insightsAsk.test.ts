import { describe, expect, it } from 'vitest';
import { setLive, type Finding, type LiveData, type Payment, type Recovery, type Vendor } from './sample';
import { creep, discountCapture, leakInsights, priceTrend, vendorReadings } from './insights-extra';
import { answer, starters, titleOf } from './askEngine';
import { addAsked, askedById, resetAsked } from './askHistory';

const vendor = (id: string, name: string, monthly: number[], extra: Partial<Vendor> = {}): Vendor => ({
  id, currency: 'USD', name, short: name.split(' ')[0], initials: 'X', category: 'Supplies', since: 2025,
  paidThisYear: monthly.reduce((a, b) => a + b, 0), bills: monthly.filter((m) => m > 0).length, payments: monthly.filter((m) => m > 0).length,
  averageBill: 0, lastPaid: '2025-06-10', terms: 'Net 30', contact: { name: '', role: '', email: '' }, monthly, ...extra,
});
const pay = (id: string, vendorId: string, date: string, amount: number, bill: string, findingIds?: string[]): Payment =>
  ({ id, date, vendorId, method: 'Check', bill, amount, currency: 'USD', account: '', findingId: findingIds?.[0], findingIds });
const finding = (id: string, vendorId: string, type: string, amount: number, date: string, status: Finding['status'] = 'Needs review'): Finding => ({
  id, vendorId, type, track: 'Recoverable', amount, currency: 'USD', date, status, importName: 'import',
  verdict: { word: 'Stronger signal', sentence: '', reasons: [], checksPassed: 0, checks: [] },
  proof: { kind: 'facts', rows: [], sentence: '' }, quickCheck: { tier: 'Quick check', items: [] }, activity: [],
});

// Acme: one bill a month Jan–Jun 2025, $1,000 for three months then $1,300 (30% up); its June bill paid twice.
const acmeMonths = [100000, 100000, 100000, 130000, 130000, 260000];
const payments: Payment[] = [
  pay('p7', 'acme', '2025-06-20', 130000, 'INV-6', ['f-dup']),
  pay('p6', 'acme', '2025-06-10', 130000, 'INV-6', ['f-dup']),
  pay('p5', 'acme', '2025-05-10', 130000, 'INV-5'),
  pay('p4', 'acme', '2025-04-10', 130000, 'INV-4'),
  pay('p3', 'acme', '2025-03-10', 100000, 'INV-3'),
  pay('p2', 'acme', '2025-02-10', 100000, 'INV-2'),
  pay('p1', 'acme', '2025-01-10', 100000, 'INV-1'),
  pay('b2', 'beta', '2025-05-02', 50000, 'B-2', ['f-bank']),
  pay('b1', 'beta', '2025-03-02', 40000, 'B-1', ['f-disc']),
  pay('c1', 'gamma', '2025-02-02', 20000, 'C-1'),
].sort((a, b) => b.date.localeCompare(a.date));
const vendors = [
  vendor('acme', 'Acme Paper', acmeMonths, { bills: 6, payments: 7, paidExtra: 130000, lastPaid: '2025-06-20' }),
  vendor('beta', 'Beta Freight', [0, 0, 40000, 0, 50000, 0], { terms: '2/10 Net 30', bills: 2, payments: 2 }),
  vendor('gamma', 'Gamma Foods', [0, 20000, 0, 0, 0, 0]),
];
const findings = [
  finding('f-dup', 'acme', 'Duplicate payment', 130000, '2025-06-20'),
  finding('f-bank', 'beta', 'Bank details changed', 50000, '2025-05-02', 'Investigating'),
  finding('f-disc', 'beta', 'Discount not taken', 800, '2025-03-02'),
  finding('f-gone', 'gamma', 'Possible duplicate', 20000, '2025-02-02', 'Dismissed'),
];
const recovery: Recovery = {
  id: 'r-1', vendorId: 'acme', findingId: 'f-dup', status: 'With vendor', title: 'Second payment of INV-6', sub: '',
  requested: 130000, returned: 30000, outstanding: 100000, currency: 'USD', steps: [], activity: [], nextStep: '',
};
const person = { id: 'approver', name: 'Pat', full: 'Pat Lee', initials: 'PL', email: '', role: 'Approver' };
const data: LiveData = {
  totals: { flagged: 0, atRisk: 0, verified: 0, inRecovery: 100000, returned: 30000, others: { flagged: [], atRisk: [], returned: [] } },
  today: '2025-06-30',
  company: { name: 'Test Co', todayLabel: '', locked: 0, source: { name: 'QuickBooks Online', short: 'QuickBooks', synced: '', covers: 'Jan 10, 2025 – Jun 20, 2025', payments: payments.length, vendors: 3 }, account: '', businessHours: '', plan: '' },
  me: { ...person, id: 'me', name: 'Sam' }, people: { approver: person }, vendors, payments, findings, drafts: [], recoveries: [recovery],
  approvals: [], insights: [], answers: [], readings: {},
};
setLive(data);

describe('insights lenses', () => {
  it('reads price creep from each bill once, in the month it was first paid', () => {
    const t = priceTrend(vendors[0], '2025')!;
    expect(t.earlierAvg).toBe(100000);
    expect(t.recentAvg).toBe(130000);
    expect(Math.round(t.pct * 100)).toBe(30);
    expect(creep.vendor?.id).toBe('acme');
    expect(creep.flagMonth).toBe(5);
    expect(creep.flags.map((f) => f.amount)).toEqual([130000]); // the second June payment
  });

  it('builds the lenses from findings, skipping dismissed ones, each with a real link', () => {
    const kinds = leakInsights.map((i) => i.kind);
    expect(kinds).toEqual(['Bank details changed', 'Duplicate risk', 'Missed discounts', 'Price creep', 'Concentration']);
    const dup = leakInsights.find((i) => i.kind === 'Duplicate risk')!;
    expect(dup.sentence).toContain('1 duplicate payment');
    expect(dup.sentence).toContain('$1,300.00');
    expect(dup.action.href).toBe('#/findings?tab=all&open=f-dup');
    expect(leakInsights.find((i) => i.kind === 'Bank details changed')!.evidence).toEqual({ chip: 'B-2' });
    expect(leakInsights.find((i) => i.kind === 'Concentration')!.sentence).toMatch(/^Acme Paper took 88% of the \$9,300\.00 paid in 2025/);
  });

  it('counts discount capture per vendor on discount terms', () => {
    expect(discountCapture).toEqual([{ vendorId: 'beta', terms: '2/10 Net 30', taken: 1, of: 2 }]);
  });

  it('writes a vendor reading only where there is something to read', () => {
    expect(vendorReadings.acme.map((s) => s.text)[0]).toMatch(/average bill rose 30% to \$1,300\.00 since Apr/);
    expect(vendorReadings.gamma).toBeUndefined();
  });

  it('drops lenses the data cannot support', () => {
    expect(priceTrend(vendors[1], '2025')).toBeUndefined(); // two bills is not a trend
  });
});

describe('ask engine', () => {
  it('answers every starter', () => {
    for (const q of starters()) expect(answer(q), q).not.toBeNull();
  });

  it('ranks vendors by what was paid this year', () => {
    const t = answer('Which vendors did we pay the most this year?')!;
    expect(t.lead).toBe('Acme Paper was paid the most in 2025: $8,200.00, 88% of the $9,300.00 paid to 3 vendors.');
    expect(t.table!.rows[0]).toEqual(['Acme Paper', '$8,200.00', '88%', '6']);
  });

  it('finds what was paid twice, leaving out dismissed findings', () => {
    const t = answer('Have we paid anything twice?')!;
    expect(t.lead).toBe('1 duplicate payment, $1,300.00 flagged.');
    expect(t.paragraphs[0].chips).toEqual(['INV-6']);
    expect(t.paragraphs[0].action?.href).toBe('#/findings?tab=all&open=f-dup');
  });

  it('says what came back and what is waiting', () => {
    expect(answer('What did we get back so far?')!.returned).toBe('$300.00');
    expect(answer('What is waiting on someone else?')!.lead).toBe('1 item is waiting: 1 on vendors.');
  });

  it('totals a named vendor, and a scoped vendor', () => {
    expect(answer('How much did we pay Acme Paper this year?')!.lead).toBe('Acme Paper was paid $8,200.00 in 2025, in 7 payments for 6 bills.');
    expect(answer('how much have we paid them?', 'beta')!.lead).toContain('Beta Freight was paid $900.00');
  });

  it('returns null for what it cannot answer', () => {
    expect(answer('What is the weather tomorrow?')).toBeNull();
  });

  // The demo's three questions (demo simplification, 2026-12-06): first among the starters, each answered from the
  // current audit with the records behind it.
  it('offers the demo questions first', () => {
    expect(starters().slice(0, 3)).toEqual(['Why was this payment flagged?', 'Which invoices look like duplicates?', 'How much is still outstanding?']);
  });

  it('says why payments were flagged, in each finding’s own words, with its record', () => {
    findings[0].verdict.sentence = 'INV-6 was paid twice, on Jun 10 and Jun 20, for $1,300.00 each.';
    const t = answer('Why was this payment flagged?')!;
    expect(t.lead).toBe('3 payments are flagged. The reason for each, largest first:');
    expect(t.paragraphs[0].text).toBe('Acme Paper, $1,300.00: INV-6 was paid twice, on Jun 10 and Jun 20, for $1,300.00 each');
    expect(t.paragraphs[0].action?.href).toBe('#/findings?tab=all&open=f-dup');
    expect(t.sources.map((s) => s.label)).toContain('Duplicate payment · Acme Paper');
    expect(t.worked).toMatch(/^From the current audit · /);
  });

  it('lists the invoices that look like duplicates', () => {
    expect(answer('Which invoices look like duplicates?')!.lead).toBe('1 duplicate payment, $1,300.00 flagged.');
  });

  it('reads what is still outstanding from the recoveries as they stand', () => {
    const t = answer('How much is still outstanding?')!;
    expect(t.lead).toBe('$1,000.00 is still outstanding, on 1 request.');
    expect(t.paragraphs[0].text).toBe('Acme Paper: $1,300.00 requested, $300.00 returned, $1,000.00 still outstanding');
    expect(t.sources[0].href).toBe('#/recoveries/r-1');
  });

  it('titles a conversation locally, and "New chat" when there is no answer', () => {
    expect(titleOf('Which invoices look like duplicates?')).toBe('Possible duplicate payments');
    expect(titleOf('How much is still outstanding?')).toBe('Still outstanding');
    expect(titleOf('How much did we pay Acme Paper?')).toBe('Payments to Acme Paper');
    expect(titleOf('What is the weather tomorrow?')).toBe('New chat');
  });

  it('keeps one entry per conversation: asking again reopens it', () => {
    resetAsked();
    const q = 'Which invoices look like duplicates?';
    const a = addAsked(q, answer(q));
    const b = addAsked(' which invoices look like duplicates? ', answer(q));
    expect(b).toBe(a);
    expect(askedById(a)?.title).toBe('Possible duplicate payments');
    expect(addAsked('What is the weather?', null)).not.toBe(a);
  });
});
