/**
 * Prevent: what comes back from one upload to the next. Detection looks at one
 * ledger at a time; this looks across the files a customer has brought in, so
 * the vendor or check that keeps producing mistakes is visible and the cause
 * can be fixed where it starts (a vendor that double-bills, a setup that keeps
 * paying the same invoice twice).
 *
 * Nothing here detects anything. Each finding is placed in the upload that
 * first surfaced it (the batch's `findingIds`), and findings the customer
 * dismissed as expected are left out: they were never a mistake.
 */
import type { LedgerEnvironment, ImportBatch } from '@/ledger/store'
import { getCaseState } from '@/ledger/store'
import { normalizeVendor } from '@/lib/format'
import { sumMoney } from '@/lib/claims'
import { FINDING_TYPE_LABELS } from '@/lib/labels'
import { exposureCurrencyOf } from './money'
import type { Finding, FindingType } from '@/types'

export interface UploadRef { id: string; label: string; importedAt: number }

export interface RepeatVendor {
  vendor: string
  /** Uploads with at least one finding for this vendor. */
  uploads: number
  findings: number
  /** USD flagged across those findings; null when they are not all in USD. */
  flagged: number | null
  types: string[]
  /** Flagged again in the latest upload. */
  inLatest: boolean
}

export interface RepeatType { type: FindingType; label: string; uploads: number; findings: number }

export interface EarlyWarning {
  findingId: string
  vendor: string
  typeLabel: string
  amount: number
  currency: string
  /** Earlier uploads that had a finding for this vendor. */
  earlierUploads: number
  /** One of those earlier findings was confirmed as a real mistake. */
  confirmedBefore: boolean
}

export interface UploadPatterns {
  /** Uploads that brought in payments, oldest first. */
  uploads: UploadRef[]
  latest: UploadRef | null
  repeatVendors: RepeatVendor[]
  repeatTypes: RepeatType[]
  /** Findings first raised by the latest upload, for vendors flagged in an earlier one. */
  earlyWarnings: EarlyWarning[]
}

function counted(env: LedgerEnvironment, finding: Finding): boolean {
  if (finding.suppressionReason) return false
  return getCaseState(env, finding.id).decision !== 'expected'
}

/** The index (in `uploads`) of the upload that first raised each finding. */
function uploadOf(uploads: ImportBatch[]): (finding: Finding) => number | null {
  const position = new Map(uploads.map((batch, index) => [batch.id, index]))
  const firstSeen = new Map<string, number>()
  uploads.forEach((batch, index) => {
    for (const id of batch.findingIds ?? []) if (!firstSeen.has(id)) firstSeen.set(id, index)
  })
  return (finding) => {
    const seen = firstSeen.get(finding.id)
    if (seen !== undefined) return seen
    // Older audits did not keep which scan raised a finding: the newest file among its payments did.
    const fromRecords = finding.relatedRecords.map((r) => position.get(r.importBatchId)).filter((i): i is number => i !== undefined)
    return fromRecords.length ? Math.max(...fromRecords) : null
  }
}

export function uploadPatterns(env: LedgerEnvironment): UploadPatterns {
  const withPayments = new Set(env.records.map((r) => r.importBatchId))
  const batches = [...env.imports].filter((b) => withPayments.has(b.id) || (b.findingIds?.length ?? 0) > 0).sort((a, b) => a.importedAt - b.importedAt)
  const uploads = batches.map((b) => ({ id: b.id, label: b.sourceLabel, importedAt: b.importedAt }))
  const latestIndex = uploads.length - 1
  const latest = uploads.at(-1) ?? null
  const empty: UploadPatterns = { uploads, latest, repeatVendors: [], repeatTypes: [], earlyWarnings: [] }
  if (uploads.length < 2) return empty

  const placeOf = uploadOf(batches)
  const placed = env.result.findings
    .filter((f) => counted(env, f))
    .map((finding) => ({ finding, upload: placeOf(finding) }))
    .filter((row): row is { finding: Finding; upload: number } => row.upload !== null)

  interface VendorRow { vendor: string; uploads: Set<number>; findings: Finding[] }
  const byVendor = new Map<string, VendorRow>()
  const byType = new Map<FindingType, { uploads: Set<number>; findings: number }>()
  for (const { finding, upload } of placed) {
    const key = normalizeVendor(finding.vendor)
    const row = byVendor.get(key) ?? { vendor: finding.vendor, uploads: new Set<number>(), findings: [] }
    row.uploads.add(upload)
    row.findings.push(finding)
    byVendor.set(key, row)
    const type = byType.get(finding.type) ?? { uploads: new Set<number>(), findings: 0 }
    type.uploads.add(upload)
    type.findings += 1
    byType.set(finding.type, type)
  }

  const repeatVendors: RepeatVendor[] = [...byVendor.values()]
    .filter((row) => row.uploads.size >= 2)
    .map((row) => {
      const allUsd = row.findings.every((f) => exposureCurrencyOf(f) === 'USD')
      return {
        vendor: row.vendor,
        uploads: row.uploads.size,
        findings: row.findings.length,
        flagged: allUsd ? sumMoney(row.findings.map((f) => f.dollarImpact)) : null,
        types: [...new Set(row.findings.map((f) => FINDING_TYPE_LABELS[f.type] ?? f.type))],
        inLatest: row.uploads.has(latestIndex),
      }
    })
    .sort((a, b) => b.uploads - a.uploads || Number(b.inLatest) - Number(a.inLatest) || (b.flagged ?? 0) - (a.flagged ?? 0) || a.vendor.localeCompare(b.vendor))

  const repeatTypes: RepeatType[] = [...byType.entries()]
    .filter(([, row]) => row.uploads.size >= 2)
    .map(([type, row]) => ({ type, label: FINDING_TYPE_LABELS[type] ?? type, uploads: row.uploads.size, findings: row.findings }))
    .sort((a, b) => b.uploads - a.uploads || b.findings - a.findings)

  const earlyWarnings: EarlyWarning[] = placed
    .filter(({ upload }) => upload === latestIndex)
    .flatMap(({ finding }) => {
      const earlier = placed.filter((row) => row.upload < latestIndex && normalizeVendor(row.finding.vendor) === normalizeVendor(finding.vendor))
      if (!earlier.length) return []
      return [{
        findingId: finding.id,
        vendor: finding.vendor,
        typeLabel: FINDING_TYPE_LABELS[finding.type] ?? finding.type,
        amount: finding.dollarImpact,
        currency: exposureCurrencyOf(finding),
        earlierUploads: new Set(earlier.map((row) => row.upload)).size,
        confirmedBefore: earlier.some((row) => getCaseState(env, row.finding.id).decision === 'confirmed'),
      }]
    })
    .sort((a, b) => Number(b.confirmedBefore) - Number(a.confirmedBefore) || b.amount - a.amount)

  return { uploads, latest, repeatVendors, repeatTypes, earlyWarnings }
}
