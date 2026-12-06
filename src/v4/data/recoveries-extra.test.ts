import { describe, expect, it, vi } from 'vitest'
import { parseCsv } from '@/lib/csv'
import { detectFindings } from '@/lib/detection'
import { attestDuplicate } from '@/recovery/testEvidence'
import type { ApprovalRequest, CaseState } from '@/ledger/caseState'
import { decisionFor, threadOf, turn, type CaseProps } from './recoveries-extra'
import { setLive, type LiveData, type Recovery } from './sample'
import { approvalRows } from '../screens/recoveryStore'

const DAY = 864e5
const at = (d: string) => new Date(`${d}T10:00:00`).getTime()
const base: CaseState = { decision: 'confirmed', reason: null, decidedAt: 1, recoveryStage: 'confirmed' }

describe('threadOf', () => {
  it('lists only what the case recorded, oldest first', () => {
    const s: CaseState = {
      ...base, recoveryStage: 'requested', recoverySubject: 'Duplicate payment', recoveryDraft: 'Hello.\n\nPlease refund.', recoveryEvidenceAttachment: 'x',
      recoveryRequestedAt: at('2025-03-01'),
      recoverySentEmail: { channel: 'gmail', messageId: 'm1', from: 'me@example.com', to: 'ap@vendor.test', cc: [], sentAt: at('2025-03-01') },
      recoveryFollowUps: [{ channel: 'gmail', messageId: 'm2', from: 'me@example.com', to: 'ap@vendor.test', cc: [], sentAt: at('2025-03-09') }],
      vendorUpdates: [{ at: at('2025-03-05'), status: 'promised', note: 'Refund next week', amount: 120 }],
      recoverySettlements: [{ amount: 120, method: 'refund', source: 'bank', reference: 'BNK-1', settledAt: at('2025-03-12'), reversal: { reason: 'bounced', at: at('2025-03-14'), reference: 'R', recordedAt: at('2025-03-14') } }],
    }
    const t = threadOf('Vendor Co', s, 'USD')
    expect(t.map((m) => m.date)).toEqual(['2025-03-01', '2025-03-05', '2025-03-09', '2025-03-12'])
    expect(t[0]).toMatchObject({ dir: 'out', from: 'me@example.com', to: 'ap@vendor.test', body: ['Hello.', 'Please refund.'], attachments: ['payment-evidence.txt'] })
    expect(t[0]!.note).toMatch(/Gmail accepted/)
    expect(t[1]).toMatchObject({ dir: 'in', from: 'Vendor Co', subject: 'Promised a refund or credit · $120.00' })
    expect(t[2]!.subject).toBe('Re: Duplicate payment')
    expect(t[3]!.note).toMatch(/^Reversed 2025-03-14/)
  })

  it('has nothing before the request goes out, and says a hand-recorded send is one', () => {
    expect(threadOf('V', { ...base, recoverySubject: 'Draft', recoveryDraft: 'Not sent' }, 'USD')).toEqual([])
    const manual = threadOf('V', { ...base, recoveryStage: 'requested', recoveryRequestedAt: at('2025-03-01'), recoveryRecipientEmail: 'ap@v.test' }, 'USD')
    expect(manual).toHaveLength(1)
    expect(manual[0]).toMatchObject({ to: 'ap@v.test', note: 'Recorded as sent by hand' })
  })
})

const rec = (id: string, status: Recovery['status']): Recovery => ({
  id: `r-${id}`, vendorId: 'v', findingId: id, status, title: id, sub: '', requested: 100, returned: 0, outstanding: 0, currency: 'USD', steps: [], activity: [], nextStep: '',
})

