import { createContext, useCallback, useContext, useLayoutEffect, useState, type ReactNode } from 'react'
import { formatMoney } from './money'

/**
 * How one person likes the workspace to look. A viewing preference changes
 * what is shown and how, never the audit itself, so it lives in this browser
 * rather than on the account. The theme is separate: AuditApp owns it (theme.ts).
 */
export interface Preferences {
  /** Whole dollars on headline figures reads faster; cents stay in tables and on cases. */
  cents: boolean
}

export const DEFAULT_PREFERENCES: Preferences = { cents: false }

const STORAGE_KEY = 'reclaim.preferences.v1'

/** Read defensively: an older or hand-edited value must never break the workspace. */
export function loadPreferences(): Preferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const value: unknown = raw ? JSON.parse(raw) : null
    const cents = value && typeof value === 'object' ? (value as Partial<Preferences>).cents : undefined
    return { cents: typeof cents === 'boolean' ? cents : DEFAULT_PREFERENCES.cents }
  } catch {
    return DEFAULT_PREFERENCES
  }
}

const PreferencesContext = createContext<Preferences | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs] = useState<Preferences>(loadPreferences)

  // On <html> so dialogs, which portal out of the workspace, pick it up too.
  // Layout effect: set before the first paint, so the workspace never flashes unstyled.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.surface = 'workspace'
    return () => {
      delete root.dataset.surface
    }
  }, [])

  return <PreferencesContext.Provider value={prefs}>{children}</PreferencesContext.Provider>
}

/** Headline money: whole dollars unless the viewer asked for cents. */
export function useHeadlineMoney(): (value: number, currency?: string) => string {
  const { cents } = useContext(PreferencesContext) ?? DEFAULT_PREFERENCES
  return useCallback((value: number, currency = 'USD') => formatMoney(value, currency, { cents }), [cents])
}
