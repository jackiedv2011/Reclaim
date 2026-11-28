import { afterEach, describe, expect, it } from 'vitest'
import { markStranded, releaseStranded, STRANDED_MAX_AGE_MS, sweepStranded } from '@/ledger/projects'

const DAY = 24 * 60 * 60 * 1000
const cache = (scope: string) => window.localStorage.setItem(`reclaim.u.${scope}.projects.index.v1`, '[]')
const cached = (scope: string) => window.localStorage.getItem(`reclaim.u.${scope}.projects.index.v1`) !== null

describe('caches left behind at log-out with unsent saves', () => {
  afterEach(() => window.localStorage.clear())

  it('are kept for a week so the next log-in can send them', () => {
    cache('u1')
    markStranded('u1', 0)
    expect(sweepStranded(6 * DAY)).toEqual([])
    expect(cached('u1')).toBe(true)
  })

  it('are wiped from the browser once the week is up, even if nobody logs back in', () => {
    cache('u1')
    cache('u2')
    markStranded('u1', 0)
    expect(sweepStranded(STRANDED_MAX_AGE_MS + 1)).toEqual(['u1'])
    expect(cached('u1')).toBe(false)
    expect(cached('u2')).toBe(true)
    expect(window.localStorage.getItem('reclaim.stranded')).toBeNull()
  })

  it('are never wiped for the account signing in at that moment', () => {
    cache('u1')
    markStranded('u1', 0)
    expect(sweepStranded(30 * DAY, 'u1')).toEqual([])
    expect(cached('u1')).toBe(true)
  })

  it('stop counting down once the account logs back in', () => {
    cache('u1')
    markStranded('u1', 0)
    releaseStranded('u1')
    expect(sweepStranded(30 * DAY)).toEqual([])
    expect(cached('u1')).toBe(true)
  })

  it('count from the first log-out, not the latest', () => {
    markStranded('u1', 0)
    markStranded('u1', 5 * DAY)
    expect(sweepStranded(STRANDED_MAX_AGE_MS + 1)).toEqual(['u1'])
  })

  it('ignore a damaged marker', () => {
    window.localStorage.setItem('reclaim.stranded', '{not json')
    expect(sweepStranded(30 * DAY)).toEqual([])
  })
})
