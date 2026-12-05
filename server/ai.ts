import { z } from 'zod'

/**
 * The only information the model is given about a case. Validated on the way
 * in so a client cannot smuggle anything else through the endpoint.
 */
export const DraftRequestSchema = z.object({
  /** Which saved case this is. The server resolves the facts it trusts from the account's own copy. */
  projectId: z.string().regex(/^[\w-]+$/).max(100),
  findingId: z.string().min(1).max(300),
  vendor: z.string().min(1).max(200),
  findingType: z.string().min(1).max(100),
  findingTitle: z.string().min(1).max(300),
  explanation: z.string().min(1).max(2000),
  evidenceStrength: z.enum(['strong', 'moderate', 'review']),
  amountFlagged: z.number().nonnegative(),
  amountRequested: z.number().positive(),
  method: z.enum(['refund', 'credit', 'offset']),
  recoveryStage: z.enum(['confirmed', 'requested', 'recovered', 'not_recovered']).nullable(),
  rows: z
    .array(
      z.object({
        invoiceNumber: z.string().max(100).nullable(),
        invoiceDate: z.string().max(20).nullable(),
        paymentDate: z.string().max(20),
        invoiceAmount: z.number().nullable(),
        amountPaid: z.number(),
        terms: z.string().max(60).nullable(),
      }).strict()
    )
    .min(1)
    .max(50),
  userContext: z.string().max(1000),
  sender: z.object({ businessName: z.string().max(200), senderName: z.string().max(200), senderEmail: z.string().max(200) }).strict(),
}).strict().refine((r) => Math.round(r.amountRequested * 100) <= Math.round(r.amountFlagged * 100), {
  message: 'The amount requested cannot be more than the records support.',
})
export type DraftRequest = z.infer<typeof DraftRequestSchema>
/** What the model is actually given: the request minus the lookup ids. */
export type DraftFacts = Omit<DraftRequest, 'projectId' | 'findingId'>

const DraftSchema = z.object({
  subject: z.string(),
  body: z.string(),
})
export type Draft = z.infer<typeof DraftSchema>

export interface DraftService {
  draft(request: DraftFacts): Promise<Draft>
}
