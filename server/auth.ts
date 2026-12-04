import type { DatabaseSync } from 'node:sqlite'
import { hashPassword, hashToken, newId, newToken, verifyPassword } from './crypto.ts'
import type { UserRow } from './db.ts'
import { HttpError } from './http.ts'
import { KeyedLock } from './keyedLock.ts'
import { mailErrorCode, type Mailer, type OutgoingMail } from './mailer.ts'
import { planOf, type Plan } from './plans.ts'
import { readProfile, type OnboardingProfile } from './onboarding.ts'

export interface PublicUser {
  id: string
  firstName: string
  lastName: string
  name: string
  email: string
  company: string
  createdAt: number
  emailVerified: boolean
  termsAcceptedAt: number | null
  termsVersion: string | null
  /** Which sign-in methods are attached: a password, a Google identity, or both. */
  methods: Array<'password' | 'google'>
  plan: Plan
  /** Null until the person has been through (or skipped) onboarding. */
  onboardingSeenAt: number | null
  /** What onboarding learned; null if it was skipped or never answered. */
  onboardingProfile: OnboardingProfile | null
  /** Null until the person has finished or skipped the dashboard tour, which shows once per account. */
  tourSeenAt: number | null
}

const VERIFY_TTL_MS = 24 * 60 * 60 * 1000
const RESET_TTL_MS = 60 * 60 * 1000
/** How fresh a sign-in must be to stand in for a password (accounts that only use Google). */
const RECENT_SIGN_IN_MS = 15 * 60 * 1000
/** RFC 5321's limit on a whole address. Longer input is refused before any pattern runs on it. */
export const MAX_EMAIL_LENGTH = 254
export const MAX_NAME_LENGTH = 100
export const MAX_COMPANY_LENGTH = 200

/**
 * One `@`, something before it, and a dot inside the domain. Checked by hand:
 * the obvious regex backtracks on input like "a@....@", and a long enough one
 * froze the whole server for every customer.
 */
export function isValidEmail(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const email = value.trim()
  if (email.length > MAX_EMAIL_LENGTH || /\s/.test(email)) return false
  const at = email.indexOf('@')
  if (at < 1 || at !== email.lastIndexOf('@')) return false
  const domain = email.slice(at + 1)
  const dot = domain.lastIndexOf('.')
  return dot > 0 && dot < domain.length - 1
}

