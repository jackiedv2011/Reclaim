import { describe, expect, it } from 'vitest';
import { paletteResults } from './CommandPalette';
import { setLive, type LiveData, type Recovery } from '../data/sample';

const EMPTY = { today: '2026-12-01', company: { name: '', todayLabel: '', source: { name: '', short: '', synced: '', covers: '', payments: 0, vendors: 0 }, account: '', businessHours: '', plan: '' },
  me: { id: 'me', name: '', full: '', initials: '', email: '', role: '' }, people: {}, vendors: [], payments: [], findings: [], drafts: [], recoveries: [],
  approvals: [], insights: [], answers: [], readings: {} };

setLive({
  ...EMPTY,
  vendors: [{ id: 'acme', name: 'Acme Supply', payments: 2, monthly: [], currency: 'USD' }, { id: 'zed', name: 'Zed Freight', payments: 1, monthly: [], currency: 'USD' }],
  payments: [
    { id: 'TX-1', date: '2026-10-02', vendorId: 'acme', method: 'ACH', bill: 'INV-100', amount: 12000, account: '', currency: 'USD' },
    { id: 'TX-2', date: '2026-10-09', vendorId: 'zed', method: 'Check', bill: 'Z-7', amount: 5000, account: '', currency: 'USD' },
  ],
  findings: [
    { id: 'f1', vendorId: 'acme', type: 'Duplicate payment', amount: 12000, currency: 'USD' },
    { id: 'f2', vendorId: 'zed', type: 'Overpayment', amount: 900, currency: 'USD' },
  ],
} as unknown as LiveData);

const recs = [{ id: 'r-f1', findingId: 'f1', vendorId: 'acme', title: 'Paid twice', requested: 12000, currency: 'USD' }] as Recovery[];

describe('paletteResults', () => {
  it('with no query lists open findings and every page, not recoveries or payments', () => {
    const r = paletteResults('', recs);
    expect(r.filter((x) => x.group === 'Findings').map((x) => x.href)).toEqual(['#/findings?open=f2']);
    const pages = r.filter((x) => x.group === 'Pages').map((x) => x.label);
    expect(pages).toEqual(expect.arrayContaining(['Home', 'Findings', 'Audits', 'Reports', 'Plans', 'Settings']));
    expect(r.some((x) => x.group === 'Payments' || x.group === 'Ask')).toBe(false);
  });

  it('searches live vendors, payments, recoveries and pages, and ends with Ask', () => {
    const r = paletteResults('acme', recs);
    expect(r.map((x) => [x.group, x.href])).toEqual([
      ['Recoveries', '#/recoveries/r-f1'],
      ['Vendors', '#/vendors/acme'],
      ['Payments', '#/payments?open=TX-1'],
      ['Ask', undefined],
    ]);
    expect(paletteResults('z-7', recs).find((x) => x.group === 'Payments')).toMatchObject({ label: 'Zed Freight · Z-7', cents: 5000, date: '2026-10-09' });
    expect(paletteResults('report', recs).find((x) => x.group === 'Pages')).toMatchObject({ href: '#/reports' });
  });
});
