/**
 * ISO 4217 currency facts, from the pinned SIX lists (iso4217.generated.ts). One place answers:
 * is this a currency code, how many minor units does it have, and what may Reclaim do with money in it.
 *
 * Rules (docs/overnight/HANDOFF.md, "Currency contract"):
 * - A code is trusted only when the pinned list has it. Three letters are not enough.
 * - An unknown currency stays unknown: nothing here guesses USD, or reads a currency from a locale or a country.
 * - Historic codes stay historic: never swapped for their successor, never converted.
 * - Amounts in different currencies are never added, compared or ranked as one figure.
 * - Recovery (vendor requests, settlements) is a separate, narrower capability: see RECOVERY_CURRENCIES.
 */
import { ISO4217_ACTIVE, ISO4217_HISTORIC, ISO4217_SOURCE, type Iso4217Kind } from './iso4217.generated.ts'

export { ISO4217_SOURCE }

/** A finding or row whose currency is not established (blank beside rows that name one, or rows that disagree). */
export const UNKNOWN_CURRENCY = 'Unknown'

/** Currencies the recovery workflow (eligibility gate, requests, settlements, billing) is verified for. */
export const RECOVERY_CURRENCIES: readonly string[] = ['USD']

export type CurrencyStatus = 'active' | 'historic' | 'invalid' | 'unknown'

export interface CurrencyInfo {
  code: string
  status: CurrencyStatus
  name: string
  /** Minor units ISO defines; null where it defines none (metals, units of account) or the code isn't current. */
  minorUnits: number | null
  kind: Iso4217Kind | null
  /** For historic codes: when the last place that used it withdrew it (YYYY or YYYY-MM). */
  withdrawn?: string
  /** Why amounts in this code can only be shown, not totalled with confidence. Null for an ordinary current currency. */
  caveat: string | null
}

const info = new Map<string, CurrencyInfo>()

export function currencyInfo(code: string | null | undefined): CurrencyInfo {
  const key = (code ?? '').trim()
  if (!key || key === UNKNOWN_CURRENCY) return { code: UNKNOWN_CURRENCY, status: 'unknown', name: 'Currency not known', minorUnits: null, kind: null, caveat: 'The records do not establish a currency.' }
  const cached = info.get(key)
  if (cached) return cached
  let result: CurrencyInfo
  const active = ISO4217_ACTIVE[key]
  const historic = ISO4217_HISTORIC[key]
  if (active) {
    const [name, , minorUnits, kind] = active
    const caveat = kind === 'currency' ? null
      : kind === 'fund' ? `${key} is an ISO 4217 fund code (${name}), not a cash currency.`
        : kind === 'metal' ? `${key} is a precious metal (${name}), not a cash currency.`
          : kind === 'accounting_unit' ? `${key} is a unit of account (${name}), not a cash currency.`
            : kind === 'testing' ? `${key} is reserved for testing.`
              : `${key} means no currency is involved.`
    result = { code: key, status: 'active', name, minorUnits, kind, caveat }
  } else if (historic) {
    const [name, withdrawn] = historic
    result = { code: key, status: 'historic', name, minorUnits: null, kind: null, withdrawn, caveat: `${key} (${name}) was withdrawn in ${withdrawn}. Reclaim does not convert it to a current currency.` }
  } else {
    result = { code: key, status: 'invalid', name: key, minorUnits: null, kind: null, caveat: `"${key}" is not an ISO 4217 currency code.` }
  }
  info.set(key, result)
  return result
}

/** A current ISO 4217 code with defined minor units, so amounts in it can be stored exactly and totalled. */
export const isCountableCurrency = (code: string | null | undefined) => {
  const i = currencyInfo(code)
  return i.status === 'active' && i.minorUnits !== null
}

/** Minor units used to store and show an amount: ISO's where defined, else 2 (display only; such amounts are flagged). */
export const displayMinorUnits = (code: string | null | undefined) => currencyInfo(code).minorUnits ?? 2

/** Whether money in this currency may enter the recovery workflow. */
export const canRecoverIn = (code: string | null | undefined) => RECOVERY_CURRENCIES.includes(currencyInfo(code).code)

/**
 * What to say where a recovery request is unavailable because of the currency (QA Q8: recovery stays USD-only), or
 * null where the currency is one requests work in. Agrees with the eligibility gate (recovery/eligibility.ts), which
 * is what actually refuses: src/lib/pilotLimits.test.ts holds the two together.
 */
