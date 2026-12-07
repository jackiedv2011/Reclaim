import type { APRecord } from '@/types'
import { checkRepeat, countedFingerprints, isDemoLedgerFingerprint, rowFingerprint, type RepeatCheck } from '../../server/uploads.ts'
import { storageKey } from '@/lib/storageScope'
import { listProjects, loadProject } from '@/ledger/projects'

/**
 * Which audit each uploaded payment row went to, for the Free track's
 * repeat-upload rule. The server enforces the same rule for accounts; this
 * copy lets the browser flag a repeat before anything is processed, and is
 * the only check a guest session has.
 *
 * The fictional demo ledger ("Try the demo ledger") is never remembered and never makes an upload a repeat:
 * deleting a demo audit and trying the demo again must work without clearing site data.
 */
const BASE = 'reclaim.upload-rows.v1'

type Registry = Record<string, string>

function read(): Registry {
  if (typeof window === 'undefined') return {}
  try {
    const registry = JSON.parse(window.localStorage.getItem(storageKey(BASE)) ?? '{}') as Registry
    // Older versions remembered the demo ledger's rows too; they are dropped on sight (and on the next write).
    for (const fp of Object.keys(registry)) if (isDemoLedgerFingerprint(fp)) delete registry[fp]
    return registry
  } catch {
    return {}
  }
}

function write(registry: Registry): void {
  try {
    window.localStorage.setItem(storageKey(BASE), JSON.stringify(registry))
  } catch {
    // Storage full: the server still enforces the rule for accounts.
  }
}

export function fingerprintsOf(records: Pick<APRecord, 'vendor' | 'invoiceNumber' | 'paymentDate' | 'amountPaid'>[]): string[] {
  return records.map(rowFingerprint)
}

/** Every row already uploaded, including audits saved before this registry existed. */
function known(): Registry {
  const registry = read()
  for (const summary of listProjects()) {
    if (Object.values(registry).includes(summary.id)) continue
    const project = loadProject(summary.id)
    for (const fp of countedFingerprints(fingerprintsOf(project?.environment.records ?? []))) registry[fp] ??= summary.id
  }
  return registry
}

/** Would uploading these rows into `projectId` (null for a new audit) repeat a ledger already uploaded? */
export function checkRepeatUpload(records: APRecord[], projectId: string | null): RepeatCheck {
  const registry = known()
  const fresh = countedFingerprints(fingerprintsOf(records)).filter((fp) => !projectId || registry[fp] !== projectId)
  return checkRepeat(fresh, (fp) => registry[fp] !== undefined && registry[fp] !== projectId)
}

/**
 * Forget an audit's rows. Only for an audit the account never stored (it was
 * refused, or removed before it was saved): nothing was audited on the server,
 * so its ledger is still new there. Deleting a saved audit doesn't release its
 * rows, here or on the server.
 */
export function forgetUpload(projectId: string): void {
  write(Object.fromEntries(Object.entries(read()).filter(([, owner]) => owner !== projectId)))
}

export function rememberUpload(records: APRecord[], projectId: string): void {
  const counted = countedFingerprints(fingerprintsOf(records))
  if (counted.length === 0) return
  const registry = read()
  for (const fp of counted) registry[fp] ??= projectId
  write(registry)
}

/** Drops any demo-ledger rows an older version remembered, so deleting a demo audit leaves nothing of it behind. */
export function forgetDemoRows(): void {
  if (typeof window === 'undefined') return
  try {
    const raw = JSON.parse(window.localStorage.getItem(storageKey(BASE)) ?? '{}') as Registry
    if (!Object.keys(raw).some(isDemoLedgerFingerprint)) return
    const kept = read()
    if (Object.keys(kept).length === 0) window.localStorage.removeItem(storageKey(BASE))
    else write(kept)
  } catch {
    // Unreadable or blocked storage: nothing to tidy.
  }
}