/** Names and company go into emails Reclaim sends to other people, so they can't carry links or markup. */
function nameProblem(value: string, max: number): string | null {
  if (value.length > max) return `Keep this under ${max} characters.`
  if (/[<>]|https?:|www\.|:\/\//i.test(value)) return 'Leave out links and angle brackets.'
  return null
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export interface AuthServiceOptions {
  appOrigin: string
  requireEmailVerification: boolean
  sessionMs: number
  rememberMeMs: number
}

export class AuthService {
  private readonly db: DatabaseSync
  private readonly mailer: Mailer
  private readonly options: AuthServiceOptions
  /** One sign-up at a time per address, so a double click can't race itself. */
  private readonly signUps = new KeyedLock()

  constructor(db: DatabaseSync, mailer: Mailer, options: AuthServiceOptions) {
    this.db = db
    this.mailer = mailer
    this.options = options
  }

  // ---------- users ----------

  toPublic(row: UserRow): PublicUser {
    const methods: PublicUser['methods'] = []
    if (row.password_hash) methods.push('password')
    const google = this.db.prepare("SELECT 1 FROM identities WHERE provider = 'google' AND user_id = ?").get(row.id)
    if (google) methods.push('google')
    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      name: `${row.first_name} ${row.last_name}`.trim(),
      email: row.email,
      company: row.company,
      createdAt: row.created_at,
      emailVerified: row.email_verified === 1,
      termsAcceptedAt: row.terms_accepted_at,
      termsVersion: row.terms_version,
      methods,
      plan: planOf(row.plan),
      onboardingSeenAt: row.onboarding_seen_at,
      onboardingProfile: readProfile(row.onboarding_profile),
      tourSeenAt: row.tour_seen_at ?? null,
    }
  }

  setPlan(userId: string, plan: Plan): void {
    this.db.prepare('UPDATE users SET plan = ?, plan_updated_at = ? WHERE id = ?').run(plan, Date.now(), userId)
  }

  markOnboardingSeen(userId: string): void {
    this.db.prepare('UPDATE users SET onboarding_seen_at = ? WHERE id = ?').run(Date.now(), userId)
  }

  markTourSeen(userId: string): void {
    this.db.prepare('UPDATE users SET tour_seen_at = ? WHERE id = ? AND tour_seen_at IS NULL').run(Date.now(), userId)
  }

  /** Stores onboarding's answers and marks onboarding as done in the same write. */
  saveOnboarding(userId: string, profile: OnboardingProfile): void {
    this.db.prepare('UPDATE users SET onboarding_profile = ?, onboarding_seen_at = ? WHERE id = ?').run(JSON.stringify(profile), Date.now(), userId)
  }

  findUserByEmail(email: string): UserRow | null {
    return (this.db.prepare('SELECT * FROM users WHERE email = ?').get(normalizeEmail(email)) as UserRow | undefined) ?? null
  }

  findUserById(id: string): UserRow | null {
    return (this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined) ?? null
  }

  // ---------- sign-up ----------

  validateSignUp(input: Record<string, unknown>): Record<string, string> {
    const errors: Record<string, string> = {}
    const s = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
    if (!s(input.firstName)) errors.firstName = 'Enter your first name.'
    else if (nameProblem(s(input.firstName), MAX_NAME_LENGTH)) errors.firstName = nameProblem(s(input.firstName), MAX_NAME_LENGTH)!
    if (!s(input.lastName)) errors.lastName = 'Enter your last name.'
    else if (nameProblem(s(input.lastName), MAX_NAME_LENGTH)) errors.lastName = nameProblem(s(input.lastName), MAX_NAME_LENGTH)!
    if (!isValidEmail(input.email)) errors.email = 'Enter a valid email address.'
    if (!s(input.company)) errors.company = 'Enter your company name.'
    else if (nameProblem(s(input.company), MAX_COMPANY_LENGTH)) errors.company = nameProblem(s(input.company), MAX_COMPANY_LENGTH)!
    if (typeof input.password !== 'string' || input.password.length < 8) errors.password = 'Use at least 8 characters.'
    else if (input.password.length > 256) errors.password = 'That password is too long.'
    if (input.confirmPassword !== input.password) errors.confirmPassword = 'The passwords do not match.'
    if (input.acceptedTerms !== true) errors.acceptedTerms = 'You need to agree to the Terms of Service and Privacy Policy.'
    return errors
  }

  /**
   * Creates the account and sends the verification mail. The response is the
   * same whether or not the address was already registered — the existing
   * owner gets an email instead of the requester getting a hint. If that mail
   * can't be sent, both cases fail the same way and no account is left behind,
   * so trying again later starts from nothing.
   */
  async signUp(input: {
    firstName: string
    lastName: string
    email: string
    company: string
    password: string
    termsVersion: string | null
  }): Promise<{ requiresVerification: boolean; user: PublicUser | null; sessionUserId: string | null }> {
    return this.signUps.run(normalizeEmail(input.email), () => this.signUpLocked(input))
  }

  private async signUpLocked(input: Parameters<AuthService['signUp']>[0]): ReturnType<AuthService['signUp']> {
    const email = normalizeEmail(input.email)
    const existing = this.findUserByEmail(email)
    if (existing) {
      // As much work as hashing a new password, so the answer takes as long either way.
      const samePassword = await verifyPassword(input.password, existing.password_hash)
      if (!this.options.requireEmailVerification) throw new HttpError(409, 'An account with this email already exists. Log in instead.', 'account_exists')
      if (samePassword && existing.email_verified !== 1) {
        // A double click, or the answer to the first sign-up was lost: the same person wants the same link.
        await this.sendOrFail(() => this.sendVerification(existing))
        return { requiresVerification: true, user: null, sessionUserId: null }
      }
      await this.sendOrFail(() => this.mailer.send({
        to: email,
        subject: 'You already have a Reclaim account',
        body: `Someone tried to create a Reclaim account with this address. You already have one — log in at ${this.options.appOrigin}/login, or reset your password at ${this.options.appOrigin}/forgot-password if you have forgotten it. If this wasn't you, you can ignore this email.`,
        link: `${this.options.appOrigin}/login`,
      }))
      return { requiresVerification: true, user: null, sessionUserId: null }
    }
    const id = newId('user')
    const now = Date.now()
    const passwordHash = await hashPassword(input.password)
    // Google sign-in may have made the account while the password was being hashed.
    if (this.findUserByEmail(email)) return this.signUpLocked(input)
    this.db
      .prepare(
        `INSERT INTO users (id, email, email_verified, password_hash, first_name, last_name, company, created_at, terms_accepted_at, terms_version)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(id, email, this.options.requireEmailVerification ? 0 : 1, passwordHash, input.firstName.trim(), input.lastName.trim(), input.company.trim(), now, now, input.termsVersion)
    const user = this.findUserById(id)!
    if (this.options.requireEmailVerification) {
      await this.sendOrFail(() => this.sendVerification(user)).catch((err) => {
        // Nobody can have used it: the only way in was the email that didn't go out
        // (unless Google proved the address meanwhile, which is a real account).
        this.db.prepare("DELETE FROM users WHERE id = ? AND email_verified = 0 AND NOT EXISTS (SELECT 1 FROM identities WHERE user_id = users.id)").run(user.id)
        throw err
      })
      return { requiresVerification: true, user: null, sessionUserId: null }
    }
    return { requiresVerification: false, user: this.toPublic(user), sessionUserId: id }
  }

  private async sendOrFail(send: () => Promise<void>): Promise<void> {
    try {
      await send()
    } catch (err) {
      console.error('sign-up email failed:', mailErrorCode(err))
      throw new HttpError(503, 'We couldn’t send the confirmation email just now. No account was created. Try again in a few minutes.', 'mail_unavailable')
    }
  }

  /**
   * Sent after the answer, and a failure is only logged: an answer that waits
   * for (or fails with) the mail provider would say which addresses are registered.
   */
  private sendInBackground(mail: () => Promise<void>): void {
    void mail().catch((err) => console.error('email failed:', mailErrorCode(err)))
  }

  async sendVerification(user: UserRow): Promise<void> {
    const { token, hash } = newToken()
    const now = Date.now()
    this.db.prepare('INSERT INTO tokens (id, user_id, kind, created_at, expires_at) VALUES (?, ?, ?, ?, ?)').run(hash, user.id, 'verify', now, now + VERIFY_TTL_MS)
    const link = `${this.options.appOrigin}/verify-email?token=${token}`
    await this.mailer.send({
      to: user.email,
      subject: 'Confirm your email for Reclaim',
      body: `Hi ${user.first_name},\n\nConfirm this address to finish setting up your Reclaim account:\n\n${link}\n\nThe link works for 24 hours. If you did not create an account, ignore this email.`,
      link,
    })
  }

  async resendVerification(email: string): Promise<void> {
    const user = this.findUserByEmail(email)
    if (!user || user.email_verified === 1) return
    this.sendInBackground(() => this.sendVerification(user))
  }

  /**
   * The link alone isn't enough: the account's password is asked for too. A
   * link only proves someone can read that inbox, and links get forwarded. Without
   * the password, an attacker could (a) send a victim the link to the
   * attacker's own new account, so the victim is silently logged into it and
   * uploads their ledgers there; or (b) sign up with the victim's address and a
   * password the attacker knows, and wait for the victim to click "confirm".
   * A wrong password leaves the link unused, so the real owner can still use it.
   */
  async verifyEmail(token: string, password: string): Promise<UserRow> {
    const row = this.peekToken(token, 'verify')
    const user = this.findUserById(row.user_id)
    const ok = typeof password === 'string' && password.length <= 1024 && (await verifyPassword(password, user?.password_hash ?? null))
    if (!user || !ok) throw new HttpError(401, 'That password doesn’t match this account. Use the one you chose when you signed up.', 'invalid_credentials')
    this.consumeToken(token, 'verify')
    this.db.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').run(user.id)
    return this.findUserById(user.id)!
  }

  /** The user a verify link belongs to, for rate limits; null for a link that isn't one. */
  verifyTokenOwner(token: string): string | null {
    try {
      return this.peekToken(token, 'verify').user_id
    } catch {
      return null
    }
  }

  // ---------- log-in ----------

  async logIn(email: string, password: string): Promise<UserRow> {
    // Sign-up caps passwords at 256 characters; anything far longer is not a password, just hashing work.
    if (password.length > 1024) throw new HttpError(401, "That email and password don't match.", 'invalid_credentials')
    const user = this.findUserByEmail(email)
    const ok = await verifyPassword(password, user?.password_hash ?? null)
    if (!user || !ok) throw new HttpError(401, "That email and password don't match.", 'invalid_credentials')
    if (this.options.requireEmailVerification && user.email_verified !== 1) {
      throw new HttpError(403, 'Confirm your email address first — check your inbox for the link.', 'email_unverified')
    }
    return user
  }

  // ---------- sessions ----------

  createSession(userId: string, rememberMe: boolean): { token: string; maxAgeSeconds: number } {
    const { token, hash } = newToken()
    const now = Date.now()
    const ttl = rememberMe ? this.options.rememberMeMs : this.options.sessionMs
    this.db.prepare('INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(hash, userId, now, now + ttl)
    return { token, maxAgeSeconds: Math.floor(ttl / 1000) }
  }

  /**
   * Proof that the person at the keyboard is the account holder, for actions
   * that can't be undone. A stolen session cookie alone isn't enough: password
   * accounts re-enter the password; Google-only accounts must have signed in
   * within the last 15 minutes.
   */
  async confirmIdentity(user: UserRow, password: unknown, sessionToken: string | undefined): Promise<void> {
    if (user.password_hash) {
      const ok = typeof password === 'string' && password.length > 0 && password.length <= 1024 && (await verifyPassword(password, user.password_hash))
      if (!ok) throw new HttpError(401, 'That password doesn’t match this account.', 'invalid_credentials', { password: 'That password doesn’t match this account.' })
      return
    }
    const session = sessionToken ? (this.db.prepare('SELECT created_at FROM sessions WHERE id = ?').get(hashToken(sessionToken)) as { created_at: number } | undefined) : undefined
    if (!session || Date.now() - session.created_at > RECENT_SIGN_IN_MS) {
      throw new HttpError(403, 'For your safety, sign in with Google again, then delete the account within 15 minutes.', 'reauth_required')
    }
  }

  userForSession(token: string | undefined): UserRow | null {
    if (!token) return null
    const row = this.db.prepare('SELECT user_id, expires_at FROM sessions WHERE id = ?').get(hashToken(token)) as { user_id: string; expires_at: number } | undefined
    if (!row) return null
    if (row.expires_at < Date.now()) {
      this.db.prepare('DELETE FROM sessions WHERE id = ?').run(hashToken(token))
      return null
    }
    return this.findUserById(row.user_id)
  }

  revokeSession(token: string | undefined): void {
    if (token) this.db.prepare('DELETE FROM sessions WHERE id = ?').run(hashToken(token))
  }

  revokeAllSessions(userId: string): void {
    this.db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId)
  }

  // ---------- password reset ----------

  /** Always resolves; the caller responds identically whether or not the account exists. */
  async requestPasswordReset(email: string): Promise<void> {
    const user = this.findUserByEmail(email)
    if (!user) return
    const { token, hash } = newToken()
    const now = Date.now()
    this.db.prepare('INSERT INTO tokens (id, user_id, kind, created_at, expires_at) VALUES (?, ?, ?, ?, ?)').run(hash, user.id, 'reset', now, now + RESET_TTL_MS)
    const link = `${this.options.appOrigin}/reset-password?token=${token}`
    const mail: OutgoingMail = {
      to: user.email,
      subject: 'Reset your Reclaim password',
      body: `Hi ${user.first_name},\n\nUse this link to choose a new password:\n\n${link}\n\nIt works once, for one hour. If you did not ask for this, ignore this email — your password has not changed.`,
      link,
    }
    this.sendInBackground(() => this.mailer.send(mail))
  }

  async resetPassword(token: string, password: string, confirmPassword: string): Promise<UserRow> {
    const errors: Record<string, string> = {}
    if (typeof password !== 'string' || password.length < 8) errors.password = 'Use at least 8 characters.'
    else if (password.length > 256) errors.password = 'That password is too long.'
    if (confirmPassword !== password) errors.confirmPassword = 'The passwords do not match.'
    if (Object.keys(errors).length) throw new HttpError(400, 'Check the highlighted fields.', 'validation', errors)
    const row = this.consumeToken(token, 'reset')
    this.db.prepare('UPDATE users SET password_hash = ?, email_verified = 1 WHERE id = ?').run(await hashPassword(password), row.user_id)
    // A reset means "someone else may have had my password" — every other session goes,
    // and so does every other reset link already sent.
    this.revokeAllSessions(row.user_id)
    this.db.prepare("UPDATE tokens SET used_at = ? WHERE user_id = ? AND kind = 'reset' AND used_at IS NULL").run(Date.now(), row.user_id)
    return this.findUserById(row.user_id)!
  }

  /** Checks a link without using it up. */
  private peekToken(token: string, kind: 'verify' | 'reset'): { user_id: string } {
    const hash = hashToken(typeof token === 'string' ? token : '')
    const row = this.db.prepare('SELECT user_id, expires_at, used_at FROM tokens WHERE id = ? AND kind = ?').get(hash, kind) as
      | { user_id: string; expires_at: number; used_at: number | null }
      | undefined
    if (!row) throw new HttpError(400, 'This link is not valid. Request a new one.', 'token_invalid')
    if (row.used_at) throw new HttpError(400, 'This link has already been used. Request a new one.', 'token_used')
    if (row.expires_at < Date.now()) throw new HttpError(400, 'This link has expired. Request a new one.', 'token_expired')
    return { user_id: row.user_id }
  }

  private consumeToken(token: string, kind: 'verify' | 'reset'): { user_id: string } {
    const row = this.peekToken(token, kind)
    // Only one request can use a link, even if two arrive together.
    const used = this.db.prepare('UPDATE tokens SET used_at = ? WHERE id = ? AND used_at IS NULL').run(Date.now(), hashToken(token))
    if (Number(used.changes) !== 1) throw new HttpError(400, 'This link has already been used. Request a new one.', 'token_used')
    return row
  }

  // ---------- google identity ----------

  /**
   * Find or create the account behind a verified Google identity.
   *   - identity already linked → that account
   *   - email matches an existing account → link (Google verified the address,
   *     so this is the same person; a password-only account gains Google sign-in)
   *   - otherwise → new account, already verified, no password
   */
  userForGoogleIdentity(identity: { sub: string; email: string; emailVerified: boolean; givenName: string; familyName: string }, termsVersion: string | null): UserRow {
    if (!identity.emailVerified) throw new HttpError(403, 'Google reports this email address as unverified.', 'google_email_unverified')
    const email = normalizeEmail(identity.email)
    const linked = this.db.prepare("SELECT user_id FROM identities WHERE provider = 'google' AND subject = ?").get(identity.sub) as { user_id: string } | undefined
    if (linked) return this.findUserById(linked.user_id)!
    const now = Date.now()
    let user = this.findUserByEmail(email)
    if (!user) {
      const id = newId('user')
      this.db
        .prepare(
          `INSERT INTO users (id, email, email_verified, password_hash, first_name, last_name, company, created_at, terms_accepted_at, terms_version)
           VALUES (?, ?, 1, NULL, ?, ?, '', ?, ?, ?)`
        )
        .run(id, email, identity.givenName, identity.familyName, now, now, termsVersion)
      user = this.findUserById(id)!
    } else if (user.email_verified !== 1) {
      // Nobody ever proved they own this address: whoever signed up with it may
      // not be the person Google just verified. Their password and sessions go,
      // so a stranger who registered someone else's address first can't keep a
      // way into the account the real owner now signs in to.
      this.db.prepare('UPDATE users SET email_verified = 1, password_hash = NULL WHERE id = ?').run(user.id)
      this.revokeAllSessions(user.id)
      user = this.findUserById(user.id)!
    }
    this.db.prepare("INSERT INTO identities (provider, subject, user_id, email, created_at) VALUES ('google', ?, ?, ?, ?)").run(identity.sub, user.id, email, now)
    return user
  }
}
