/**
 * The browser side of the AI gateway (server/recoveryRoutes.ts, /api/ai/*):
 * the account's on/off switch, what a task would send, consent, and the log.
 */

export type AiMode = 'off' | 'on_demand'

export interface AiTaskInfo {
  id: string
  purpose: string
  fields: readonly string[]
  provider: string | null
  model: string | null
}

export interface AiConsent {
  id: string
  task: string
  scope: 'packet' | 'field_set'
  project_id: string | null
  finding_id: string | null
  provider: string
  model: string
  created_by: string
  created_at: number
  expires_at: number | null
  used_at: number | null
  revoked_at: number | null
}

export interface AiPolicyView {
  policy: { mode: AiMode; version: number; updatedAt: number | null; updatedBy: string | null }
  consents: AiConsent[]
  tasks: AiTaskInfo[]
}

export interface AiPreview {
  task: string
  purpose: string
  packetHash: string
  /** Exactly what would be sent, with names, invoice numbers and dates replaced by placeholders. */
  packet: unknown
  provider: string | null
  model: string | null
  policy: { mode: AiMode; version: number }
}

export interface AiInvocation {
  id: string
  task: string
  model: string
  actor: string
  project_id: string | null
  finding_id: string | null
  started_at: number
  finished_at: number | null
  outcome: 'running' | 'ok' | 'rejected' | 'refused' | 'failed' | 'timeout' | 'budget'
}

/** Plain-language names for the gateway's task ids. */
export const TASK_LABEL: Record<string, { title: string; detail: string }> = {
  draft_recovery_request: { title: 'Draft recovery letters', detail: 'Writes the letter asking a vendor to return an overpayment.' },
  classify_supplier_reply: { title: 'Sort vendor replies', detail: 'Tags a vendor’s reply as agreeing, disputing or asking for more.' },
  extract_document_facts: { title: 'Read unclear document lines', detail: 'Reads the lines of an invoice or credit memo the rules could not.' },
  summarize_case_evidence: { title: 'Summarize a case', detail: 'Writes a short plain-English summary of the evidence on a case.' },
  second_look: { title: 'Second look', detail: 'Checks a case for anything the rules may have missed.' },
}
export const taskLabel = (id: string) => TASK_LABEL[id] ?? { title: id.replace(/_/g, ' '), detail: '' }

