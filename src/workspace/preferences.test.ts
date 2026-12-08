import { afterEach, describe, expect, it } from 'vitest'
import { DEFAULT_PREFERENCES, loadPreferences } from './preferences'

describe('loadPreferences', () => {
  afterEach(() => window.localStorage.clear())

  it('gives a first-time viewer the defaults', () => {
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES)
  })

  it('keeps a saved cents choice, dropping settings from the retired Customize panel', () => {
    window.localStorage.setItem('reclaim.preferences.v1', JSON.stringify({ cents: true, accent: 'blue', density: 'compact', sections: [] }))
    expect(loadPreferences()).toEqual({ cents: true })
  })

  it('ignores unknown or malformed values instead of breaking the workspace', () => {
    window.localStorage.setItem('reclaim.preferences.v1', JSON.stringify({ cents: 'yes' }))
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES)
    window.localStorage.setItem('reclaim.preferences.v1', '{not json')
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES)
  })
})
