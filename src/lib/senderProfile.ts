/** Who a recovery request is being sent from. */
export interface SenderProfile {
  businessName: string
  senderName: string
  senderEmail: string
}

export const EMPTY_SENDER_PROFILE: SenderProfile = { businessName: '', senderName: '', senderEmail: '' }
