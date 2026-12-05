import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApprovalsPanel } from './ApprovalsPanel'

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
const proposal = (over: Record<string, unknown> = {}) => ({
  id: 'p1', projectId: 'a1', findingId: 'f1', origin: 'inbound', status: 'pending', reason: 'The vendor replied that a refund is on its way',
  payload: { kind: 'case_command', command: 'vendor_update', input: { status: 'promised', note: 'Refund next week', at: 1, amount: 6800 } },
  payloadHash: 'b'.repeat(64), createdAt: 1, expiresAt: 2, resultCode: null, stale: false, ...over,
})

afterEach(() => vi.restoreAllMocks())

describe('ApprovalsPanel', () => {
  it('is hidden when nothing is waiting', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(json(200, { proposals: [] }))
    const { container } = render(<ApprovalsPanel vendorOf={() => 'Sierra Coffee'} onOpenCase={() => {}} />)
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(container).toBeEmptyDOMElement()
  })

  it('says what approving does and approves with the exact payload hash', async () => {
    let pending = [proposal()]
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
      const path = String(url)
      if (path === '/api/approvals?status=pending') return json(200, { proposals: pending })
      if (path === '/api/approvals/p1/approve') { pending = []; return json(200, { proposal: proposal({ status: 'executed' }), result: { ok: true, code: null } }) }
      return json(404, { init })
    })
    render(<ApprovalsPanel vendorOf={() => 'Sierra Coffee'} onOpenCase={() => {}} />)
    const panel = await screen.findByTestId('approvals')
    expect(panel).toHaveTextContent('Update the vendor’s status')
    expect(panel).toHaveTextContent('Promised a refund or credit')
    expect(panel).toHaveTextContent('Vendor reply')
    fireEvent.click(within(panel).getByRole('button', { name: /Approve: Update the vendor/ }))
    await waitFor(() => expect(screen.queryByTestId('approvals')).toBeNull())
    const approve = fetchMock.mock.calls.find(([u]) => String(u) === '/api/approvals/p1/approve')
    expect(JSON.parse((approve![1] as RequestInit).body as string)).toEqual({ payloadHash: 'b'.repeat(64) })
  })

  it('blocks approving a proposal whose case changed', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json(200, { proposals: [proposal({ stale: true })] }))
    render(<ApprovalsPanel vendorOf={() => null} onOpenCase={() => {}} />)
    const panel = await screen.findByTestId('approvals')
    expect(panel).toHaveTextContent('The case changed since this was prepared')
    expect(within(panel).getByRole('button', { name: /Approve:/ })).toBeDisabled()
  })
})
