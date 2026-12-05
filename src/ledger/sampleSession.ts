import type { LedgerEnvironment } from '@/ledger/store'
import { deserializeEnvironment, serializeEnvironment } from '@/ledger/store'
import { storageKey } from '@/lib/storageScope'

/**
 * The made-up sample is never saved as an audit: it would count against the plan and sync to the
 * account. It is kept for this tab only (sessionStorage), so a reload or the back button brings
 * back the sample and the decisions made on it, and closing the tab lets it go.
 */
const KEY = () => storageKey('reclaim.sample-session.v1')

export function saveSampleSession(env: LedgerEnvironment): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(KEY(), serializeEnvironment(env))
  } catch {
    // A full or blocked sessionStorage only means the sample is not kept through a reload.
  }
}

export function loadSampleSession(): LedgerEnvironment | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(KEY())
    if (!raw) return null
    const env = deserializeEnvironment(raw)
    // Only ever the sample: anything else here is not ours to show.
    return env.imports.length > 0 && env.imports.every((batch) => batch.mode === 'sample') ? env : null
  } catch {
    return null
  }
}

export function clearSampleSession(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(KEY())
  } catch {
    // ignore
  }
}
