import { describe, expect, it } from 'vitest'
import { DAY_MS, suggestFollowUp, suggestFollowUps, type FollowUpCase } from './followups'

const T0 = Date.parse('2026-12-01T10:00:00Z')
const at = (days: number) => T0 + days * DAY_MS
const strong: FollowUpCase = { recoveryId: 'r1', vendor: 'Example Supply Co.', strength: 'Stronger signal', status: 'With vendor', sentAt: T0, followUpsAt: [], repliesAt: [] }

describe('suggested follow-ups', () => {
  it('suggests one follow-up 7 days after an approved send for a stronger signal', () => {
    expect(suggestFollowUp(strong, at(3))).toMatchObject({ kind: 'follow-up', state: 'upcoming', at: at(7) })
    expect(suggestFollowUp(strong, at(7))).toMatchObject({ state: 'due', at: at(7) })
    // Still one reminder, on the same day, however long nobody acts: no stacking per day or per check.
    expect(suggestFollowUps([strong], at(30))).toHaveLength(1)
    expect(suggestFollowUp(strong, at(30))!.at).toBe(at(7))
  })

  it('waits 14 days for other eligible cases', () => {
    expect(suggestFollowUp({ ...strong, strength: 'Needs more evidence' }, at(10))).toMatchObject({ state: 'upcoming', at: at(14) })
  })

  it('gives a weak signal a Check evidence task, never a follow-up', () => {
    const weak = suggestFollowUp({ ...strong, strength: 'Weak signal' }, at(20))!
    expect(weak.kind).toBe('check-evidence')
    expect(weak.line).toMatch(/check the evidence/i)
    expect(suggestFollowUp({ ...strong, strength: 'Weak signal', sentAt: null }, at(1))!.kind).toBe('check-evidence')
  })

  it('suggests nothing before an approved send', () => {
    expect(suggestFollowUp({ ...strong, sentAt: null, status: 'Approved' }, at(30))).toBeNull()
  })

  it('starts the next cycle only from a follow-up that went out', () => {
    expect(suggestFollowUp({ ...strong, followUpsAt: [at(8)] }, at(10))).toMatchObject({ state: 'upcoming', at: at(15) })
  })

  it('pauses on a vendor reply and resumes after the next message out', () => {
    expect(suggestFollowUp({ ...strong, repliesAt: [at(2)] }, at(10))).toMatchObject({ state: 'paused', at: at(2) })
    expect(suggestFollowUp({ ...strong, repliesAt: [at(2)], followUpsAt: [at(4)] }, at(10))).toMatchObject({ state: 'upcoming', at: at(11) })
  })

  it('cancels on close', () => {
    for (const status of ['Returned', 'Closed (nothing returned)', 'Dismissed'] as const) {
      expect(suggestFollowUp({ ...strong, status }, at(30))).toBeNull()
    }
  })

  it('turns due exactly at the boundary, not a millisecond before', () => {
    expect(suggestFollowUp(strong, at(7) - 1)!.state).toBe('upcoming')
    expect(suggestFollowUp(strong, at(7))!.state).toBe('due')
  })

  it('respects a date a person set on the case', () => {
    expect(suggestFollowUp({ ...strong, explicitDueAt: at(3) }, at(4))).toMatchObject({ state: 'due', at: at(3) })
  })

  it('leaves no phantom follow-up after a simulated reply or a close', () => {
    expect(suggestFollowUp({ ...strong, repliesAt: [at(1)] }, at(40))!.state).toBe('paused')
    expect(suggestFollowUps([{ ...strong, status: 'Returned', repliesAt: [at(1)] }], at(40))).toEqual([])
  })

  it('orders due before upcoming before paused', () => {
    const list = suggestFollowUps([
      { ...strong, recoveryId: 'paused', repliesAt: [at(1)] },
      { ...strong, recoveryId: 'later', strength: 'Needs more evidence' },
      { ...strong, recoveryId: 'due' },
    ], at(8))
    expect(list.map((f) => f.recoveryId)).toEqual(['due', 'later', 'paused'])
  })
})