export function recoveryCurrencyNote(code: string | null | undefined): string | null {
  // The gate upper-cases what it is given, so 'usd' passes it and must not be called unsupported here.
  if (canRecoverIn(code?.trim().toUpperCase())) return null
  const i = currencyInfo(code)
  if (i.status === 'unknown') return 'Recovery requests work in US dollars only for now. The file leaves this finding’s currency blank, so a request needs its evidence to confirm it was paid in US dollars.'
  return `Recovery requests work in US dollars only for now. This finding is in ${i.code}, so Reclaim can’t prepare a request for it. You can still review and confirm it.`
}

/**
 * A major-unit amount (as the ledger stores it, e.g. 1.234 KWD) as integer minor units of its currency (1234).
 * Rounds half away from zero after removing binary float noise (1.005 USD → 101, not 100).
 */
export function toMinor(major: number, code: string | null | undefined): number {
  const scaled = major * 10 ** displayMinorUnits(code)
  const clean = Number(scaled.toPrecision(15))
  const minor = Math.sign(clean) * Math.round(Math.abs(clean))
  if (!Number.isSafeInteger(minor)) throw new RangeError(`Amount ${major} ${code ?? ''} is too large to hold exactly`)
  return minor === 0 ? 0 : minor
}

export const fromMinor = (minor: number, code: string | null | undefined) => minor / 10 ** displayMinorUnits(code)

/** Digits after the decimal point that are not zero, in a written amount ("1.2340" → 3, "12" → 0). */
export function writtenFractionDigits(written: string): number {
  const match = written.match(/[.,](\d+)\s*\)?\s*-?\s*[^\d]*$/)
  return match ? match[1].replace(/0+$/, '').length : 0
}

/** Whether a written amount has more decimal places than its currency allows (USD 10.005, JPY 1200.5). */
export function hasExcessDigits(amount: number, code: string | null | undefined): boolean {
  const units = displayMinorUnits(code)
  const scaled = Number((Math.abs(amount) * 10 ** units).toPrecision(15))
  return Math.abs(scaled - Math.round(scaled)) > 1e-9
}

const formats = new Map<string, Intl.NumberFormat | null>()
function intlFor(code: string, digits: number): Intl.NumberFormat | null {
  const key = `${code}|${digits}`
  if (!formats.has(key)) {
    let f: Intl.NumberFormat | null = null
    try { f = new Intl.NumberFormat('en-US', { style: 'currency', currency: code, currencyDisplay: 'symbol', minimumFractionDigits: digits, maximumFractionDigits: digits }) } catch { f = null }
    formats.set(key, f)
  }
  return formats.get(key)!
}
const plainFor = (digits: number) => new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })

/**
 * An amount in integer minor units, in its own currency: "$1,200.00", "CA$100.00", "¥12,000", "KWD 1.234".
 * Minus is U+2212. A currency that isn't a current ISO code is never given a symbol: "100.00 (currency not known)",
 * "100.00 XYZ (not a currency code)", "100.00 DEM (withdrawn)".
 */
export function formatMinor(minor: number, code: string | null | undefined): string {
  const i = currencyInfo(code)
  const digits = displayMinorUnits(i.code)
  const value = Math.abs(minor) / 10 ** digits
  const sign = minor < 0 ? '−' : ''
  if (i.status === 'unknown') return `${sign}${plainFor(digits).format(value)} (currency not known)`
  if (i.status === 'invalid') return `${sign}${plainFor(digits).format(value)} ${i.code} (not a currency code)`
  if (i.status === 'historic') return `${sign}${plainFor(digits).format(value)} ${i.code} (withdrawn)`
  const intl = i.kind === 'currency' || i.kind === 'fund' ? intlFor(i.code, digits) : null
  return intl ? `${sign}${intl.format(value)}` : `${sign}${plainFor(digits).format(value)} ${i.code}`
}

/** Sums integer minor units per currency. Returns largest-first, with no figure mixing two currencies. */
export function totalsPerCurrency<T>(items: readonly T[], amount: (x: T) => number, currency: (x: T) => string): { currency: string; amount: number }[] {
  const totals = new Map<string, number>()
  for (const x of items) totals.set(currency(x), (totals.get(currency(x)) ?? 0) + amount(x))
  return [...totals].map(([c, a]) => ({ currency: c, amount: a })).sort((a, b) => (a.currency === 'USD' ? -1 : b.currency === 'USD' ? 1 : 0) || b.amount - a.amount || a.currency.localeCompare(b.currency))
}

/** "$250.00", or "$250.00 + ¥12,000 + €100.00 (not added together)". Empty list → formatted zero in `fallback`. */
export function formatTotals(totals: readonly { currency: string; amount: number }[], fallback = 'USD'): string {
  if (!totals.length) return formatMinor(0, fallback)
  if (totals.length === 1) return formatMinor(totals[0].amount, totals[0].currency)
  return `${totals.map((t) => formatMinor(t.amount, t.currency)).join(' + ')} (separate currencies, not added together)`
}
