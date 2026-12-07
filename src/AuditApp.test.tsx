import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { AuditApp } from '@/AuditApp'
import { getDefaultSampleLedger, getRecoverySampleEvidence, getSampleLedger, sampleLedgerCsv } from '@/data/sampleLedger'
import { seedSampleRecoveries } from '@/data/sampleRecoveries'
import { formatCurrency } from '@/lib/format'
import { formatMoney } from '@/workspace/money'
import { assessRecordReadiness } from '@/audit/dataReadiness'
import { clearEnvironment, mergeImport, recordEvidence, setCaseState } from '@/ledger/store'
import { attestDuplicate } from '@/recovery/testEvidence'
import { activeReturned } from '@/recovery/financials'
import { confirmCase, markRecoveryRequested } from '@/ledger/caseState'
import { createProject, listProjects } from '@/ledger/projects'
import type { Finding } from '@/types'
import { resetAsked } from '@/v4/data/askHistory'
import { findHome, findingRows, go, findingPanel, findingsFigure, homeFigure, homeHeading, navLabels, openFindingId, setupV4Dom, reviewCount, settle } from '@/test/v4'

function setLocation(path: string) {
  window.history.pushState({}, '', path)
}

/**
 * The findings the detection engine really produces for the sample ledger.
 * Every dollar figure asserted below is derived from this — the product spec
 * forbids showing a number the records don't support, so a hardcoded currency
 * string in a test would be able to hide exactly the bug worth catching.
 */
function sampleFindings(): Finding[] {
  return sampleEnvironment().result.findings
}

/**
 * The sample the app opens: the default ledger (31 findings), with its scripted recoveries already under way
 * (data/sampleRecoveries.ts), built through the real store exactly as "Try the sample ledger" builds it.
 */
function sampleEnvironment() {
  return seedSampleRecoveries(mergeImport(null, { sourceLabel: 'Sample payment ledger', mode: 'sample', parsed: getDefaultSampleLedger() }))
}

/** What the sample's scripted cases still have out with vendors (asked for, not yet back). */
function sampleOutstanding(): number {
  const env = sampleEnvironment()
  return Object.values(env.caseStates).filter((c) => c.recoveryStage === 'requested')
    .reduce((sum, c) => sum + Math.round(((c.requestedAmount ?? 0) - activeReturned(c)) * 100), 0) / 100
}

/** The sample's findings nobody has decided yet: the ones Home counts as to review. */
function openSampleFindings(): Finding[] {
  const env = sampleEnvironment()
  return env.result.findings.filter((f) => !env.caseStates[f.id]?.decision)
}

function sumImpact(findings: Finding[]): number {
  return findings.reduce((total, finding) => total + finding.dollarImpact, 0)
}

/** A ledger already persisted by a previous session, written through the real store. */
function seedPersistedLedger() {
  const environment = mergeImport(null, {
    sourceLabel: 'ledger.csv',
    mode: 'upload',
    parsed: getSampleLedger(),
  })
  return createProject({
    name: 'Ledger review',
    sourceLabel: 'ledger.csv',
    mode: 'upload',
    environment,
  })
}

/**
 * A CSV row alone never proves money is owed, so every recovery-ladder test
 * starts from the largest sample duplicate carrying explicit synthetic customer
 * attestations, saved through the real store. That is the only way a signal
 * becomes a recovery candidate.
 */
function attestedEnvironment(pick: (f: Finding) => boolean = () => true) {
  const imported = mergeImport(null, { sourceLabel: 'ledger.csv', mode: 'upload', parsed: getSampleLedger() })
  const target = imported.result.findings.filter((f) => ['exact_duplicate', 'near_duplicate'].includes(f.type) && pick(f)).sort((a, b) => b.dollarImpact - a.dollarImpact)[0]
  const environment = recordEvidence(imported, target.id, attestDuplicate(target).evidence!)
  const finding = environment.result.findings.find((f) => f.id === target.id)!
  expect(finding.classification).toBe('recovery_candidate')
  return { environment, finding, amount: finding.potentialAmountMinor! / 100 }
}

/** The live case page, at its V4 route. */
async function openCase(findingId: string) {
  setLocation(`/audit#/case/${findingId}`)
  render(<AuditApp />)
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Evidence' })).toBeInTheDocument())
}

async function openAttestedCase() {
  const seeded = attestedEnvironment()
  createProject({ name: 'Ledger review', sourceLabel: 'ledger.csv', mode: 'upload', environment: seeded.environment })
  await openCase(seeded.finding.id)
  return { ...seeded, vendor: seeded.finding.vendor, value: formatCurrency(seeded.amount) }
}

/** Every open signal's involved amount that is not suppressed. It is never money owed. */
/** Open review signals in USD (a row without a currency is read as USD). */
function sumFlagged(findings: Finding[]): number {
  return findings
    .filter((f) => f.classification === 'review_needed' && !f.suppressionReason && (f.currency ?? 'USD') === 'USD')
    .reduce((total, f) => total + Math.round((f.flaggedAmount ?? f.dollarImpact) * 100), 0) / 100
}

/** The audit the sidebar's switcher says is open. */
function openAuditName(): string {
  return document.querySelector('.side .switch .nm')?.textContent ?? ''
}

/** A Findings row's vendor and amount, as drawn. */
function rowFacts(row: HTMLElement) {
  return {
    vendor: row.querySelector('.c-who .nm')?.textContent ?? '',
    money: row.querySelector('.c-amt')?.textContent ?? '',
  }
}

/** The engine's finding behind a Findings row. */
function findingOfRow(row: HTMLElement): Finding {
  const { vendor, money } = rowFacts(row)
  const found = sampleFindings().find((f) => f.vendor === vendor && formatCurrency(f.dollarImpact) === money)
  if (!found) throw new Error(`No sample finding for ${vendor} ${money}`)
  return found
}

/** Opens a Findings row in the drawer and returns the finding's id. */
async function openRow(row: HTMLElement): Promise<string> {
  fireEvent.click(row)
  await settle()
  return openFindingId()
}

/** From Findings, opens the top row's live case page. */
async function openTopCase() {
  await go('findings')
  const [top] = findingRows()
  const finding = findingOfRow(top)
  const id = await openRow(top)
  await go(`case/${id}`)
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Evidence' })).toBeInTheDocument())
  return { id, finding }
}

/** A recovery's row on V4's Recoveries list, by vendor. */
function recoveryRows(vendor: string): HTMLElement[] {
  const escaped = vendor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return screen.getAllByRole('row', { name: new RegExp(`^${escaped}, `) })
}

function tableRows(table: HTMLElement | Document = document): HTMLElement[] {
  return Array.from(table.querySelectorAll<HTMLElement>('.wk-table tbody tr'))
}

/** A V4 live page's table (Audits, Reports) by the heading of its section. */
function sectionTableRows(heading: string): HTMLElement[] {
  const section = screen.getByRole('heading', { level: 2, name: new RegExp(`^${heading}`) }).closest('section')!
  return Array.from(section.querySelectorAll<HTMLElement>('table tbody tr'))
}

/** Make a decision through the review dialog. */
async function decide(option: 'I reviewed this check' | 'I need more detail' | 'Not an issue') {
  fireEvent.click(await screen.findByRole('button', { name: new RegExp(`^${option}`) }))
  const dialog = await screen.findByTestId('decision-dialog')
  // Confirming prepares an authorization on a recovery candidate and opens an internal review on any other signal.
  const label = option === 'I reviewed this check' ? /^(Prepare authorization|Open internal review)/ : new RegExp(`^${option}`)
  fireEvent.click(within(dialog).getByLabelText(label))
  fireEvent.click(within(dialog).getByRole('button', { name: 'Save decision' }))
  await waitFor(() => expect(screen.queryByTestId('decision-dialog')).not.toBeInTheDocument())
}

