import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { VendorReplies } from './VendorReplies'
import { CaseDocuments } from './CaseDocuments'

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
const reply = (over: Record<string, unknown> = {}) => ({
  id: '11111111-1111-4111-8111-111111111111', status: 'accepted', reasons: [], receivedAt: Date.UTC(2026, 10, 28), from: 'billing@sierra.test', fromName: 'Accounts Receivable',
  subject: 'Re: duplicate', reply: 'We will issue a credit of $6,800.00 next week.', attachments: [],
  classification: { source: 'rules', category: 'refund_or_credit_commitment', amount: 6800, expectedDate: null }, proposalId: null, ...over,
})

afterEach(() => vi.restoreAllMocks())

describe('VendorReplies', () => {
  it('shows each reply with what Reclaim made of it, and holds quarantined ones back', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const path = String(url)
      if (path.startsWith('/api/inbound/messages')) return json(200, { messages: [reply(), reply({ id: '22222222-2222-4222-8222-222222222222', status: 'quarantined', reasons: ['auth_failed'], classification: null })] })
      if (path.startsWith('/api/inbound/routes')) return json(200, { routes: [] })
      return json(404, {})
    })
    render(<VendorReplies projectId="a1" findingId="f1" />)
    const card = await screen.findByTestId('vendor-replies')
    expect(card).toHaveTextContent('Will refund or credit · $6,800.00')
    expect(card).toHaveTextContent('Held back for safety (auth failed)')
    // Only the accepted reply can go to AI.
    expect(within(card).getAllByRole('button', { name: /Read it with AI/ })).toHaveLength(1)
  })

  it('creates a reply address and shows it to copy', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, init) => {
      const path = String(url)
      if (path.startsWith('/api/inbound/messages')) return json(200, { messages: [] })
      if (path === '/api/inbound/routes' && init?.method === 'POST') return json(201, { address: 'reply+abc@in.reclaim.test' })
      if (path.startsWith('/api/inbound/routes')) return json(200, { routes: [] })
      return json(404, {})
    })
    render(<VendorReplies projectId="a1" findingId="f1" />)
    fireEvent.click(await screen.findByRole('button', { name: 'Create a reply address' }))
    await waitFor(() => expect(screen.getByTestId('vendor-replies')).toHaveTextContent('reply+abc@in.reclaim.test'))
  })

  it('asks before sending a reply to AI when no consent exists', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const path = String(url)
      if (path.startsWith('/api/inbound/messages?')) return json(200, { messages: [reply()] })
      if (path.startsWith('/api/inbound/routes')) return json(200, { routes: [] })
      if (path.endsWith('/classify')) return json(409, { code: 'ai_consent_required', message: 'Consent first.' })
      if (path.endsWith('/preview')) return json(200, { task: 'classify_supplier_reply', purpose: 'p', packetHash: 'c'.repeat(64), packet: { reply: 'We will issue a credit to [[SUPPLIER]]' }, provider: 'anthropic', model: 'm', policy: { mode: 'on_demand', version: 1 } })
      return json(404, {})
    })
    render(<VendorReplies projectId="a1" findingId="f1" />)
    fireEvent.click(await screen.findByRole('button', { name: /Read it with AI/ }))
    expect(await screen.findByTestId('ai-consent')).toHaveTextContent('Sort vendor replies')
  })
})

describe('CaseDocuments', () => {
  it('lists documents and shows the figures read from one', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const path = String(url)
      if (path.startsWith('/api/documents?')) return json(200, { documents: [{ id: 'doc_1', kind: 'invoice', format: 'text', status: 'extracted', filename: 'INV-3305.txt', size: 2048, createdAt: 1, note: null, facts: 2 }] })
      if (path === '/api/documents/doc_1') return json(200, { document: {}, facts: [
        { id: 'fact_1', kind: 'invoice_ref', value: 'INV-3305', confidence: 'high', conflicts: [], origin: 'deterministic' },
        { id: 'fact_2', kind: 'amount_due', value: '6800.00', confidence: 'medium', conflicts: [], origin: 'ai' },
      ] })
      return json(404, {})
    })
    render(<CaseDocuments projectId="a1" findingId="f1" />)
    const card = await screen.findByTestId('case-documents')
    expect(card).toHaveTextContent('INV-3305.txt')
    expect(card).toHaveTextContent('Invoice · 2 KB · 2 figures read')
    fireEvent.click(within(card).getByRole('button', { name: 'Show figures' }))
    await waitFor(() => expect(card).toHaveTextContent('Amount due$6,800.00'))
    expect(card).toHaveTextContent('Check this')
    expect(card).toHaveTextContent('AI')
  })

  it('offers only a one-time consent for reading a document with AI', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const path = String(url)
      if (path.startsWith('/api/documents?')) return json(200, { documents: [{ id: 'doc_1', kind: 'invoice', format: 'text', status: 'extracted', filename: 'a.txt', size: 10, createdAt: 1, note: null, facts: 0 }] })
      if (path.endsWith('/preview')) return json(200, { task: 'extract_document_facts', purpose: 'p', packetHash: 'd'.repeat(64), packet: { lines: ['Total due 6,800.00'] }, provider: 'anthropic', model: 'm', policy: { mode: 'on_demand', version: 1 } })
      return json(404, {})
    })
    render(<CaseDocuments projectId="a1" findingId="f1" />)
    fireEvent.click(await screen.findByRole('button', { name: /Read with AI/ }))
    const sheet = await screen.findByTestId('ai-consent')
    await waitFor(() => expect(within(sheet).getByRole('button', { name: 'Allow once' })).toBeEnabled())
    expect(within(sheet).queryByRole('button', { name: 'Always allow' })).toBeNull()
  })
})
