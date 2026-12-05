import { describe, expect, it } from 'vitest'
import { plotFindings, tallyKinds, type PlotItem } from './FindingsVisuals'

const item = (id: string, at: number, amount: number, over: Partial<PlotItem> = {}): PlotItem => ({ id, vendor: 'V', label: 'L', amount, kind: 'recoverable', locked: false, code: 'DUP', at, ...over })

describe('plotFindings', () => {
  it('spreads dated findings by date and log amount, drops undated, and gives locked ones no height', () => {
    const { points, undated, min, max } = plotFindings([item('a', 1000, 10), item('b', 3000, 1000), item('c', 0, 50), item('d', 2000, 999999, { locked: true })])
    expect(undated).toBe(1)
    expect(points.map((p) => [p.id, p.x, p.y])).toEqual([['a', 4, 8], ['b', 96, 92], ['d', 50, null]])
    // the locked amount does not stretch the scale
    expect([min, max]).toEqual([10, 1000])
  })

  it('centres a single point', () => {
    expect(plotFindings([item('a', 5, 20)]).points[0]).toMatchObject({ x: 50, y: 50 })
  })
})

describe('tallyKinds', () => {
  it('counts every finding, sums only unlocked money, and lists codes most common first', () => {
    const rows = tallyKinds([item('a', 1, 10), item('b', 1, 30, { code: 'NEAR' }), item('c', 1, 5, { code: 'NEAR' }), item('d', 1, 500, { locked: true }), item('e', 1, 100, { kind: 'review', code: 'BANK' })])
    expect(rows.map((r) => [r.kind, r.count, r.value, r.locked])).toEqual([['review', 1, 100, 0], ['recoverable', 4, 45, 1]])
    expect(rows[1].codes).toEqual([['DUP', 2], ['NEAR', 2]])
  })
})