/** Approve the prepared request (Reclaim surfaced it) and record that it was sent. */
async function approveAndSend() {
  const panel = await screen.findByTestId('recovery-request')
  fireEvent.change(within(panel).getByLabelText('Vendor email'), { target: { value: 'billing@supplier.test' } })
    fireEvent.click(within(panel).getByLabelText('I confirmed this supplier billing address'))
    fireEvent.click(within(panel).getByLabelText('No, Reclaim surfaced it'))
  fireEvent.click(within(panel).getByRole('button', { name: 'Approve recovery request' }))
  await waitFor(() => expect(within(panel).getByRole('button', { name: 'Mark request sent' })).toBeEnabled())
  fireEvent.click(within(panel).getByRole('button', { name: 'Mark request sent' }))
  return screen.findByTestId('recovery-progress')
}

/** Record money back on the open request: the whole remaining amount unless one is given. */
async function recordSettled(amount?: number, method: 'refund' | 'credit' = 'refund') {
  const panel = await screen.findByTestId('recovery-progress')
  fireEvent.click(within(panel).getByRole('tab', { name: 'Record money back' }))
  if (amount !== undefined) fireEvent.change(within(panel).getByLabelText('Amount settled'), { target: { value: String(amount) } })
  fireEvent.change(within(panel).getByLabelText('Came back as'), { target: { value: method } })
  fireEvent.change(within(panel).getByLabelText('Settlement reference'), { target: { value: method === 'credit' ? 'CM-42' : 'ACH-42' } })
  if (method === 'credit') fireEvent.change(within(panel).getByLabelText('Bill where applied'), { target: { value: 'BILL-7' } })
  fireEvent.click(within(panel).getByRole('button', { name: 'Record settled value' }))
  await waitFor(() => amount === undefined
    ? expect(screen.getAllByText('Returned, reconcile').length).toBeGreaterThan(0)
    : expect(fact('Return recorded by customer')).toBe(formatCurrency(amount)))
}

/** Close the open request with a reason. */
async function closeRequest(reason: string) {
  const panel = await screen.findByTestId('recovery-progress')
  fireEvent.click(within(panel).getByRole('tab', { name: 'Close' }))
  fireEvent.change(within(panel).getByLabelText('Reason'), { target: { value: reason } })
  fireEvent.click(within(panel).getByRole('button', { name: 'Close case' }))
}

/** Read one figure out of a `<dl>` fact block (Audits / Reports / the case page). */
function fact(label: string): string {
  const term = Array.from(document.querySelectorAll('dt')).find((node) => node.textContent === label)
  return term?.nextElementSibling?.textContent ?? ''
}

/** Reports' headline figures are whole dollars. */
const headline = (value: number) => formatMoney(value, 'USD', { cents: false })

/** The sample CTA — a real threshold, so the workspace only appears after it. */
async function runSampleFromLaunch() {
  setLocation('/audit?entry=sample')
  render(<AuditApp />)
  fireEvent.click(screen.getByRole('button', { name: /try the sample ledger/i }))
  await findHome()
}

/** The other entry: a real CSV through the import dialog, which persists a project. */
async function importLedgerFromLaunch() {
  setLocation('/audit')
  render(<AuditApp />)
  fireEvent.click(screen.getAllByRole('button', { name: /import payments/i })[0])
  const input = await screen.findByLabelText(/upload a csv ledger/i)
  fireEvent.change(input, {
    target: { files: [new File([sampleLedgerCsv], 'ledger.csv', { type: 'text/csv' })] },
  })
  await screen.findByText('ledger.csv')
  fireEvent.click(screen.getByRole('button', { name: /check payments/i }))
  await findHome()
}

beforeAll(setupV4Dom)

