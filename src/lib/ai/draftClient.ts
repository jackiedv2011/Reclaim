import { withWorkspace } from '@/lib/workspace'
import { isoDay } from '@/lib/format'
import type { CaseState, RecoveryMethod } from '@/ledger/caseState'
import type { Finding } from '@/types'
import { FINDING_TYPE_LABELS } from '@/lib/labels'
import { evidenceOf } from '@/workspace/selectors'
import type { SenderProfile } from '@/lib/senderProfile'

/**
 * Exactly what the AI drafting endpoint is told about a case — and nothing
 * else. Built here, in one place, so it is auditable: no free-text search
 * over the ledger, no other vendors, no account data beyond the sign-off.
 */
export interface DraftRequest {
  /** Lookup ids: the server re-resolves and re-checks the case from its stored copy. */
  projectId: string
  findingId: string
  vendor: string
  findingType: string
  findingTitle: string
  explanation: string
  evidenceStrength: string
  amountFlagged: number
  amountRequested: number
  method: RecoveryMethod
  recoveryStage: CaseState['recoveryStage']
  /** The exact ledger rows behind the finding — the only "evidence" the model may cite. */
  rows: Array<{
    invoiceNumber: string | null
    invoiceDate: string | null
    paymentDate: string
    invoiceAmount: number | null
    amountPaid: number
    terms: string | null
  }>
  /** Anything the reviewer typed to steer the draft, e.g. "we have a good relationship, keep it warm". */
  userContext: string
  sender: SenderProfile
}

export interface DraftResponse {
  subject: string
  body: string
}

export function buildDraftRequest(
  finding: Finding,
  state: CaseState,
  options: { amountRequested: number; method: RecoveryMethod; userContext: string; sender: SenderProfile; projectId: string }
): DraftRequest {
  const iso = (d: Date | null) => (d ? isoDay(d) : null)
  return {
    projectId: options.projectId,
    findingId: finding.id,
    vendor: finding.vendor,
    findingType: FINDING_TYPE_LABELS[finding.type] ?? finding.type,
    findingTitle: finding.title,
    explanation: finding.explanation,
    evidenceStrength: evidenceOf(finding),
    amountFlagged: finding.dollarImpact,
    amountRequested: options.amountRequested,
    method: options.method,
    recoveryStage: state.recoveryStage,
    rows: finding.relatedRecords.map((r) => ({
      invoiceNumber: r.invoiceNumber,
      invoiceDate: iso(r.invoiceDate),
      paymentDate: iso(r.paymentDate)!,
      invoiceAmount: r.invoiceAmount,
      amountPaid: r.amountPaid,
      terms: r.terms,
    })),
    userContext: options.userContext,
    sender: options.sender,
  }
}

export class DraftUnavailableError extends Error {}
/** AI is off for the account, or this request has no consent yet: show the "Before AI runs" panel. */
export class DraftNeedsConsentError extends Error {}

/** Ask the server to draft the letter. The server holds the API key; the browser never sees it. */
export async function requestAiDraft(request: DraftRequest, fetchImpl: typeof fetch = fetch): Promise<DraftResponse> {
  const response = await fetchImpl('/api/ai/draft', withWorkspace({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(request),
  }))
  if (response.status === 503) throw new DraftUnavailableError('AI drafting is not configured on this server.')
  if (!response.ok) {
    // 402/429/502 carry a message written for the reviewer; anything else stays generic.
    const detail = (await response.json().catch(() => null)) as { message?: unknown; code?: unknown } | null
    if (detail?.code === 'ai_off' || detail?.code === 'ai_consent_required') throw new DraftNeedsConsentError(String(detail.message ?? ''))
    if (response.status === 409 && typeof detail?.message === 'string') throw new DraftUnavailableError(detail.message)
    if ([402, 429, 502].includes(response.status) && typeof detail?.message === 'string') throw new DraftUnavailableError(detail.message)
    throw new Error(`Drafting failed (${response.status}).`)
  }
  const data = (await response.json()) as Partial<DraftResponse>
  if (typeof data.subject !== 'string' || typeof data.body !== 'string') throw new Error('The draft came back malformed.')
  return { subject: data.subject, body: data.body }
}
