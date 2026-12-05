/**
 * What an import says about its currencies, without changing a single amount or finding.
 * The parser keeps what the file wrote (csv.ts); this only reports what Reclaim cannot vouch for:
 * codes that are not ISO 4217, withdrawn codes, codes that are not cash (metals, funds, units of account),
 * blank currencies beside rows that name one, and amounts written with more decimals than the currency has.
 * Detection and totals are untouched by it, so no historical outcome changes.
 */
import { UNKNOWN_CURRENCY, canRecoverIn, currencyInfo, hasExcessDigits } from './currency.ts'
import type { APRecord } from '../types.ts'
import { sourceCell } from './sourceIdentity.ts'

export type CurrencyIssueKind = 'invalid' | 'historic' | 'not_cash' | 'blank' | 'assumed_usd' | 'excess_digits'

export interface CurrencyIssue {
  kind: CurrencyIssueKind
  /** The code as stored ('Unknown' for a blank one). */
  code: string
  /** Rows affected (source row numbers where known, else 1-based positions). */
  rows: number[]
  message: string
}

const rowOf = (r: Pick<APRecord, 'source' | 'rowIndex'>, i: number) => r.source?.rowNumber ?? (Number.isFinite(r.rowIndex) ? r.rowIndex + 2 : i + 1)
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`
/** The verb agreeing with n rows: verb(1, 'use', 'uses') is 'uses'. */
const verb = (n: number, many: string, one: string) => (n === 1 ? one : many)

export function currencyIssues(records: readonly Pick<APRecord, 'currency' | 'amountPaid' | 'invoiceAmount' | 'source' | 'rowIndex'>[]): CurrencyIssue[] {
  // Rows a source system supplied without a file (connector rows) carry no column facts and are not reported here.
  const anyNamed = records.some((r) => !!r.currency?.trim())
  const groups = new Map<string, CurrencyIssue>()
  const add = (kind: CurrencyIssueKind, code: string, row: number, message: (n: number) => string) => {
    const key = `${kind}|${code}`
    const g = groups.get(key) ?? { kind, code, rows: [], message: '' }
    g.rows.push(row)
    g.message = message(g.rows.length)
    groups.set(key, g)
  }
  records.forEach((r, i) => {
    const row = rowOf(r, i)
    const code = r.currency?.trim() ?? ''
    if (!code) {
      if (anyNamed || sourceCell(r.source, 'currency') !== undefined) add('blank', UNKNOWN_CURRENCY, row, (n) => `${plural(n, 'row')} ${verb(n, 'leave', 'leaves')} the currency blank. ${n === 1 ? 'Its' : 'Their'} currency is shown as not known and ${n === 1 ? 'it is' : 'they are'} not counted in any currency's total.`)
      else if (r.source) add('assumed_usd', 'USD', row, (n) => `The file has no currency column, so its ${plural(n, 'payment')} are read as US dollars. If they are not, add a currency column and import again.`)
      return
    }
    const info = currencyInfo(code)
    if (info.status === 'invalid') add('invalid', code, row, (n) => `${plural(n, 'row')} ${verb(n, 'use', 'uses')} "${code}", which is not an ISO 4217 currency code. Amounts are shown as written, never as dollars.`)
    else if (info.status === 'historic') add('historic', code, row, (n) => `${plural(n, 'row')} ${verb(n, 'use', 'uses')} ${code} (${info.name}), withdrawn in ${info.withdrawn}. Reclaim does not convert it.`)
    else if (info.kind !== 'currency') add('not_cash', code, row, (n) => `${plural(n, 'row')} ${verb(n, 'use', 'uses')} ${code}. ${info.caveat}`)
    else {
      // No 'precision' note any more: the checks (lib/detection.ts) work in each currency's own minor unit, so a
      // KWD or BHD finding keeps its third decimal (QA Q8, run 2).
      const excess = [r.amountPaid, r.invoiceAmount].some((a) => typeof a === 'number' && hasExcessDigits(a, code))
      if (excess) add('excess_digits', code, row, (n) => `${plural(n, 'row')} ${verb(n, 'have', 'has')} more decimal places than ${code} allows (${info.minorUnits}). The amounts are shown rounded; check them in the source.`)
    }
  })
  const order: CurrencyIssueKind[] = ['invalid', 'historic', 'not_cash', 'blank', 'excess_digits', 'assumed_usd']
  return [...groups.values()].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || a.code.localeCompare(b.code))
}

/**
 * Before import: which rows of this file a recovery request cannot cover, because requests work in US dollars only
 * (QA Q8; the gate is recovery/eligibility.ts). Rows in another currency can be reviewed but not requested; a blank
 * row in a file with a currency column can be requested only once its evidence confirms US dollars. Null when every
 * row is USD, or when the file has no currency column (read as USD, as currencyIssues says).
 */
export function recoveryCurrencyNotice(records: readonly Pick<APRecord, 'currency' | 'source'>[]): string | null {
  const anyNamed = records.some((r) => !!r.currency?.trim())
  const other = new Map<string, number>()
  let blank = 0
  for (const r of records) {
    const code = r.currency?.trim() ?? ''
    if (!code) { if (anyNamed || sourceCell(r.source, 'currency') !== undefined) blank++; continue }
    if (canRecoverIn(code)) continue
    const key = currencyInfo(code).code
    other.set(key, (other.get(key) ?? 0) + 1)
  }
  if (!other.size && !blank) return null
  const parts = [...other.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([code, n], i) => (i === 0 ? `${plural(n, 'row')} in ${code}` : `${n} in ${code}`))
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0]
  const others = parts.length ? ` ${list} can be reviewed but not requested.` : ''
  const blanks = blank ? ` ${plural(blank, 'row')} with a blank currency can be requested only after you confirm, in ${blank === 1 ? 'its' : 'their'} evidence, that ${blank === 1 ? 'it was' : 'they were'} paid in US dollars.` : ''
  return `Recovery requests work in US dollars only for now.${others}${blanks}`
}