describe('AuditApp', () => {
  afterEach(() => {
    cleanup()
    clearEnvironment()
    window.localStorage.clear()
    window.history.pushState({}, '', '/audit')
  })

  it('a bare /audit with no ledger shows the V4 workspace with the way to a first audit', async () => {
    setLocation('/audit')
    render(<AuditApp />)

    expect(navLabels()).toContain('Findings')
    expect(openAuditName()).toBe('No audit yet')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Start your first audit')
    expect(homeHeading()).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /import payments/i })[0]).toBeEnabled()
    expect(screen.getByRole('button', { name: /try the sample ledger/i })).toBeEnabled()
    expect(screen.getByText(`${getDefaultSampleLedger().records.length} payments to ${new Set(getDefaultSampleLedger().records.map((r) => r.vendor)).size} vendors`, { exact: false })).toBeInTheDocument()
    // A guest has no QuickBooks connection to make.
    expect(screen.queryByRole('link', { name: 'Connect QuickBooks' })).not.toBeInTheDocument()

    // Every ledger page says the same; a link to one finding has nothing to open, so it goes Home.
    await go('reports')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Start your first audit')
    await go('findings/not-a-finding')
    await waitFor(() => expect(window.location.hash).toBe('#/home'))
    // Audits works without a ledger, with nothing to add records to.
    await go('audits')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Audits')
    expect(screen.queryByRole('button', { name: /add records/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Sources' })).not.toBeInTheDocument()

    // The import dialog opens over the same V4 page.
    await go('home')
    fireEvent.click(screen.getAllByRole('button', { name: /import payments/i })[0])
    expect(await screen.findByRole('dialog', { name: 'Start an audit' })).toBeInTheDocument()
  })

  it('Settings works before the first audit, without the parts that need one', async () => {
    setLocation('/audit?mode=settings')
    render(<AuditApp />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Account' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Legal' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /try the sample ledger/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /delete this audit/i })).not.toBeInTheDocument()
  })

  it('keeps the sample through a reload of the tab, and lets it go once a real ledger is uploaded', async () => {
    await runSampleFromLaunch()
    expect(openAuditName()).toBe('Sample payment ledger')

    // A reload: the same tab, a bare /audit.
    cleanup()
    setLocation('/audit')
    render(<AuditApp />)
    await findHome()
    expect(openAuditName()).toBe('Sample payment ledger')
    expect(reviewCount()).toBe(openSampleFindings().length)

    // Starting a real audit replaces it, and a reload then shows the real one.
    await go('audits')
    fireEvent.click(screen.getByRole('button', { name: /^start a new audit$/i }))
    const dialog = await screen.findByRole('dialog', { name: 'Start an audit' })
    fireEvent.change(within(dialog).getByLabelText(/upload a csv ledger/i), {
      target: { files: [new File([sampleLedgerCsv], 'ledger.csv', { type: 'text/csv' })] },
    })
    await screen.findByText('ledger.csv')
    fireEvent.click(screen.getByRole('button', { name: /check payments/i }))
    // Wait for the new audit itself (the running screen also hides the sample for a moment).
    await waitFor(() => expect(openAuditName()).toBe('ledger'))
    cleanup()
    setLocation('/audit')
    render(<AuditApp />)
    await findHome()
    expect(openAuditName()).toBe('ledger')
  })

  it('?entry=sample builds the ledger on its CTA and lands on Home with the engine’s real totals', async () => {
    setLocation('/audit?entry=sample')
    render(<AuditApp />)

    // The entry route is a threshold, not a redirect: nothing runs until asked.
    expect(homeHeading()).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /try the sample ledger/i }))
    // V4 stays up while the checks run, and says so.
    expect(screen.getByText('Reading the ledger…')).toBeInTheDocument()
    await findHome()

    const env = sampleEnvironment()
    const findings = env.result.findings
    expect(findings.length).toBe(31)
    // Ledger rows alone are review signals. The only recovery candidates are the sample's scripted cases, every one
    // carrying saved evidence and a simulated request; nothing is ready to request on its own.
    const candidates = findings.filter((f) => f.classification === 'recovery_candidate')
    expect(candidates.length).toBeGreaterThan(0)
    for (const f of candidates) expect(f.evidence && env.caseStates[f.id]?.recoverySimulated).toBeTruthy()
    expect(homeFigure('Ready to request')).toBe(formatCurrency(0))
    expect(homeFigure('Outstanding')).toBe(formatCurrency(sampleOutstanding()))
    expect(reviewCount()).toBe(openSampleFindings().length)
    expect(await findingsFigure('Possible payment errors flagged')).toBe(formatCurrency(sumFlagged(openSampleFindings())))
    await go('audits')
    expect(sectionTableRows('Your audits')).toHaveLength(1)
  })

  it('Findings and Reports show the same flagged-for-review total for the sample', async () => {
    await runSampleFromLaunch()
    const expected = formatCurrency(sumFlagged(openSampleFindings()))
    expect(expected).not.toBe(formatCurrency(0))
    expect(await findingsFigure('Possible payment errors flagged')).toBe(expected)

    await go('reports')
    // Reports' summary is a headline figure: whole dollars.
    await waitFor(() => expect(fact('Open flagged value (USD)')).toBe(headline(sumFlagged(openSampleFindings()))))
    expect(fact('Flagged exposure · Unknown')).toBe('')
  })

  it('offers the workspace’s pages in the sidebar, in order', async () => {
    await runSampleFromLaunch()
    expect(navLabels()).toEqual(['Home', 'Findings', 'Recoveries', 'Insights', 'Ledger'])
  })

  // Found money and returned money are different numbers. The stages are
  // reported side by side and adding them would double-count the same
  // dollars, so their sum must never appear on the screen as a figure.
  it('reports ready to request, outstanding and returned separately and never as one summed total', async () => {
    const { amount } = await openAttestedCase()
    await go('home')
    expect(amount).toBeGreaterThan(0)

    expect(homeFigure('Ready to request')).toBe(formatCurrency(amount))
    expect(homeFigure('Outstanding')).toBe(formatCurrency(0))
    expect(homeFigure('Returned')).toBe(formatCurrency(0))
    expect(document.querySelector('main')!.textContent).not.toContain(formatCurrency(amount * 2))

    await go('reports')
    expect(fact('Potential recovery (USD)')).toBe(headline(amount))
    expect(fact('Recovered')).toBe(headline(0))
  })

  // $0.00 recovered is not an achievement, so it must not wear the accent
  // that belongs to money which actually came back.
  it('$0.00 returned does not wear the returned accent', async () => {
    await openAttestedCase()
    await go('home')
    expect(homeFigure('Returned')).toBe(formatCurrency(0))
    const term = Array.from(document.querySelectorAll('.home .hv-fig .lbl')).find((node) => node.textContent === 'Returned')!
    expect(term.nextElementSibling).not.toHaveClass('returned-ink')
  })

  it('"Start a new audit" opens the import dialog for a new audit, not a merge into the open one', async () => {
    await runSampleFromLaunch()
    await go('audits')
    fireEvent.click(screen.getByRole('button', { name: /^start a new audit$/i }))
    expect(await screen.findByRole('dialog', { name: 'Start an audit' })).toBeInTheDocument()
  })

  it('an old ?case= link opens that case on its V4 route', async () => {
    const { environment, finding } = attestedEnvironment()
    createProject({ name: 'Ledger review', sourceLabel: 'ledger.csv', mode: 'upload', environment })
    setLocation(`/audit?case=${encodeURIComponent(finding.id)}`)
    render(<AuditApp />)
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Evidence' })).toBeInTheDocument())
    expect(window.location.hash).toBe(`#/case/${finding.id}`)
    expect(new URLSearchParams(window.location.search).get('case')).toBeNull()
  })

  it('opening a finding from the Findings list leads to its case, with its records as evidence', async () => {
    await runSampleFromLaunch()
    await go('findings')

    const [topRow] = findingRows()
    const { vendor } = rowFacts(topRow)
    const recordCount = findingOfRow(topRow).relatedRecords.length
    expect(vendor).not.toBe('')
    expect(recordCount).toBeGreaterThan(0)

    const id = await openRow(topRow)
    expect(findingPanel()).toHaveTextContent(vendor)

    await go(`case/${id}`)
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Evidence' })).toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(vendor)
    // Every related record on the finding is shown, one evidence row each.
    expect(tableRows()).toHaveLength(recordCount)
  })

  // §12 — "94% confident" is fake precision a controller cannot act on. Strength
  // is one of three words, and nothing on a case may read as a confidence score.
  it('states evidence strength as a word and never as a confidence percentage', async () => {
    await runSampleFromLaunch()
    await openTopCase()

    const strength = document.querySelector('.wk-strength')
    expect(strength?.textContent).toMatch(/^(Strong|Moderate|Needs review)$/)

    const page = document.body.textContent ?? ''
    expect(page).not.toMatch(/\d\s*%/)
    expect(page).not.toMatch(/confiden/i)
  })

  it('a decision on a case survives a remount and is picked up by Recoveries', async () => {
    const { vendor } = await openAttestedCase()

    await decide('I reviewed this check')
    await waitFor(() => expect(screen.getAllByText('Confirmed').length).toBeGreaterThan(0))

    cleanup()
    render(<AuditApp />)

    await waitFor(() => expect(screen.getAllByText('Confirmed').length).toBeGreaterThan(0))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(vendor)

    await go('recoveries')
    expect(screen.getByRole('rowheader', { name: /^Ready to request/ })).toBeInTheDocument()
    expect(recoveryRows(vendor).length).toBeGreaterThan(0)
  })

  it('walks a case through the whole recovery ladder and moves the money onto Returned', async () => {
    const { value } = await openAttestedCase()

    await decide('I reviewed this check')
    await approveAndSend()
    await recordSettled()

    await go('home')
    expect(homeFigure('Returned')).toBe(value)
    // A settled case has left Outstanding rather than counting twice.
    expect(homeFigure('Outstanding')).toBe(formatCurrency(0))
  })

  it('a recovered case leaves Ready to request and potential recovery, so returned money is not still shown as open', async () => {
    const { value, amount, finding } = await openAttestedCase()
    await go('home')
    const readyBefore = homeFigure('Ready to request')
    await go('reports')
    const potentialBefore = fact('Potential recovery (USD)')
    cleanup()
    await openCase(finding.id)
    await decide('I reviewed this check')
    await approveAndSend()
    await recordSettled()

    await go('home')
    expect(readyBefore).toBe(formatCurrency(amount))
    expect(homeFigure('Ready to request')).toBe(formatCurrency(0))
    expect(homeFigure('Outstanding')).toBe(formatCurrency(0))
    expect(homeFigure('Returned')).toBe(value)
    await go('reports')
    expect(potentialBefore).toBe(headline(amount))
    expect(fact('Potential recovery (USD)')).toBe(headline(0))
  })

  it('dismissing a finding removes it from Flagged for review and from Reports’ findings by check', async () => {
    await runSampleFromLaunch()
    await go('findings')
    const row = findingRows().find((r) => r.getAttribute('aria-label')?.endsWith(', Duplicate payment'))!
    const dismissed = findingOfRow(row)
    expect(dismissed.type).toBe('exact_duplicate')
    await openRow(row)
    const drawer = findingPanel()
    fireEvent.click(within(drawer).getByRole('button', { name: /^Dismiss/ }))
    fireEvent.click(within(drawer).getAllByRole('menuitem')[0])
    await settle()

    await go('home')
    expect(reviewCount()).toBe(openSampleFindings().length - 1)
    expect(await findingsFigure('Possible payment errors flagged')).toBe(formatCurrency(sumFlagged(openSampleFindings().filter((f) => f.id !== dismissed.id))))
    await go('reports')
    // Only the sample's scripted cases still out with vendors count; dismissing a review signal adds or takes nothing.
    expect(fact('Potential recovery (USD)')).toBe(headline(sampleOutstanding()))
    const values = sectionTableRows('By check').map((r) => r.querySelector('td:last-child')?.textContent)
    // Closed cases (the sample's returned duplicate) are no longer open findings by check.
    const env = sampleEnvironment()
    const closed = (f: Finding) => ['recovered', 'not_recovered'].includes(env.caseStates[f.id]?.recoveryStage ?? '')
    const dupTotal = sumImpact(sampleFindings().filter((f) => f.type === 'exact_duplicate' && !closed(f))) - dismissed.dollarImpact
    expect(values).toContain(formatCurrency(dupTotal))
  })

  it('a decision can be changed until a request is sent, and an outcome can be reopened after', async () => {
    const { vendor } = await openAttestedCase()

    // wrong click: dismissed → change decision → confirm instead
    await decide('Not an issue')
    fireEvent.click(await screen.findByRole('button', { name: 'Change decision' }))
    expect(await screen.findByRole('group', { name: 'Review this finding' })).toBeInTheDocument()
    await decide('I reviewed this check')
    await approveAndSend()
    // once sent, the decision is locked
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Change decision' })).not.toBeInTheDocument())

    // wrong outcome: closed without recovery → reopen → money came back
    await closeRequest('Vendor disputed the claim')
    await waitFor(() => expect(screen.getAllByText('Closed, no money back').length).toBeGreaterThan(0))
    await go('home')
    expect(homeFigure('Returned')).toBe(formatCurrency(0))
    await go('recoveries')
    fireEvent.click(recoveryRows(vendor)[0])
    await settle()
    fireEvent.click(await screen.findByRole('button', { name: 'Reopen case' }))
    // The money is recorded on the full case, which the recovery links to.
    await go(screen.getByRole('link', { name: 'Open the full case' }).getAttribute('href')!.replace(/^#\//, ''))
    await recordSettled()
    await go('home')
    expect(homeFigure('Returned')).not.toBe(formatCurrency(0))
    expect(homeFigure('Outstanding')).toBe(formatCurrency(0))
  })

  it('records a partial recovery: Home, Reports, Recoveries and the case summary all show what actually came back', async () => {
    const { value, vendor, amount: impact } = await openAttestedCase()
    await decide('I reviewed this check')

    // the request panel drafts a letter from the case and lets us pick the method
    const panel = await screen.findByTestId('recovery-request')
    const subject = () => (within(panel).getByLabelText('Subject') as HTMLInputElement).value
    const message = () => (within(panel).getByLabelText('Message') as HTMLTextAreaElement).value
    // The letter follows the method picked, whatever Reclaim suggested first.
    fireEvent.change(within(panel).getByLabelText('Ask for'), { target: { value: 'refund' } })
    await waitFor(() => expect(subject()).toContain('Request for refund'))
    fireEvent.change(within(panel).getByLabelText('Ask for'), { target: { value: 'credit' } })
    await waitFor(() => expect(subject()).toContain('Request for credit'))
    expect(message()).toContain(formatCurrency(impact))
    const progress = await approveAndSend()
    fireEvent.click(within(progress).getByRole('tab', { name: 'Record money back' }))
    expect(within(progress).getByLabelText('Came back as')).toHaveValue('credit')

    // record 40% of it as an applied credit, with a reference
    const partial = Math.round(impact * 0.4 * 100) / 100
    await recordSettled(partial, 'credit')

    expect(fact('Flagged value')).toBe(value)
    expect(fact('Requested')).toBe(value)
    expect(fact('Return recorded by customer')).toBe(formatCurrency(partial))
    expect(fact('Still outstanding')).toBe(formatCurrency(impact - partial))
    expect(fact('Method')).toBe('Account credit')
    const history = screen.getByTestId('case-history')
    expect(history).toHaveTextContent('Confirmed as real')
    expect(history).toHaveTextContent('Customer approved recovery outreach')
    expect(history).toHaveTextContent('Recovery request sent')
    expect(history).toHaveTextContent(`Money received recorded · ${formatCurrency(partial)} · Account credit`)
    expect(history).toHaveTextContent('CM-42')
    expect(history).toHaveTextContent('Guest session')

    // Part came back; the rest is still out with the vendor. Neither is counted twice.
    await go('home')
    expect(homeFigure('Returned')).toBe(formatCurrency(partial))
    expect(homeFigure('Outstanding')).toBe(formatCurrency(impact - partial))
    expect(homeFigure('Ready to request')).toBe(formatCurrency(0))
    // Home's Next actions lists the recovery with what is still out with the vendor (the rest is in the figures above).
    const next = Array.from(document.querySelectorAll<HTMLElement>('.home .hv-acts a')).find((a) => a.textContent?.includes(vendor))!
    expect(next).toHaveTextContent('Partly returned')
    expect(next).toHaveTextContent(formatCurrency(impact - partial))
    await go('reports')
    expect(fact('Recovered')).toBe(headline(partial))
    expect(fact('Potential recovery (USD)')).toBe(headline(impact - partial))
    await go('recoveries')
    const [row] = recoveryRows(vendor)
    expect(row).toHaveTextContent('Partly returned')
  })

  it('rejects an invalid recovered amount and records nothing', async () => {
    await openAttestedCase()
    await decide('I reviewed this check')
    const progress = await approveAndSend()
    fireEvent.click(within(progress).getByRole('tab', { name: 'Record money back' }))
    fireEvent.change(within(progress).getByLabelText('Settlement reference'), { target: { value: 'ACH-1' } })
    const amount = within(progress).getByLabelText('Amount settled')
    for (const bad of ['', '-1', 'abc', '999999999']) {
      fireEvent.change(amount, { target: { value: bad } })
      fireEvent.click(within(progress).getByRole('button', { name: 'Record settled value' }))
      expect(within(progress).getByRole('alert')).toBeInTheDocument()
      expect(screen.queryByTestId('case-history')).not.toHaveTextContent('Money received recorded')
    }
    // Nothing arrived, so the case shows no recorded-return row rather than a dash.
    expect(fact('Return recorded by customer')).toBe('')
    await go('home')
    expect(homeFigure('Returned')).toBe(formatCurrency(0))
  })

  it('a partial recovery survives a full reload and re-login', async () => {
    await openAttestedCase()
    await decide('I reviewed this check')
    await approveAndSend()
    await recordSettled(12.34)

    cleanup()
    render(<AuditApp />)
    await waitFor(() => expect(fact('Return recorded by customer')).toBe(formatCurrency(12.34)))
    expect(screen.getByTestId('case-history')).toHaveTextContent('Money received recorded')
    await go('home')
    expect(homeFigure('Returned')).toBe(formatCurrency(12.34))
  })

  it('requires an explicit prior-knowledge disclosure before approving vendor outreach', async () => {
    await openAttestedCase()
    await decide('I reviewed this check')
    const panel = await screen.findByTestId('recovery-request')
    expect(within(panel).getByRole('button', { name: 'Approve recovery request' })).toBeDisabled()
    fireEvent.change(within(panel).getByLabelText('Vendor email'), { target: { value: 'billing@supplier.test' } })
    fireEvent.click(within(panel).getByLabelText('I confirmed this supplier billing address'))
    fireEvent.click(within(panel).getByLabelText('Yes, we already knew'))
    expect(within(panel).getByRole('button', { name: 'Approve recovery request' })).toBeDisabled()
    fireEvent.change(within(panel).getByLabelText('How did your team know?'), { target: { value: 'AP flagged it in August' } })
    expect(within(panel).getByRole('button', { name: 'Approve recovery request' })).toBeEnabled()
    fireEvent.click(within(panel).getByRole('button', { name: 'Approve recovery request' }))
    expect(within(panel).getByRole('button', { name: 'Approved for outreach' })).toBeInTheDocument()
    fireEvent.change(within(panel).getByLabelText('How did your team know?'), { target: { value: 'AP flagged it before the CSV import' } })
    expect(within(panel).getByRole('button', { name: 'Mark request sent' })).toBeDisabled()
    fireEvent.click(within(panel).getByRole('button', { name: 'Approve recovery request' }))
    expect(within(panel).getByRole('button', { name: 'Mark request sent' })).toBeEnabled()
  })

  it('approves and sends in one step, and the history still shows the approval before the send', async () => {
    await openAttestedCase()
    await decide('I reviewed this check')
    const panel = await screen.findByTestId('recovery-request')
    expect(within(panel).getByRole('button', { name: 'Approve and mark sent' })).toBeDisabled()
    fireEvent.change(within(panel).getByLabelText('Vendor email'), { target: { value: 'billing@supplier.test' } })
    fireEvent.click(within(panel).getByLabelText('I confirmed this supplier billing address'))
    fireEvent.click(within(panel).getByLabelText('No, Reclaim surfaced it'))
    fireEvent.click(within(panel).getByRole('button', { name: 'Approve and mark sent' }))
    await screen.findByTestId('recovery-progress')
    const text = screen.getByTestId('case-history').textContent ?? ''
    expect(text.indexOf('Customer approved recovery outreach')).toBeGreaterThan(-1)
    expect(text.indexOf('Customer approved recovery outreach')).toBeLessThan(text.indexOf('Recovery request sent'))
    expect(fact('Status')).toBe('Waiting on vendor')
  })

  it('reopens a closed remainder without removing its settled return from Home', async () => {
    const { amount: impact } = await openAttestedCase()
    await decide('I reviewed this check')
    await approveAndSend()
    await recordSettled(20)
    await closeRequest('Vendor declined the rest')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Reopen remaining balance' })).toBeInTheDocument())
    fireEvent.click(screen.getByRole('button', { name: 'Reopen remaining balance' }))
    expect(fact('Return recorded by customer')).toBe(formatCurrency(20))
    expect(fact('Still outstanding')).toBe(formatCurrency(impact - 20))
    expect(screen.getByTestId('case-history')).toHaveTextContent('Remaining balance reopened')
    await go('home')
    expect(homeFigure('Returned')).toBe(formatCurrency(20))
    expect(homeFigure('Outstanding')).toBe(formatCurrency(impact - 20))
  })

  it('does not invent an amount or record a settlement on an older request with no saved amount', async () => {
    const { environment, finding } = attestedEnvironment()
    const legacy = setCaseState(environment, finding.id, markRecoveryRequested(confirmCase(null)))
    createProject({ name: 'Legacy ledger', sourceLabel: 'ledger.csv', mode: 'upload', environment: legacy })
    setLocation('/audit')
    render(<AuditApp />)
    await findHome()
    await go('recoveries')
    fireEvent.click(recoveryRows(finding.vendor)[0])
    await settle()
    const full = await screen.findByRole('link', { name: 'Open the full case' })
    await go(full.getAttribute('href')!.replace(/^#\//, ''))
    await waitFor(() => expect(fact('Requested amount')).toMatch(/Missing from legacy case/))
    expect(fact('Return recorded by customer')).toBe('')
  })

  it('copies and downloads the recovery request without sending anything', async () => {
    await openAttestedCase()
    await decide('I reviewed this check')
    const panel = await screen.findByTestId('recovery-request')
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    fireEvent.click(within(panel).getByRole('button', { name: 'Copy draft' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1))
    expect(writeText.mock.calls[0][0]).toContain('Subject: ')
    expect(writeText.mock.calls[0][0]).toContain('Best regards')

    const createObjectURL = vi.fn().mockReturnValue('blob:x')
    const revokeObjectURL = vi.fn()
    Object.defineProperty(URL, 'createObjectURL', { value: createObjectURL, configurable: true })
    Object.defineProperty(URL, 'revokeObjectURL', { value: revokeObjectURL, configurable: true })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    fireEvent.click(within(panel).getByRole('button', { name: 'Download' }))
    expect(createObjectURL).toHaveBeenCalledTimes(1)
    expect(click).toHaveBeenCalledTimes(1)
    click.mockRestore()
    // nothing was "sent": still awaiting approval, nothing in recovery
    expect(fact('Status')).toBe('Awaiting approval')
    expect(screen.getByTestId('case-history')).not.toHaveTextContent('Recovery request sent')
  })

  it('an edited letter is kept on the case, and "Draft with AI" degrades gracefully when the server has no key', async () => {
    await openAttestedCase()
    await decide('I reviewed this check')
    const panel = await screen.findByTestId('recovery-request')
    fireEvent.change(within(panel).getByLabelText('Message'), { target: { value: 'Hand-written request.' } })
    // AI drafting needs the customer's authorization for this exact request first.
    expect(within(panel).getByRole('button', { name: 'Draft with AI' })).toBeDisabled()
    fireEvent.change(within(panel).getByLabelText('Vendor email'), { target: { value: 'billing@supplier.test' } })
    fireEvent.click(within(panel).getByLabelText('I confirmed this supplier billing address'))
    fireEvent.click(within(panel).getByLabelText('No, Reclaim surfaced it'))
    fireEvent.click(within(panel).getByRole('button', { name: 'Approve recovery request' }))
    await waitFor(() => expect(within(panel).getByRole('button', { name: 'Draft with AI' })).toBeEnabled())
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 503 }))
    fireEvent.click(within(panel).getByRole('button', { name: 'Draft with AI' }))
    await waitFor(() => expect(within(panel).getByRole('status')).toHaveTextContent('not configured'))
    expect(fetchMock).toHaveBeenCalledWith('/api/ai/draft', expect.objectContaining({ method: 'POST' }))
    const sent = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string)
    expect(Object.keys(sent).sort()).toEqual(
      ['amountFlagged', 'amountRequested', 'evidenceStrength', 'explanation', 'findingId', 'findingTitle', 'findingType', 'method', 'projectId', 'recoveryStage', 'rows', 'sender', 'userContext', 'vendor'].sort()
    )
    expect(sent.rows.every((row: Record<string, unknown>) => !('bankAccountLast4' in row))).toBe(true)
    fetchMock.mockRestore()
    expect(within(panel).getByLabelText('Message')).toHaveValue('Hand-written request.')
    fireEvent.click(within(panel).getByRole('button', { name: 'Mark request sent' }))
    await screen.findByTestId('recovery-progress')
    cleanup()
    render(<AuditApp />)
    await waitFor(() => expect(fact('Status')).toBe('Waiting on vendor'))
  })

  it('"Draft with AI" shows what is sent before AI runs, turns AI on, and drafts after "Allow once"', async () => {
    await openAttestedCase()
    await decide('I reviewed this check')
    const panel = await screen.findByTestId('recovery-request')
    fireEvent.change(within(panel).getByLabelText('Vendor email'), { target: { value: 'billing@supplier.test' } })
    fireEvent.click(within(panel).getByLabelText('I confirmed this supplier billing address'))
    fireEvent.click(within(panel).getByLabelText('No, Reclaim surfaced it'))
    fireEvent.click(within(panel).getByRole('button', { name: 'Approve recovery request' }))
    await waitFor(() => expect(within(panel).getByRole('button', { name: 'Draft with AI' })).toBeEnabled())
    let drafts = 0
    const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const path = String(url)
      if (path === '/api/ai/draft') return ++drafts === 1 ? json(409, { code: 'ai_consent_required', message: 'Review what this task sends and give consent first.' }) : json(200, { subject: 'AI subject', body: 'AI-written letter.' })
      if (path.endsWith('/preview')) return json(200, { task: 'draft_recovery_request', purpose: 'p', packetHash: 'a'.repeat(64), packet: { supplier: '[[SUPPLIER]]', amountRequested: 6800 }, provider: 'anthropic', model: 'claude-sonnet-5-5', policy: { mode: 'off', version: 1 } })
      if (path === '/api/ai/policy') return json(200, { policy: { mode: 'on_demand', version: 2 } })
      if (path.endsWith('/consent')) return json(201, { consent: { id: 'c1' } })
      return json(404, {})
    })
    fireEvent.click(within(panel).getByRole('button', { name: 'Draft with AI' }))
    const sheet = await screen.findByTestId('ai-consent')
    expect(sheet).toHaveTextContent('Before AI runs')
    await waitFor(() => expect(sheet).toHaveTextContent('Hidden before sending: vendor name'))
    expect(sheet).toHaveTextContent('AI is off for this account')
    fireEvent.click(within(sheet).getByRole('button', { name: 'Allow once' }))
    await waitFor(() => expect(within(panel).getByLabelText('Message')).toHaveValue('AI-written letter.'))
    const calls = fetchMock.mock.calls.map(([u, init]) => [String(u), (init as RequestInit | undefined)?.method ?? 'GET', (init as RequestInit | undefined)?.body])
    expect(calls.find(([u, m]) => u === '/api/ai/policy' && m === 'PUT')?.[2]).toBe(JSON.stringify({ mode: 'on_demand', acknowledged: true }))
    expect(JSON.parse(calls.find(([u]) => String(u).endsWith('/consent'))?.[2] as string)).toMatchObject({ scope: 'packet', packetHash: 'a'.repeat(64) })
    expect(drafts).toBe(2)
    fetchMock.mockRestore()
  })

  it('dismissing through the dialog keeps the structured reason and the note', async () => {
    seedPersistedLedger()
    setLocation('/audit')
    render(<AuditApp />)
    await findHome()
    await openTopCase()
    fireEvent.click(await screen.findByRole('button', { name: /^Not an issue/ }))
    const dialog = await screen.findByTestId('decision-dialog')
    fireEvent.click(within(dialog).getByLabelText(/^Not an issue/))
    fireEvent.change(within(dialog).getByLabelText('Why is it expected?'), { target: { value: 'known_vendor_exception' } })
    fireEvent.change(within(dialog).getByLabelText('Note (optional)'), { target: { value: 'Agreed split with vendor' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save decision' }))
    await waitFor(() => expect(screen.getAllByText('Expected').length).toBeGreaterThan(0))
    const stored = JSON.parse(window.localStorage.getItem(Object.keys(window.localStorage).find((k) => k.startsWith('reclaim.project.v1.'))!)!)
    const state = Object.values(stored.environment.caseStates)[0] as { decision: string; dismissalTag: string; reason: string; history: Array<{ note: string }> }
    expect(state).toMatchObject({ decision: 'expected', dismissalTag: 'known_vendor_exception', reason: 'Agreed split with vendor' })
    expect(state.history[0].note).toBe('Agreed split with vendor')
  })

  it('⌘K opens search from anywhere, and / opens Ask Reclaim but not while typing in a field', async () => {
    await runSampleFromLaunch()
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    const search = await screen.findByRole('dialog', { name: 'Search' })
    // Typing "/" into the search field is text, not a shortcut.
    fireEvent.keyDown(within(search).getByRole('textbox'), { key: '/' })
    expect(screen.queryByRole('complementary', { name: 'Ask Reclaim' })).not.toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(search).not.toBeInTheDocument())

    fireEvent.keyDown(window, { key: '/' })
    expect(await screen.findByRole('complementary', { name: 'Ask Reclaim' })).toBeInTheDocument()
  })

  it('renders each workspace page without crashing', async () => {
    await runSampleFromLaunch()

    const pages: Array<[string, RegExp]> = [
      ['home', /^Payment review/],
      ['findings', /^Findings$/],
      ['recoveries', /^Recoveries$/],
      ['approvals', /^Recoveries$/], // Approvals is a tab inside Recoveries: the section title is the page's h1
      ['vendors', /^Vendors$/],
      ['payments', /^Payments$/],
      ['insights', /^Insights$/],
      ['audits', /^Audits$/],
      ['reports', /^Reports$/],
      ['plans', /^Plans$/],
      ['settings', /^Account$/],
    ]

    for (const [path, heading] of pages) {
      await go(path)
      expect(screen.getAllByRole('heading', { level: 1 }).some((h) => heading.test(h.textContent ?? ''))).toBe(true)
      expect(window.location.hash).toBe(`#/${path}`)
    }
  })

  it('reloading with no query string restores the ledger from persistence instead of showing Launch again', async () => {
    await importLedgerFromLaunch()
    cleanup()

    setLocation('/audit')
    render(<AuditApp />)

    await findHome()
    expect(screen.queryByRole('button', { name: /try the sample ledger/i })).not.toBeInTheDocument()
  })

  it('a persisted audit is listed on the Audits page as the open one', async () => {
    await importLedgerFromLaunch()
    await go('audits')

    const [row] = sectionTableRows('Your audits')
    expect(row).toHaveAttribute('aria-current', 'true')
    expect(row.querySelector('.lv-name')?.textContent).toContain('ledger')
    expect(within(row).getByText('Open')).toBeInTheDocument()
    expect(fact('Payment records')).toBe(String(getSampleLedger().records.length))
  })

  it('drops a stale case id from the URL instead of dead-ending on it', async () => {
    seedPersistedLedger()
    setLocation('/audit?case=not-a-real-id')
    render(<AuditApp />)

    await waitFor(() => expect(window.location.search).not.toContain('case='))
    await findHome()
  })

  it('rapid repeated clicks on "Try the sample ledger" do not duplicate or corrupt the ledger', async () => {
    setLocation('/audit')
    render(<AuditApp />)

    const cta = screen.getByRole('button', { name: /try the sample ledger/i })
    fireEvent.click(cta)
    fireEvent.click(cta)
    fireEvent.click(cta)

    await findHome()

    const findings = openSampleFindings()
    expect(homeFigure('Ready to request')).toBe(formatCurrency(0))
    expect(reviewCount()).toBe(findings.length)
    expect(await findingsFigure('Possible payment errors flagged')).toBe(formatCurrency(sumFlagged(findings)))

    // One import, not three: the record count is the sample's, not a multiple.
    await go('audits')
    expect(fact('Payment records')).toBe(String(getDefaultSampleLedger().records.length))
    // The sample is a demo session and must not leave a project behind.
    expect(window.localStorage.getItem('reclaim.projects.index.v1')).toBeNull()
  })

  // A vendor that came through clean is a result too. Hiding it would flatter
  // the findings and make this screen disagree with its own vendor count.
  it('the Reports page lists every vendor in the ledger, clean ones included', async () => {
    await runSampleFromLaunch()

    const vendorsInLedger = new Set(getDefaultSampleLedger().records.map((record) => record.vendor)).size

    await go('reports')
    const rows = sectionTableRows('Every vendor checked')
    expect(rows).toHaveLength(vendorsInLedger)
    expect(fact('Vendors')).toBe(String(vendorsInLedger))

    const cleanRows = rows.filter((row) => row.querySelectorAll('td')[1]?.textContent === '—')
    expect(cleanRows.length).toBeGreaterThan(0)
    expect(screen.getAllByText('Nothing flagged')).toHaveLength(cleanRows.length)
    expect(screen.getByText(`${cleanRows.length} of ${rows.length} came back clean`)).toBeInTheDocument()
  })

  // Coverage is a claim about what the loaded columns can actually support, so
  // it is stated as "N of 8" rather than implying a full audit ran regardless.
  it('the Audits page reports how many of the eight checks the loaded columns support', async () => {
    await runSampleFromLaunch()
    await go('audits')

    const parsed = getDefaultSampleLedger()
    const readiness = assessRecordReadiness(parsed.records, parsed.skippedCount, parsed.detectedColumns)
    expect(readiness.totalCheckCount).toBe(8)
    expect(screen.getByText(`${readiness.availableCheckCount} of 8 checks`)).toBeInTheDocument()
    expect(fact('Payment records')).toBe(String(parsed.records.length))
    expect(fact('Vendors')).toBe(String(new Set(parsed.records.map((record) => record.vendor)).size))
  })
})

