import type { DatabaseSync } from 'node:sqlite'
import nodemailer from 'nodemailer'

/** A provider that doesn't answer is a failed send, not a request that hangs. */
const MAIL_TIMEOUT_MS = 20_000

export interface OutgoingMail {
  to: string
  subject: string
  body: string
  /** The one link the mail exists to deliver, kept separately so the dev inbox can show it as a button. */
  link?: string
  /** Where a reply goes, when it isn't the sender (a contact-form visitor). */
  replyTo?: string
}

export interface Mailer {
  readonly kind: 'dev' | 'resend' | 'gmail'
  send(mail: OutgoingMail): Promise<void>
}

/**
 * Development mailer: nothing leaves the machine. Mail is written to the
 * `mailbox` table and served back by `/api/dev/mailbox` so verification and
 * reset flows can be exercised end to end without an email provider.
 */
export class DevMailer implements Mailer {
  readonly kind = 'dev' as const
  private readonly db: DatabaseSync
  constructor(db: DatabaseSync) {
    this.db = db
  }
  async send(mail: OutgoingMail): Promise<void> {
    this.db
      .prepare('INSERT INTO mailbox (to_email, subject, body, link, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(mail.to.toLowerCase(), mail.subject, mail.body, mail.link ?? null, Date.now())
  }
}

/** Domains reserved for testing (RFC 2606/6761): no real inbox can exist there. */
const RESERVED_TEST_DOMAIN = /\.(test|example|invalid|localhost)$/i

/**
 * Away from production, mail for a reserved test address (`someone@reclaim.test`)
 * goes to the dev mailbox instead of the real provider, so testing an invite or
 * a sign-up locally never sends mail that bounces back to the sender's inbox.
 */
export class TestAddressMailer implements Mailer {
  readonly kind: Mailer['kind']
  private readonly real: Mailer
  private readonly dev: DevMailer
  constructor(real: Mailer, dev: DevMailer) {
    this.real = real
    this.dev = dev
    this.kind = real.kind
  }
  send(mail: OutgoingMail): Promise<void> {
    const domain = mail.to.trim().split('@').pop() ?? ''
    return RESERVED_TEST_DOMAIN.test(domain) ? this.dev.send(mail) : this.real.send(mail)
  }
}

/** Resend (https://resend.com) over plain HTTPS. The API key comes from the environment and is never logged. */
export class ResendMailer implements Mailer {
  readonly kind = 'resend' as const
  private readonly apiKey: string
  private readonly from: string
  constructor(apiKey: string, from: string) {
    this.apiKey = apiKey
    this.from = from
  }
  async send(mail: OutgoingMail): Promise<void> {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: this.from, to: [mail.to], subject: mail.subject, text: mail.body, ...(mail.replyTo ? { reply_to: mail.replyTo } : {}) }),
      signal: AbortSignal.timeout(MAIL_TIMEOUT_MS),
    })
    if (!response.ok) throw new Error(`Email delivery failed (${response.status})`)
  }
}

/**
 * Gmail over SMTP with a Google app password (Google Account → Security →
 * 2-Step Verification → App passwords). Mail goes out from that Gmail address.
 * The password comes from the environment and is never logged.
 */
export class GmailMailer implements Mailer {
  readonly kind = 'gmail' as const
  private readonly user: string
  private readonly transport: ReturnType<typeof nodemailer.createTransport>
  constructor(user: string, appPassword: string) {
    this.user = user
    this.transport = nodemailer.createTransport({ service: 'gmail', auth: { user, pass: appPassword.replace(/\s+/g, '') }, connectionTimeout: MAIL_TIMEOUT_MS, greetingTimeout: MAIL_TIMEOUT_MS, socketTimeout: MAIL_TIMEOUT_MS })
  }
  async send(mail: OutgoingMail): Promise<void> {
    try {
      await this.transport.sendMail({ from: `Reclaim <${this.user}>`, to: mail.to, subject: mail.subject, text: mail.body, ...(mail.replyTo ? { replyTo: mail.replyTo } : {}) })
    } catch {
      // The SMTP error can echo credentials back; only say that it failed.
      throw new Error('Email delivery failed (gmail)')
    }
  }
}

/**
 * What a failed send is logged as. A provider's message often quotes the
 * recipient's address, and logs are kept and shipped elsewhere: only a code.
 */
export function mailErrorCode(err: unknown): string {
  const code = (err as { code?: unknown; responseCode?: unknown; statusCode?: unknown } | null)
  const parts = [code?.code, code?.responseCode, code?.statusCode].filter((v) => typeof v === 'string' || typeof v === 'number')
  return parts.length ? parts.join(' ') : err instanceof Error ? err.name : 'unknown error'
}
