import { describe, expect, it } from 'vitest';
import { buildNotes, notes } from './notifications';
import { setLive, type Finding, type LiveData } from './sample';

const EMPTY = { today: '2026-12-01', company: { name: '', todayLabel: '', source: { name: '', short: '', synced: '', covers: '', payments: 0, vendors: 0 }, account: '', businessHours: '', plan: '' },
  me: { id: 'me', name: '', full: '', initials: '', email: '', role: '' }, people: {}, vendors: [], payments: [], findings: [], drafts: [], recoveries: [],
  approvals: [], insights: [], answers: [], readings: {} };

const f = (id: string, activity: Finding['activity'], recoveryId?: string) => ({ id, recoveryId, activity });

describe('buildNotes', () => {
  it('lists case activity newest first, each linking to its record, and folds Reclaim flags per import', () => {
    const list = buildNotes([
      f('a', [
        { date: '2026-11-20', who: 'Pat Lee', verb: 'confirmed it' },
        { date: '2026-11-01', who: 'Reclaim', verb: 'flagged it in the May export' },
      ], 'r-a'),
      f('b', [
        { date: '2026-11-25', who: 'pat@acme.com', verb: 'asked for more information', quote: 'Which invoice?' },
        { date: '2026-11-01', who: 'Reclaim', verb: 'flagged it in the May export' },
      ]),
    ]);
    expect(list.map((n) => [n.who, n.text, n.href])).toEqual([
      ['pat@acme.com', 'asked for more information', '#/findings/b'],
      ['Pat Lee', 'confirmed it', '#/recoveries/r-a'],
      ['Reclaim', 'flagged 2 findings in the May export', '#/findings'],
    ]);
    expect(list[0]).toMatchObject({ quote: 'Which invoice?', when: 'Nov 25', initials: 'PA' });
    expect(list[1].initials).toBe('PL');
    expect(list[2].initials).toBeUndefined();
    expect(new Set(list.map((n) => n.id)).size).toBe(list.length);
  });

  it('keeps ids stable and unique when the same thing happens twice in a day', () => {
    const one = f('a', [{ date: '2026-11-20', who: 'You', verb: 'reopened it' }, { date: '2026-11-20', who: 'You', verb: 'reopened it' }]);
    const ids = buildNotes([one]).map((n) => n.id);
    expect(new Set(ids).size).toBe(2);
    expect(buildNotes([one]).map((n) => n.id)).toEqual(ids);
  });

  it('is empty with no findings, and refreshes from live data', () => {
    expect(buildNotes([])).toEqual([]);
    setLive({ ...EMPTY, findings: [f('x', [{ date: '2026-12-01', who: 'You', verb: 'dismissed it' }])] } as unknown as LiveData);
    expect(notes.map((n) => n.text)).toEqual(['dismissed it']);
  });
});