describe('turn and approval rows', () => {
  it('derives whose turn it is from the live status and approval', () => {
    expect(turn(rec('a', 'Approved'), { status: 'Approved' }).who).toBe('approved')
    expect(turn(rec('a', 'With vendor'), { status: 'With vendor' }).who).toBe('vendor')
    expect(turn(rec('a', 'Returned'), { status: 'Returned' }).who).toBe('closed')
    expect(turn(rec('a', 'Ready to request'), { status: 'Ready to request', approval: 'rejected' }).who).toBe('you')
    expect(turn(rec('a', 'Ready to request'), { status: 'Ready to request', approval: 'waiting', askedOn: '2025-03-01' }).who).toBe('approver')
  })

  it('reads waiting and approved from live approvals, and sent back from the case', () => {
    const recoveries = [rec('w', 'Ready to request'), rec('ok', 'Approved'), rec('back', 'Ready to request'), rec('none', 'Ready to request')]
    setLive({
      today: '2025-03-10', recoveries, drafts: [], payments: [], vendors: [], findings: [], insights: [], answers: [], readings: {}, people: {},
      approvals: [
        { id: 'a-w', recoveryId: 'r-w', draftId: 'd-w', requestedBy: 'prep@x.test', requestedAt: '2025-03-07', waitingDays: 3, state: 'waiting', quickCheck: '' },
        { id: 'a-ok', recoveryId: 'r-ok', draftId: 'd-ok', requestedBy: 'boss@x.test', requestedAt: '2025-03-08', waitingDays: 0, state: 'approved', decidedAt: '2025-03-08', quickCheck: '' },
      ],
    } as unknown as LiveData)
    const states: Record<string, CaseState> = { back: { ...base, approvalReturned: { by: 'boss@x.test', at: at('2025-03-09'), note: 'Attach the remittance' } } }
    const rows = approvalRows({}, recoveries, (id) => states[id])
    expect(rows.map((r) => [r.id, r.state])).toEqual([['a-w', 'waiting'], ['a-ok', 'approved'], ['a-back', 'rejected']])
    expect(rows[0]).toMatchObject({ by: 'prep@x.test', days: 3 })
    expect(rows[2]).toMatchObject({ decidedBy: 'boss@x.test', note: 'Attach the remittance', decidedOn: '2025-03-09' })
    // Without the case (Home, Sidebar), a sent-back request is simply not in the queue.
    expect(approvalRows({}, recoveries).map((r) => r.state)).toEqual(['waiting', 'approved'])
  })
})

describe('decisionFor', () => {
  const HEADER = 'vendor,invoice_number,payment_date,invoice_amount,amount_paid,currency'
  const finding = attestDuplicate(detectFindings(parseCsv([HEADER, 'Acme,INV-7,2025-01-10,700,700,USD', 'Acme,INV-7,2025-01-20,700,700,USD'].join('\n')).records
    .map((r, i) => ({ ...r, id: `rec_${i}`, importBatchId: 'x' }))).findings.find((f) => f.type.endsWith('duplicate'))!)
  const req: ApprovalRequest = {
    subject: 'S', body: 'B', evidenceAttachment: null, recipientEmail: 'ap@acme.test', requestedAmount: 700, method: 'refund',
    knownBeforeReclaim: false, knownBeforeNote: null, preparedBy: 'prep@x.test', preparedById: 'u-prep', preparedAt: Date.now() - DAY,
  }
  const props = (state: CaseState, userId: string, canApprove = true, secondApprover = false) => ({
    finding, findings: [finding], state, approval: { canApprove, secondApprover, userId, team: true },
    onApproveRecovery: vi.fn(), onCancelApprovalRequest: vi.fn(),
  }) as unknown as CaseProps & { onApproveRecovery: ReturnType<typeof vi.fn>; onCancelApprovalRequest: ReturnType<typeof vi.fn> }

  it('approves exactly the package sent for approval, or sends it back with the note', () => {
    const p = props({ ...base, approvalRequest: req }, 'u-boss')
    const d = decisionFor(p)!
    expect(d.blocked).toBeNull()
    d.approve!()
    expect(p.onApproveRecovery).toHaveBeenCalledWith(finding.id, expect.objectContaining({ subject: 'S', body: 'B', requestedAmount: 700, method: 'refund', recipientEmail: 'ap@acme.test', recipientConfirmed: true }), false, null)
    d.sendBack!('Attach the remittance')
    expect(p.onCancelApprovalRequest).toHaveBeenCalledWith(finding.id, 'Attach the remittance')
    expect(d.takeBack).toBeUndefined()
  })

  it('lets the preparer only take it back when a second approver is required, and offers nothing without a request', () => {
    const p = props({ ...base, approvalRequest: req }, 'u-prep', true, true)
    const d = decisionFor(p)!
    expect([d.canApprove, d.mine, d.approve, d.sendBack]).toEqual([false, true, undefined, undefined])
    d.takeBack!()
    expect(p.onCancelApprovalRequest).toHaveBeenCalledWith(finding.id, null)
    expect(decisionFor(props({ ...base, approvalRequest: req }, 'u-book', false))!.canApprove).toBe(false)
    expect(decisionFor(props(base, 'u-boss'))).toBeNull()
    expect(decisionFor(null)).toBeNull()
  })

  it('will not approve while vendor contact is on hold', () => {
    const d = decisionFor(props({ ...base, approvalRequest: req, contactHold: 'Strategic vendor' }, 'u-boss'))!
    expect(d.blocked).toMatch(/on hold/)
    expect(d.approve).toBeUndefined()
  })
})
