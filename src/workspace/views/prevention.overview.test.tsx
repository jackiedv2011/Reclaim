/** The Overview's Prevent section: what comes back from one upload to the next. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { parseCsv } from '@/lib/csv'
import { mergeImport, setCaseState, type LedgerEnvironment } from '@/ledger/store'
import { confirmCase } from '@/ledger/caseState'
import { Dashboard } from './Dashboard'

afterEach(cleanup)
const HEADER = 'vendor,invoice_number,invoice_date,payment_date,invoice_amount,amount_paid,terms,bank_account_last4'
const add = (env: LedgerEnvironment | null, label: string, rows: string[]) => mergeImport(env, { sourceLabel: label, mode: 'upload', parsed: parseCsv([HEADER, ...rows].join('\n')) })
const MARCH = ['Sierra Coffee,SC-101,2026-03-01,2026-03-10,1200,1200,,1111', 'Sierra Coffee,SC-101,2026-03-01,2026-03-12,1200,1200,,1111']
const APRIL = ['Sierra Coffee,SC-140,2026-04-01,2026-04-10,980,980,,1111', 'Sierra Coffee,SC-140,2026-04-01,2026-04-12,980,980,,1111']

function overview(env: LedgerEnvironment, handlers: { onOpenCase?: (id: string) => void; onAddRecords?: () => void } = {}) {
  render(<Dashboard env={env} visible={new Set(env.result.findings.map((f) => f.id))} auditLabel="this audit" onOpenCase={handlers.onOpenCase ?? vi.fn()} onSeeAllFindings={vi.fn()} onSeeFindingsKind={vi.fn()} onSearchFindings={vi.fn()} onNavigate={vi.fn()} onAddRecords={handlers.onAddRecords} />)
  return screen.getByTestId('overview-prevent')
}

describe('where mistakes keep starting', () => {
  it('with one upload, says what it needs instead of inventing a pattern', () => {
    const onAddRecords = vi.fn()
    const panel = overview(add(null, 'march.csv', MARCH), { onAddRecords })
    expect(within(panel).getByTestId('prevent-one-upload')).toHaveTextContent('This audit has one upload so far.')
    // It adds to this audit; Start an audit would open a separate one with nothing to compare.
    fireEvent.click(within(panel).getByRole('button', { name: 'Add next month’s payments' }))
    expect(onAddRecords).toHaveBeenCalled()
    cleanup()
    // A viewer, or the sample, gets the explanation without a button that would be refused.
    expect(within(overview(add(null, 'march.csv', MARCH))).queryByRole('button', { name: 'Add next month’s payments' })).toBeNull()
  })

  it('flags a new finding from a vendor that was flagged, and confirmed, the month before', () => {
    let env = add(null, 'march.csv', MARCH)
    env = setCaseState(env, env.result.findings[0].id, confirmCase('Paid twice'))
    env = add(env, 'april.csv', APRIL)
    const april = env.imports.at(-1)!.findingIds![0]
    const onOpenCase = vi.fn()
    const panel = overview(env, { onOpenCase })

    expect(panel).toHaveTextContent('Comparing 2 uploads: march.csv, then april.csv')
    const warnings = within(panel).getByTestId('prevent-warnings')
    expect(warnings).toHaveTextContent('New in april.csv, from vendors flagged before')
    expect(warnings).toHaveTextContent('Confirmed as a mistake before')
    fireEvent.click(within(warnings).getByRole('button', { name: /Sierra Coffee/ }))
    expect(onOpenCase).toHaveBeenCalledWith(april)

    expect(within(panel).getByTestId('prevent-vendors')).toHaveTextContent('2 of 2 uploads')
    expect(within(panel).getByTestId('prevent-types')).toHaveTextContent('2 of 2 uploads')
  })
})
