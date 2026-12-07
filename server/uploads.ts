import { storedDay } from '../src/lib/format.ts'

/**
 * Repeat-upload detection for the Free track, shared by the server (which
 * enforces it) and the browser (which warns before anything is sent).
 *
 * Every payment row becomes a fingerprint of what identifies a payment —
 * vendor, invoice, payment date, amount — so renaming the file, reordering
 * rows or deleting some of them does not make it a new ledger. An upload is a
 * repeat when at least half of its rows were already uploaded to a different
 * audit. A new month's export that shares a few days with the last one is not.
 */
export const REPEAT_UPLOAD_SHARE = 0.5

/** The most payments one audit may hold. The browser says so before it starts; larger files are split by date. */
export const MAX_AUDIT_ROWS = 50_000
/**
 * The most an audit may come to as JSON (characters, about 2.2 KB a row with
 * the usual columns, more with many extra ones). The server's limit on a
 * decompressed save; the browser checks it before saving anything.
 */
export const MAX_AUDIT_BYTES = 128 * 1024 * 1024
export const AUDIT_TOO_LARGE = 'This audit is too large to save to your account. Split the file by date and start an audit for each part.'

export interface FingerprintRow {
  vendor: string
  invoiceNumber: string | null
  paymentDate: string | Date
  amountPaid: number
}

function isoDay(value: string | Date): string {
  const date = storedDay(value)
  if (!date || Number.isNaN(date.getTime())) return String(value)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/** cyrb53 — a stable 53-bit string hash in both runtimes. Identity, not security, so no crypto is needed. */
function hash(text: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)
}

export function rowFingerprint(row: FingerprintRow): string {
  const vendor = row.vendor.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
  const invoice = (row.invoiceNumber ?? '').toLowerCase().replace(/\s+/g, '')
  return hash(`${vendor}|${invoice}|${isoDay(row.paymentDate)}|${Math.round(row.amountPaid * 100)}`)
}

/**
 * Every payment in the fictional demo ledger the import panel offers ("Try the demo ledger",
 * public/Reclaim_Demo_Ledger_Recovery_Case.csv): vendor, invoice, payment date, amount paid.
 * uploads.test.ts checks this against the file, so the two cannot drift apart.
 */
const DEMO_LEDGER_ROWS: ReadonlyArray<readonly [string, string, string, number]> = [
  ['Pine Hollow Produce', 'PH-5101', '2026-07-24', 3120],
  ['Pine Hollow Produce', 'PH-5108', '2026-08-25', 3305],
  ['Pine Hollow Produce', 'PH-5120', '2026-09-04', 3450],
  ['Pine Hollow Produce', 'PH-5120', '2026-09-12', 3450],
  ['Pine Hollow Produce', 'PH-5131', '2026-10-26', 3210],
  ['Pine Hollow Produce', 'PH-5144', '2026-11-24', 3380],
  ['Harbor Label Co.', 'HL-7702', '2026-07-30', 1180],
  ['Harbor Label Co.', 'HL-7715', '2026-08-29', 1240],
  ['Harbor Label Co.', 'HL-7731', '2026-09-30', 1380],
  ['Harbor Label Co.', 'HL-7746', '2026-10-29', 1215],
  ['Harbor Label Co.', 'HL-7760', '2026-11-27', 1190],
  ['Ridgeline Freight', 'RF-3301', '2026-07-10', 2400],
  ['Ridgeline Freight', 'RF-3302', '2026-08-10', 2415],
  ['Ridgeline Freight', 'RF-3303', '2026-09-10', 2390],
  ['Ridgeline Freight', 'RF-3304', '2026-10-09', 2405],
  ['Ridgeline Freight', 'RF-3305', '2026-11-10', 2410],
  ['Bluewater Dairy', 'BD-6610', '2026-07-11', 1850],
  ['Bluewater Dairy', 'BD-6624', '2026-08-12', 1920],
  ['Bluewater Dairy', 'BD-6638', '2026-09-27', 1975],
  ['Bluewater Dairy', 'BD-6652', '2026-10-10', 1890],
  ['Bluewater Dairy', 'BD-6667', '2026-11-12', 1940],
  ['Summit Roasters', 'SR-2207', '2026-08-04', 4600],
  ['Summit Roasters', 'SR-2219', '2026-09-03', 4750],
  ['Summit Roasters', 'SR-2231', '2026-10-05', 4680],
  ['Summit Roasters', 'SR-2244', '2026-11-03', 4820],
  ['Summit Roasters', 'SR-2258', '2026-11-30', 4700],
  ['Oakline Cleaning', 'OC-118', '2026-07-31', 650],
  ['Oakline Cleaning', 'OC-124', '2026-08-31', 650],
  ['Oakline Cleaning', 'OC-131', '2026-09-30', 650],
  ['Oakline Cleaning', 'OC-137', '2026-10-30', 650],
  ['Oakline Cleaning', 'OC-144', '2026-11-30', 650],
]

const DEMO_LEDGER_FINGERPRINTS: ReadonlySet<string> = new Set(
  DEMO_LEDGER_ROWS.map(([vendor, invoiceNumber, paymentDate, amountPaid]) => rowFingerprint({ vendor, invoiceNumber, paymentDate, amountPaid }))
)

/** A row of the fictional demo ledger. */
export function isDemoLedgerFingerprint(fingerprint: string): boolean {
  return DEMO_LEDGER_FINGERPRINTS.has(fingerprint)
}

/**
 * The fingerprints the repeat-upload rule counts. The demo ledger is made up and anyone may try it as often as
 * they like, so its rows are never remembered as uploaded and never make an upload a repeat: deleting a demo
 * audit and trying the demo again must work, in the browser and on the server, without clearing site data.
 */
export function countedFingerprints(fingerprints: string[]): string[] {
  return fingerprints.filter((fp) => !DEMO_LEDGER_FINGERPRINTS.has(fp))
}

export interface RepeatCheck {
  repeat: boolean
  /** Rows of this upload already uploaded to another audit. */
  repeatedRows: number
  totalRows: number
}

/** `seenElsewhere` answers whether a fingerprint was already uploaded to a different audit. */
export function checkRepeat(fingerprints: string[], seenElsewhere: (fp: string) => boolean): RepeatCheck {
  const unique = [...new Set(fingerprints)]
  const repeatedRows = unique.filter(seenElsewhere).length
  return { repeat: unique.length > 0 && repeatedRows / unique.length >= REPEAT_UPLOAD_SHARE, repeatedRows, totalRows: unique.length }
}

export function repeatMessage(check: RepeatCheck): string {
  return `This file repeats ${check.repeatedRows} of its ${check.totalRows} payments from a ledger you already uploaded. On the Free plan each ledger can be audited once — uploading it again, or a smaller piece of it, doesn't unlock more findings. Upgrade to Growth or Flat to see every finding in every audit.`
}
