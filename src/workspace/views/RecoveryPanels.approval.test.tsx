import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { authorizedProject } from '../../../server/testProject.ts'
import { RecoveryRequestPanel, type ApprovalRole } from '@/workspace/views/RecoveryPanels'
import type { CaseState } from '@/ledger/caseState'
import { PLAN_LIMITS } from '@/lib/plans'
import type { Finding } from '@/types'

const { project } = authorizedProject('team', { vendor: 'Sierra Coffee Supply', invoice: 'INV-1', amount: 6800, requested: 6800 })
const env = project.environment as unknown as { records: Array<{ id: string }>; result: { findings: Array<Record<string, unknown>> } }
const finding = { ...env.result.findings[0], relatedRecords: env.records } as unknown as Finding
const confirmed: CaseState = { decision: 'confirmed', reason: null, decidedAt: 1, recoveryStage: 'confirmed' }
const sender = { businessName: 'Ng Co', senderName: 'Alice Ng', senderEmail: 'alice@example.com' }

const BOOKKEEPER: ApprovalRole = { canApprove: false, secondApprover: false, userId: 'bob', team: true }
const OWNER: ApprovalRole = { canApprove: true, secondApprover: false, userId: 'alice', team: true }

type Handler = (...args: never[]) => void
function panel(state: CaseState, approval: ApprovalRole, handlers: Partial<Record<'onApprove' | 'onSubmitForApproval' | 'onCancelApprovalRequest', Handler>> = {}) {
  render(
    <RecoveryRequestPanel finding={finding as never} projectId="team" state={state} sender={sender} limits={PLAN_LIMITS.growth} approval={approval}
      onMarkRequested={vi.fn()} onApprove={(handlers.onApprove ?? vi.fn()) as never} onContactHold={vi.fn()}
      onSubmitForApproval={(handlers.onSubmitForApproval ?? vi.fn()) as never} onCancelApprovalRequest={(handlers.onCancelApprovalRequest ?? vi.fn()) as never} />,
  )
  return screen.getByTestId('recovery-request')
}

function fillIn(card: HTMLElement) {
  fireEvent.change(within(card).getByLabelText('Vendor email'), { target: { value: 'ap@sierra.test' } })
  fireEvent.click(within(card).getByLabelText('I confirmed this supplier billing address'))
  fireEvent.click(within(card).getByLabelText('No, Reclaim surfaced it'))
}

describe('recovery requests in a team', () => {
  it('a bookkeeper sends the request for approval and cannot approve it', () => {
    const onSubmitForApproval = vi.fn()
    const card = panel(confirmed, BOOKKEEPER, { onSubmitForApproval })
    fillIn(card)
    expect(within(card).queryByRole('button', { name: 'Approve recovery request' })).toBeNull()
    expect(within(card).queryByRole('button', { name: 'Approve and mark sent' })).toBeNull()
    fireEvent.click(within(card).getByRole('button', { name: 'Send for approval' }))
    expect(onSubmitForApproval).toHaveBeenCalledWith(expect.objectContaining({ recipientEmail: 'ap@sierra.test', requestedAmount: 6800 }), false, null)
  })

  it('once sent, the preparer waits and can take it back; the owner sees who sent it and approves or sends it back', () => {
    const card = panel(confirmed, BOOKKEEPER)
    fillIn(card)
    // What the bookkeeper sent, as the server stores it on the case.
    const subject = (within(card).getByLabelText('Subject') as HTMLInputElement).value
    const body = (within(card).getByLabelText('Message') as HTMLTextAreaElement).value
    const sent: CaseState = {
      ...confirmed, recoverySubject: subject, recoveryDraft: body, recoveryRecipientEmail: 'ap@sierra.test', requestedAmount: 6800, requestedResolution: 'refund', recoveryEvidenceAttachment: null,
      approvalRequest: { subject, body, evidenceAttachment: null, recipientEmail: 'ap@sierra.test', requestedAmount: 6800, method: 'refund', knownBeforeReclaim: false, knownBeforeNote: null, preparedBy: 'bob@example.com', preparedById: 'bob', preparedAt: Date.UTC(2026, 11, 2, 15) },
    }
    screen.getByTestId('recovery-request').parentElement!.remove()

    const onCancel = vi.fn()
    const mine = panel(sent, BOOKKEEPER, { onCancelApprovalRequest: onCancel })
    expect(within(mine).getByRole('button', { name: 'Waiting for approval' })).toBeDisabled()
    expect(within(mine).getByTestId('approval-sent')).toHaveTextContent('Sent for approval')
    fireEvent.click(within(mine).getByRole('button', { name: 'Take it back' }))
    expect(onCancel).toHaveBeenCalledWith(null)
    mine.parentElement!.remove()

    const onApprove = vi.fn()
    const onSendBack = vi.fn()
    const owners = panel(sent, OWNER, { onApprove, onCancelApprovalRequest: onSendBack })
    expect(within(owners).getByTestId('approval-waiting')).toHaveTextContent('bob@example.com sent this for approval')
    fireEvent.click(within(owners).getByRole('button', { name: 'Approve recovery request' }))
    expect(onApprove).toHaveBeenCalledWith(expect.objectContaining({ subject, body, requestedAmount: 6800 }), false, null)
    fireEvent.click(within(owners).getByRole('button', { name: 'Send it back for changes' }))
    fireEvent.change(within(owners).getByLabelText('What needs to change? (optional)'), { target: { value: 'Attach the remittance' } })
    fireEvent.click(within(owners).getByRole('button', { name: 'Send back' }))
    expect(onSendBack).toHaveBeenCalledWith('Attach the remittance')
  })

  it('with a second approver required, the owner sends their own request for approval too', () => {
    const card = panel(confirmed, { ...OWNER, secondApprover: true })
    fillIn(card)
    expect(within(card).queryByRole('button', { name: 'Approve recovery request' })).toBeNull()
    expect(within(card).getByRole('button', { name: 'Send for approval' })).toBeEnabled()
    expect(card).toHaveTextContent('Your workspace needs a second person to approve every request.')
  })

  it('a request sent back says who sent it back and why', () => {
    const card = panel({ ...confirmed, approvalReturned: { by: 'alice@example.com', at: Date.UTC(2026, 11, 2, 16), note: 'Attach the remittance' } }, BOOKKEEPER)
    expect(within(card).getByTestId('approval-returned')).toHaveTextContent('alice@example.com sent this back')
    expect(within(card).getByTestId('approval-returned')).toHaveTextContent('Attach the remittance')
  })
})