describe('appearance', () => {
  it('Settings offers Light / System / Dark, applies the choice to the page, and remembers it', async () => {
    await runSampleFromLaunch()
    await go('settings')
    const theme = await screen.findByLabelText('Theme')
    expect(within(theme).getAllByRole('option').map((o) => o.textContent)).toEqual(['System', 'Light', 'Dark'])
    fireEvent.change(theme, { target: { value: 'light' } })
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'))
    expect(window.localStorage.getItem('reclaim.theme.v1')).toBe('light')
    fireEvent.change(screen.getByLabelText('Theme'), { target: { value: 'dark' } })
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('dark'))
    expect(window.localStorage.getItem('reclaim.theme.v1')).toBe('dark')
  })
})

describe('non-claim findings in the recovery flow', () => {
  it('a bank-account change can be confirmed and closed, but never recorded as money coming back', async () => {
    await runSampleFromLaunch()
    // The sample's own scripted cases have already returned some money; closing this review must add nothing to it.
    const returnedBefore = homeFigure('Returned')
    await go('findings')
    const row = findingRows().find((r) => r.getAttribute('aria-label')?.endsWith(', Bank details changed'))!
    const id = await openRow(row)
    await go(`case/${id}`)
    await decide('I reviewed this check')
    fireEvent.click(await screen.findByRole('button', { name: 'Mark as filed' }))
    expect(await screen.findByRole('button', { name: 'Close internal review' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Money came back' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close internal review' }))
    await go('home')
    expect(homeFigure('Returned')).toBe(returnedBefore)
  })
})