export class AiRequestError extends Error {
  readonly status: number
  readonly code: string | null
  constructor(message: string, status: number, code: string | null) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function call<T>(path: string, method = 'GET', body?: unknown, fetchImpl: typeof fetch = fetch): Promise<T> {
  const res = await fetchImpl(path, {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = (await res.json().catch(() => null)) as (T & { message?: unknown; code?: unknown; result?: { detail?: unknown; code?: unknown } }) | null
  if (!res.ok) {
    // A failed approval answers { proposal, result: { code, detail } } rather than { message, code }.
    const message = typeof data?.message === 'string' ? data.message : typeof data?.result?.detail === 'string' ? data.result.detail : `Request failed (${res.status}).`
    const code = typeof data?.code === 'string' ? data.code : typeof data?.result?.code === 'string' ? data.result.code : null
    throw new AiRequestError(message, res.status, code)
  }
  return data as T
}

export const aiApi = {
  policy: () => call<AiPolicyView>('/api/ai/policy'),
  setMode: (mode: AiMode) => call<{ policy: AiPolicyView['policy'] }>('/api/ai/policy', 'PUT', { mode, acknowledged: true }),
  preview: (task: string, projectId: string, findingId: string | null, input: unknown) =>
    call<AiPreview>(`/api/ai/tasks/${task}/preview`, 'POST', { projectId, findingId, input }),
  consent: (task: string, body: { scope: 'packet'; packetHash: string; projectId: string; findingId: string | null } | { scope: 'field_set' }) =>
    call<{ consent: AiConsent }>(`/api/ai/tasks/${task}/consent`, 'POST', body),
  revoke: (consentId: string) => call<{ ok: true }>(`/api/ai/consents/${consentId}/revoke`, 'POST', {}),
  invocations: () => call<{ invocations: AiInvocation[] }>('/api/ai/invocations'),
}

export type ProposalStatus = 'pending' | 'executing' | 'executed' | 'failed' | 'rejected' | 'expired' | 'stale' | 'superseded'
export type ProposalOrigin = 'user' | 'job' | 'inbound' | 'ai' | 'document' | 'return_match'
export type ProposalPayload =
  | { kind: 'case_command'; command: string; input: Record<string, unknown> | null }
  | { kind: 'approve_request'; package: { subject: string; body: string; recipientEmail: string; requestedAmount: number; method: string } }
  | { kind: 'send_request'; to: string; subject: string; body: string; amountRequested: number }
  | { kind: 'send_follow_up'; to: string; subject: string; body: string; sequence: number }

export interface Proposal {
  id: string
  projectId: string
  findingId: string
  origin: ProposalOrigin
  status: ProposalStatus
  reason: string
  payload: ProposalPayload
  payloadHash: string
  createdAt: number
  expiresAt: number
  resultCode: string | null
  stale: boolean
}

export const approvalsApi = {
  list: (status: ProposalStatus = 'pending') => call<{ proposals: Proposal[] }>(`/api/approvals?status=${status}`),
  approve: (p: Proposal) => call<{ proposal: Proposal; result: { ok: boolean; code: string | null } }>(`/api/approvals/${p.id}/approve`, 'POST', { payloadHash: p.payloadHash }),
  reject: (p: Proposal, note: string | null = null) => call<{ proposal: Proposal }>(`/api/approvals/${p.id}/reject`, 'POST', { note }),
}

// ---------- vendor replies (server/inbound) ----------
export type ReplyCategory =
  | 'acknowledgement' | 'dispute' | 'request_for_information' | 'partial_acceptance' | 'refund_or_credit_commitment'
  | 'already_refunded' | 'payment_not_found' | 'wrong_contact' | 'unclear' | 'unknown'

export interface VendorReply {
  id: string
  status: 'accepted' | 'quarantined'
  reasons: string[]
  receivedAt: number
  from: string | null
  fromName: string
  subject: string
  reply: string
  attachments: Array<{ name: string; size: number }>
  classification: { source: 'rules' | 'ai'; category: ReplyCategory; amount: number | null; expectedDate: string | null } | null
  proposalId: string | null
}

const caseQuery = (projectId: string, findingId: string) => `projectId=${encodeURIComponent(projectId)}&findingId=${encodeURIComponent(findingId)}`

export const repliesApi = {
  list: (projectId: string, findingId: string) => call<{ messages: VendorReply[] }>(`/api/inbound/messages?${caseQuery(projectId, findingId)}`),
  routes: (projectId: string, findingId: string) => call<{ routes: Array<{ routeId: string; createdAt: number; revokedAt: number | null }> }>(`/api/inbound/routes?${caseQuery(projectId, findingId)}`),
  newAddress: (projectId: string, findingId: string) => call<{ address: string }>('/api/inbound/routes', 'POST', { projectId, findingId }),
  classify: (id: string, consentId: string | null = null) =>
    call<{ source: 'ai' | 'deterministic'; classification: VendorReply['classification']; proposal: Proposal | null; reason?: string }>(`/api/inbound/messages/${id}/classify`, 'POST', { consentId }),
}

// ---------- documents (server/documents) ----------
export type DocumentKind = 'invoice' | 'remittance' | 'supplier_statement' | 'other'
export const DOCUMENT_KIND_LABEL: Record<DocumentKind, string> = { invoice: 'Invoice', remittance: 'Remittance advice', supplier_statement: 'Vendor statement', other: 'Other' }

export const FACT_LABEL: Record<string, string> = {
  supplier_ref: 'Vendor reference', invoice_ref: 'Invoice number', currency: 'Currency', invoice_date: 'Invoice date', due_date: 'Due date',
  amount_due: 'Amount due', amount_paid: 'Amount paid', payment_date: 'Payment date', payment_ref: 'Payment reference',
  credit_note_ref: 'Credit note', credit_amount: 'Credit amount', credit_applied_to: 'Credit applied to', statement_balance: 'Statement balance',
  line_invoice_ref: 'Line: invoice', line_amount: 'Line: amount', line_date: 'Line: date',
}

export interface CaseDocument {
  id: string
  kind: DocumentKind
  format: 'text' | 'csv' | 'pdf'
  status: 'received' | 'extracted' | 'unsupported_format'
  filename: string
  size: number
  createdAt: number
  note: string | null
}

export interface DocumentFact {
  id: string
  kind: string
  value: string
  row?: number
  confidence: 'high' | 'medium' | 'low'
  conflicts: unknown[]
  origin: 'deterministic' | 'ai'
}

export const documentsApi = {
  list: (projectId: string, findingId: string) => call<{ documents: Array<CaseDocument & { facts: number }> }>(`/api/documents?${caseQuery(projectId, findingId)}`),
  upload: (projectId: string, findingId: string, kind: DocumentKind, filename: string, contentBase64: string) =>
    call<{ document: CaseDocument; duplicate: boolean }>('/api/documents', 'POST', { projectId, findingId, kind, filename, contentBase64 }),
  get: (id: string) => call<{ document: CaseDocument; facts: DocumentFact[] }>(`/api/documents/${id}`),
  read: (id: string) => call<{ facts: DocumentFact[] }>(`/api/documents/${id}/extract`, 'POST', {}),
  readWithAi: (id: string, consentId: string) => call<{ source: 'ai' | 'deterministic'; facts: DocumentFact[]; reason?: string }>(`/api/documents/${id}/extract/ai`, 'POST', { consentId }),
  remove: (id: string) => call<{ ok: true }>(`/api/documents/${id}`, 'DELETE'),
}

/** Every `[[PLACEHOLDER]]` in a packet, so the panel can say what was hidden. */
export function placeholdersIn(value: unknown): string[] {
  const found = new Set<string>()
  JSON.stringify(value ?? null).replace(/\[\[([A-Z0-9_]+)\]\]/g, (_, name: string) => (found.add(name), ''))
  return [...found]
}
