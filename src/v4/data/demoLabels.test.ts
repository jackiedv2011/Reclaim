// Display-only names from the demo simplification (2026-12-06): the check groups and the confidence words. Nothing here
// touches a rule, a threshold or a figure; these tests pin the mapping so it can't drift from the configured rules.
import { describe, expect, it } from 'vitest';
import { FINDING_TYPE_ORDER } from '@/lib/labels';
import { CHECK_GROUPS, checkGroupOf, countByCheck } from './checks';
import { confidenceLabel } from './live';

describe('Findings by check', () => {
  it('puts every configured rule in exactly one group', () => {
    const grouped = CHECK_GROUPS.flatMap((g) => g.types);
    expect([...grouped].sort()).toEqual([...FINDING_TYPE_ORDER].sort());
    expect(new Set(grouped).size).toBe(grouped.length);
  });

  it('groups both duplicate rules together', () => {
    expect(checkGroupOf({ check: 'exact_duplicate' })?.label).toBe('Duplicate payments');
    expect(checkGroupOf({ check: 'near_duplicate' })?.label).toBe('Duplicate payments');
    expect(checkGroupOf({ check: undefined })).toBeUndefined();
  });

  it('always lists the same seven groups, empty ones included', () => {
    const counts = countByCheck([{ check: 'exact_duplicate' }, { check: 'near_duplicate' }, { check: 'overpayment' }]);
    expect(counts).toHaveLength(7);
    expect(counts.map((c) => c.count)).toEqual([2, 1, 0, 0, 0, 0, 0]);
  });
});

describe('confidence words', () => {
  it('maps evidence strength to the three plain words', () => {
    expect(confidenceLabel('Strong')).toBe('Stronger signal');
    expect(confidenceLabel('Moderate')).toBe('Needs more evidence');
    expect(confidenceLabel('Limited')).toBe('Weak signal');
  });
});