// The pitch demo's path: confirm in the Findings panel first, then add evidence on the full case.
describe('the recovery demo, confirmed before evidence', () => {
  afterEach(() => {
    cleanup()
    clearEnvironment()
    window.localStorage.clear()
    window.sessionStorage.clear()
    window.history.pushState({}, '', '/audit')
  })

  /** Opens the sample's one finding in the Findings panel on `tab`, finishes its checks and confirms it. */
  async function confirmFrom(tab: 'review' | 'all') {
    setLocation('/audit?sample=recovery')
    render(<AuditApp />)
    await findHome()
    await go(tab === 'all' ? 'findings?tab=all' : 'findings')
    const id = await openRow(await waitFor(() => { const [row] = findingRows(); expect(row).toBeTruthy(); return row }))
    const panel = await screen.findByRole('dialog', { name: /^Review: / })
    for (const box of within(panel).getAllByRole('checkbox')) if (!(box as HTMLInputElement).checked) fireEvent.click(box)
    fireEvent.click(within(panel).getByRole('button', { name: 'Confirm' }))
    await settle()
    return id
  }

  for (const tab of ['review', 'all'] as const) {
    it(`confirming from ${tab === 'review' ? 'To review' : 'All'} keeps the finding open on its next step`, async () => {
      const id = await confirmFrom(tab)
      expect(openFindingId()).toBe(id)
      expect(await screen.findByRole('link', { name: 'Add evidence to start a recovery' })).toHaveAttribute('href', `#/case/${id}`)
      expect(document.body.textContent).not.toMatch(/next check runs|syncs at/i)
    })
  }

  // What the sample's evidence supports: the bill less the return already recorded, to its supplier record's address.
  const evidence = getRecoverySampleEvidence({ type: 'exact_duplicate', relatedRecords: [{ invoiceNumber: 'SAMPLE-4280' }] } as Finding)!
  const supported = (evidence.obligation!.amountMinor - (evidence.priorReturns ?? []).reduce((sum, r) => sum + r.amountMinor, 0)) / 100

  /** Confirms from To review, follows the next step to the case and saves the sample's evidence there. */
  async function confirmAndSaveEvidence() {
    const id = await confirmFrom('review')
    fireEvent.click(await screen.findByRole('link', { name: 'Add evidence to start a recovery' }))
    await go(`case/${id}`)
    const who = await screen.findByLabelText('Person confirming these facts')
    if (!(who as HTMLInputElement).value) fireEvent.change(who, { target: { value: 'Demo presenter' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save evidence' }))
    // The vendor request replaces the internal note once the evidence passes.
    await screen.findByLabelText('Amount to request')
    return id
  }

  it('fills the request from the evidence as soon as it is saved on the case page', async () => {
    await confirmAndSaveEvidence()
    const request = screen.getByTestId('recovery-request')
    expect(within(request).getByLabelText('Amount to request')).toHaveValue(supported.toFixed(2))
    expect(within(request).getByText(`The evidence supports up to ${formatCurrency(supported)}.`)).toBeInTheDocument()
    expect(within(request).getByLabelText('Vendor email')).toHaveValue(evidence.supplier!.contact!.email)
    expect(within(request).queryByText('Enter the amount to request.')).not.toBeInTheDocument()
  })

  it('fills the recovery progress bar with the share returned, after a partial return', async () => {
    await confirmAndSaveEvidence()
    // Approve with the evidence's own address, then the sample's simulated send (no mail leaves the browser).
    const panel = screen.getByTestId('recovery-request')
    fireEvent.click(within(panel).getByLabelText('I confirmed this supplier billing address'))
    fireEvent.click(within(panel).getByLabelText('No, Reclaim surfaced it'))
    fireEvent.click(within(panel).getByRole('button', { name: 'Approve recovery request' }))
    await waitFor(() => expect(within(panel).getByRole('button', { name: 'Simulate sending request' })).toBeEnabled())
    fireEvent.click(within(panel).getByRole('button', { name: 'Simulate sending request' }))
    await screen.findByTestId('recovery-progress')
    const back = Math.round(supported * 0.46 * 100) / 100
    await recordSettled(back)
    await go('recoveries')
    fireEvent.click(screen.getAllByRole('row', { name: /^Example Supply Co\., / })[0])
    await settle()
    const bar = await screen.findByRole('progressbar', { name: 'Returned of the amount requested' })
    const pct = Math.round((100 * Math.round(back * 100)) / Math.round(supported * 100))
    const said = `${pct}% returned · ${formatCurrency(back)} returned · ${formatCurrency(supported - back)} outstanding`
    expect(bar).toHaveAttribute('aria-valuenow', String(pct))
    expect(bar).toHaveAttribute('aria-valuetext', said)
    expect((bar.firstElementChild as HTMLElement).style.width).toBe(`${pct}%`)
    expect(bar.parentElement).toHaveTextContent(said)
    await go('home')
    expect(homeFigure('Returned')).toBe(formatCurrency(back))
    expect(homeFigure('Outstanding')).toBe(formatCurrency(supported - back))
  }, 20_000)

  it('Ask: the demo questions are one click, answered from the current audit, and listed once each under Recent chats', async () => {
    resetAsked()
    setLocation('/audit?sample=recovery')
    render(<AuditApp />)
    await findHome()
    await go('ask')
    expect(screen.queryByRole('navigation', { name: 'Recent chats' })).not.toBeInTheDocument()
    fireEvent.click(await screen.findByRole('button', { name: 'Which invoices look like duplicates?' }))
    await settle()
    expect(await screen.findByText(/^From the current audit · checked /)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sources/ })).toBeInTheDocument()
    await go('ask')
    fireEvent.click(await screen.findByRole('button', { name: 'Which invoices look like duplicates?' }))
    await settle()
    await go('ask')
    fireEvent.click(await screen.findByRole('button', { name: 'How much is still outstanding?' }))
    await settle()
    await go('ask')
    const recents = await screen.findByRole('navigation', { name: 'Recent chats' })
    expect(within(recents).getAllByRole('link').map((a) => a.querySelector('.rt')?.textContent)).toEqual(['Still outstanding', 'Possible duplicate payments'])
    // An answer is plain text: no markdown markers leak into it.
    await go(within(recents).getByRole('link', { name: /Possible duplicate payments/ }).getAttribute('href')!.slice(2))
    expect(document.querySelector('.v4-ask .prose')?.textContent).not.toMatch(/\*\*|__|^#|```/m)
  }, 20_000)

  it('Messages: a simulated send, one simulated vendor reply that moves no money, and the calendar pauses', async () => {
    const id = await confirmAndSaveEvidence()
    // Confirmed with evidence, but nothing sent: no conversation and nothing to follow up.
    await go('inbox')
    expect(await screen.findByText(/No messages yet/)).toBeInTheDocument()
    await go('inbox?tab=calendar')
    expect(await screen.findByText(/Nothing to follow up/)).toBeInTheDocument()

    await go(`case/${id}`)
    const panel = await screen.findByTestId('recovery-request')
    fireEvent.click(within(panel).getByLabelText('I confirmed this supplier billing address'))
    fireEvent.click(within(panel).getByLabelText('No, Reclaim surfaced it'))
    fireEvent.click(within(panel).getByRole('button', { name: 'Approve recovery request' }))
    await waitFor(() => expect(within(panel).getByRole('button', { name: 'Simulate sending request' })).toBeEnabled())
    fireEvent.click(within(panel).getByRole('button', { name: 'Simulate sending request' }))
    await screen.findByTestId('recovery-progress')

    await go('inbox?tab=calendar')
    expect(await screen.findByText('Suggested follow-up · 7 days after the last message')).toBeInTheDocument()

    await go('inbox')
    const thread = await screen.findByRole('region', { name: 'Conversation with Example Supply Co.' })
    expect(within(thread).getByText('Simulated')).toBeInTheDocument()
    expect(within(thread).getByText(/a simulated send, nothing reached the vendor/)).toBeInTheDocument()
    fireEvent.click(within(thread).getByRole('button', { name: 'Simulate vendor reply' }))
    expect(await within(thread).findByText(/We received your request and are checking the invoice\./)).toBeInTheDocument()
    // Once only, and the case is still with the vendor with nothing returned.
    expect(within(thread).queryByRole('button', { name: 'Simulate vendor reply' })).not.toBeInTheDocument()
    expect(within(thread).getAllByText('Received')).toHaveLength(1)
    expect(within(thread).getByText('With vendor')).toBeInTheDocument()
    await go('home')
    expect(homeFigure('Returned')).toBe(formatCurrency(0))

    await go('inbox?tab=calendar')
    expect(await screen.findByText(/^Paused · the vendor replied/)).toBeInTheDocument()
    expect(screen.queryByText(/^Suggested follow-up ·/)).not.toBeInTheDocument()
  }, 20_000)
})

describe('correcting an upload', () => {
  const upload = async (name: string, text: string) => {
    fireEvent.change(await screen.findByLabelText(/upload a csv ledger/i), { target: { files: [new File([text], name, { type: 'text/csv' })] } })
  }

  it('a file can be taken back out and uploaded again, and a repeat row is said out loud', async () => {
    window.history.pushState({}, '', '/audit?entry=upload')
    render(<AuditApp />)
    const header = 'vendor,invoice_number,payment_date,amount_paid'
    await upload('first.csv', `${header}\nAcme,INV-1,2025-01-10,500\nSolo,S-1,2025-01-11,5`)
    fireEvent.click(await screen.findByRole('button', { name: 'Check payments' }))
    await screen.findAllByText(/2 payments/)
    await go('audits')
    fireEvent.click(await screen.findByRole('button', { name: 'Add records to this audit' }))
    await upload('second.csv', `${header}\nAcme,INV-1,2025-01-10,500\nAcme,INV-1,2025-01-20,500`)
    fireEvent.click(await screen.findByRole('button', { name: 'Add to audit' }))
    expect(await screen.findByText(/1 row was already in this audit and not added again/)).toBeInTheDocument()
    await go('audits')
    fireEvent.click(await screen.findByRole('button', { name: 'Remove second.csv from this audit' }))
    fireEvent.click(screen.getByRole('button', { name: 'Remove this file' }))
    expect(await screen.findByText('Removed “second.csv”: 1 of its payments are out of this audit.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Remove second.csv from this audit' })).not.toBeInTheDocument()
    expect(listProjects()[0]).toMatchObject({ recordCount: 2, sourceLabel: 'first.csv' })
  })

  it('an audit left with no payments still opens and takes a new file', async () => {
    window.history.pushState({}, '', '/audit?entry=upload')
    render(<AuditApp />)
    const header = 'vendor,invoice_number,payment_date,amount_paid'
    await upload('only.csv', `${header}\nAcme,INV-1,2025-01-10,500`)
    fireEvent.click(await screen.findByRole('button', { name: 'Check payments' }))
    await screen.findAllByText(/1 payments?/)
    await go('audits')
    fireEvent.click(await screen.findByRole('button', { name: 'Remove only.csv from this audit' }))
    fireEvent.click(screen.getByRole('button', { name: 'Remove this file' }))
    await screen.findByText(/Removed “only.csv”/)
    for (const page of ['home', 'findings', 'recoveries', 'vendors', 'payments', 'reports', 'audits']) await go(page)
    fireEvent.click(await screen.findByRole('button', { name: 'Add records to this audit' }))
    await upload('only.csv', `${header}\nAcme,INV-1,2025-01-10,500`)
    fireEvent.click(await screen.findByRole('button', { name: 'Add to audit' }))
    await waitFor(() => expect(listProjects()[0].recordCount).toBe(1))
  })
})
