import { createHash } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import type { AuthService } from './auth.ts'
import type { UserRow } from './db.ts'
import { HttpError, json, RateLimiter, type Request, type Response } from './http.ts'
import { KeyedLock } from './keyedLock.ts'
import { entitlementsFor, planOf, PLAN_PRICE_USD, type Plan } from './plans.ts'
import { StripeError, subscriptionIdOf, verifyWebhook, type StripeApi, type StripeSubscription } from './stripe.ts'

export type { StripeApi } from './stripe.ts'

/**
 * Paid plans through Stripe (test mode until the keys say otherwise).
 *
 *   POST /api/billing/subscribe  Free → Growth or Flat, with a payment method
 *                                Stripe.js created in the browser
 *   POST /api/billing/confirm    after the browser finished 3-D Secure
 *   POST /api/billing/change     Growth ↔ Flat, prorated and charged now
 *   POST /api/billing/cancel     paid access runs to the end of the period
 *   POST /api/billing/resume     undo a scheduled cancel
 *   POST /api/billing/card       new card on file; pays the open bill if one failed
 *   POST /api/billing/card/confirm  after 3-D Secure on that payment
 *   GET  /api/billing            plan, status, next bill date, success fees
 *   POST /api/billing/webhook    Stripe's events, signature-checked
 *
 * `users.plan` is only ever set from a subscription read back from Stripe,
 * never from what the browser says. The webhook keeps it true afterwards
 * (renewals, failed payments, the end of a cancelled period); the endpoints
 * above read the subscription right after changing it so the app can switch
 * at once instead of waiting for the event. Card numbers never reach this
 * server: it sees a `pm_…` id and stores only Stripe's customer and
 * subscription ids.
 *
 * Browser-entered settlement rows are retained for audit, but they are not
 * independent proof of a return. Success-fee invoicing is disabled until a
 * separately approved, matched fee event is implemented.
 */

export const PRICE_LOOKUP_KEYS: Record<PaidPlan, string> = { growth: 'reclaim_growth_monthly', flat: 'reclaim_flat_monthly' }
export type PaidPlan = Exclude<Plan, 'free'>

/** Statuses in which the plan's features stay on. past_due is Stripe's retry window. */
const PAID_STATUSES = new Set(['active', 'trialing', 'past_due'])
/** Statuses Stripe never charges again. Everything else can still take money. */
const ENDED_STATUSES = new Set(['canceled', 'incomplete_expired'])
/** Subscriptions whose card can be replaced (and, when a bill failed, paid with the new one). */
const CARD_STATUSES = new Set(['active', 'trialing', 'past_due', 'unpaid', 'paused'])
const OPEN_BILL_STATUSES = new Set(['past_due', 'unpaid'])
/** How long a price looked up from Stripe is sold from memory before it is checked again. */
const PRICE_TTL_MS = 10 * 60 * 1000
const SUCCESS_FEES_ENABLED = false

type AccountRow = {
  user_id: string
  stripe_customer_id: string
  stripe_subscription_id: string | null
  subscription_plan: string | null
  subscription_status: string | null
  current_period_end: number | null
  cancel_at_period_end: number
}

type FeeRow = {
  project_id: string
  finding_id: string
  settlement_key: string
  amount_cents: number
  fee_cents: number
  method: string
  reference: string
  settled_at: number
  recorded_at: number
  plan: string
  billable: number
  reason: string | null
  stripe_invoice_item_id: string | null
  voided_at: number | null
  stripe_credit_item_id: string | null
}

export interface BillingStatus {
  /** False when the server has no Stripe keys: nothing can be bought or charged. */
  configured: boolean
  plan: Plan
  status: string | null
  /** Milliseconds; when the next bill is due, or when paid access ends if cancelling. */
  currentPeriodEnd: number | null
  cancelAtPeriodEnd: boolean
  successFees: {
    rate: number
    /** Fees recorded this calendar month (UTC), in cents. */
    monthCents: number
    /** Fees recorded but not yet sent to Stripe, in cents. */
    unbilledCents: number
    lines: Array<{ projectId: string; findingId: string; amountCents: number; feeCents: number; method: string; reference: string; settledAt: number; recordedAt: number; billed: boolean; voided: boolean }>
  }
}

export interface Billing {
  /** Handles /api/billing/*; null for every other path. */
  route(req: Request): Promise<Response | null>
  /** Record customer-asserted settlements for audit; automatic success fees remain disabled. */
  recordRecoveries(userId: string, project: Record<string, unknown>, options?: { imported?: boolean }): void
  /** Resolves once background fee billing has finished (tests). */
  idle(): Promise<void>
  /**
   * Before an account is deleted: bill fees already owed, then end the
   * subscription now so nothing charges an account that no longer exists.
   * Throws (and the deletion stops) if Stripe can't be reached.
   */
  closeAccount(userId: string): Promise<void>
}

export interface BillingDependencies {
  db: DatabaseSync
  auth: AuthService
  stripe: StripeApi | null
  webhookSecret: string | null
  requireUser(req: Request): UserRow
}

export function createBilling({ db, auth, stripe, webhookSecret, requireUser }: BillingDependencies): Billing {
  db.exec(`
    -- One Stripe customer per account. No card data: Stripe holds it.
    CREATE TABLE IF NOT EXISTS billing_accounts (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      stripe_customer_id TEXT NOT NULL UNIQUE,
      stripe_subscription_id TEXT,
      subscription_plan TEXT,
      subscription_status TEXT,
      current_period_end INTEGER,
      cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    );
    -- Webhook events already handled (Stripe delivers at least once).
    CREATE TABLE IF NOT EXISTS billing_events (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      received_at INTEGER NOT NULL
    );
    -- Which plan a Stripe price id stands for, remembered for good: a price stays
    -- that plan for its subscribers after it is replaced or archived, and a renewal
    -- must not depend on Stripe answering a price search.
    CREATE TABLE IF NOT EXISTS billing_prices (
      price_id TEXT PRIMARY KEY,
      plan TEXT NOT NULL
    );
    -- Every settlement the server has seen, once, with the plan at that moment.
    CREATE TABLE IF NOT EXISTS recovery_fees (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      project_id TEXT NOT NULL,
      finding_id TEXT NOT NULL,
      settlement_key TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      fee_cents INTEGER NOT NULL,
      method TEXT NOT NULL,
      reference TEXT NOT NULL,
      settled_at INTEGER NOT NULL,
      recorded_at INTEGER NOT NULL,
      plan TEXT NOT NULL,
      billable INTEGER NOT NULL,
      reason TEXT,
      stripe_invoice_item_id TEXT,
      voided_at INTEGER,
      stripe_credit_item_id TEXT,
      PRIMARY KEY (user_id, project_id, finding_id, settlement_key)
    );
  `)

  // Earlier versions treated browser-entered settlements as fee events. Keep
  // their history, but quarantine every unbilled fee before any webhook or
  // account-close path can create a Stripe invoice item from it.
  db.exec("UPDATE recovery_fees SET billable = 0, fee_cents = 0, reason = 'customer_assertion_unmatched' WHERE stripe_invoice_item_id IS NULL AND billable = 1")

  const limiter = new RateLimiter(20, 60 * 60 * 1000)
  let background: Promise<void> = Promise.resolve()
  const priceCache = new Map<PaidPlan, { id: string; until: number }>()
  // One billing change at a time per account: a second subscribe waits for the
  // first and then sees its subscription, and a webhook can't write an older
  // copy of the subscription over a newer one.
  const locks = new KeyedLock()
  /** Accounts being deleted: nothing may be bought for them any more. */
  const closing = new Map<string, number>()

  const account = (userId: string) => db.prepare('SELECT * FROM billing_accounts WHERE user_id = ?').get(userId) as AccountRow | undefined
  const accountByCustomer = (customerId: string) => db.prepare('SELECT * FROM billing_accounts WHERE stripe_customer_id = ?').get(customerId) as AccountRow | undefined
  const hasPaidSubscription = (row: AccountRow | undefined): row is AccountRow & { stripe_subscription_id: string } =>
    Boolean(row?.stripe_subscription_id && row.subscription_status && PAID_STATUSES.has(row.subscription_status))

  const requireStripe = () => {
    if (!stripe) throw new HttpError(503, 'Paid plans aren’t switched on for this server yet. Nothing was charged.', 'billing_unavailable')
    return stripe
  }

  async function priceFor(plan: PaidPlan): Promise<string> {
    const cached = priceCache.get(plan)
    if (cached && cached.until > Date.now()) return cached.id
    const price = await requireStripe().findPrice(PRICE_LOOKUP_KEYS[plan])
    // A wrong price must never be charged: the amount on the site is the amount billed.
    if (!price || price.unitAmount !== PLAN_PRICE_USD[plan] * 100 || price.currency !== 'usd' || price.interval !== 'month') {
      console.error(`billing: Stripe price "${PRICE_LOOKUP_KEYS[plan]}" is missing or not $${PLAN_PRICE_USD[plan]}/month (run scripts/stripe-setup.ts)`)
      throw new HttpError(503, 'Paid plans aren’t set up correctly yet. Nothing was charged.', 'billing_misconfigured')
    }
    priceCache.set(plan, { id: price.id, until: Date.now() + PRICE_TTL_MS })
    rememberPrice(price.id, plan)
    return price.id
  }

  function rememberPrice(priceId: string, plan: PaidPlan): void {
    db.prepare('INSERT OR IGNORE INTO billing_prices (price_id, plan) VALUES (?, ?)').run(priceId, plan)
  }

  /**
   * The plan a subscription is on, from its price. Tried in order: prices
   * already remembered, the lookup key on the price itself, the plan written
   * into the subscription for that same price, then Stripe's price search.
   *
   * Null means Stripe answered and the price is none of ours. A search that
   * fails throws: not knowing is never the same as not paid.
   */
  async function planForSubscription(sub: StripeSubscription): Promise<PaidPlan | null> {
    const priceId = sub.priceId
    if (!priceId) return null
    const known = (db.prepare('SELECT plan FROM billing_prices WHERE price_id = ?').get(priceId) as { plan: string } | undefined)?.plan
    if (isPaidPlan(known)) return known
    let plan = PAID_PLANS.find((p) => PRICE_LOOKUP_KEYS[p] === sub.priceLookupKey) ?? null
    if (!plan && sub.metadata.reclaim_price_id === priceId && isPaidPlan(sub.metadata.reclaim_plan)) plan = sub.metadata.reclaim_plan
    if (!plan) {
      for (const candidate of PAID_PLANS) {
        if ((await requireStripe().findPrice(PRICE_LOOKUP_KEYS[candidate]))?.id === priceId) {
          plan = candidate
          break
        }
      }
    }
    if (plan) rememberPrice(priceId, plan)
    return plan
  }

  /**
   * Make the account match a subscription read from Stripe. Events about an
   * older subscription (say, an abandoned first attempt expiring) never
   * override a newer one that is paid up.
   */
  async function applySubscription(sub: StripeSubscription): Promise<AccountRow | null> {
    const row = accountByCustomer(sub.customer)
    if (!row) return null
    const active = PAID_STATUSES.has(sub.status)
    // A different subscription only takes over when it is paid and the current one is not;
    // a declined or abandoned attempt never touches the plan.
    if (row.stripe_subscription_id !== sub.id) {
      if (!active) return row
      if (hasPaidSubscription(row) && (await isStillPaid(row.stripe_subscription_id))) {
        await cancelDuplicate(row, sub)
        return row
      }
    }
    const before = planOf(auth.findUserById(row.user_id)?.plan)
    let plan = active ? await planForSubscription(sub) : null
    if (active && !plan) {
      // Paid, at a price Stripe says is none of ours: keep whatever plan the account
      // has rather than take away something that is being paid for.
      console.error(`billing: subscription ${sub.id} is ${sub.status} at an unrecognised price; its plan was kept`)
      const stated = isPaidPlan(sub.metadata.reclaim_plan) ? sub.metadata.reclaim_plan : null
      const stored = row.stripe_subscription_id === sub.id && isPaidPlan(row.subscription_plan) ? row.subscription_plan : null
      plan = stored ?? stated ?? (before === 'free' ? null : before)
    }
    const paid = active && plan !== null
    db.prepare(
      `UPDATE billing_accounts SET stripe_subscription_id = ?, subscription_plan = ?, subscription_status = ?, current_period_end = ?, cancel_at_period_end = ?, updated_at = ? WHERE user_id = ?`
    ).run(sub.id, plan ?? row.subscription_plan, sub.status, sub.currentPeriodEnd ? sub.currentPeriodEnd * 1000 : null, sub.cancelAtPeriodEnd ? 1 : 0, Date.now(), row.user_id)
    const after: Plan = paid ? plan! : sub.status === 'incomplete' || active ? before : 'free'
    if (after !== before) auth.setPlan(row.user_id, after)
    if (after === 'growth') queueBilling(row.user_id)
    if (!paid && (sub.status === 'canceled' || sub.status === 'unpaid')) {
      // The last period's fees still get billed, on a final invoice.
      queueBilling(row.user_id, { finalInvoice: true })
    }
    if (!active && sub.status !== 'incomplete' && row.stripe_subscription_id === sub.id && !closing.has(row.user_id)) {
      // Another subscription of this customer may still be paid for; then it is the plan.
      const other = (await requireStripe().listSubscriptions(row.stripe_customer_id)).find((s) => s.id !== sub.id && PAID_STATUSES.has(s.status))
      if (other) return applySubscription(other)
    }
    return account(row.user_id) ?? null
  }

  async function isStillPaid(subscriptionId: string): Promise<boolean> {
    try {
      return PAID_STATUSES.has((await requireStripe().retrieveSubscription(subscriptionId)).status)
    } catch (err) {
      if (err instanceof StripeError && err.code === 'resource_missing') return false
      throw err
    }
  }

  /**
   * A second paid subscription while the account already has one. The one
   * Reclaim made is stopped so it never renews; anything an operator set up by
   * hand in Stripe is left for them. Refunding what it charged is the operator's call.
   */
  async function cancelDuplicate(row: AccountRow, sub: StripeSubscription): Promise<void> {
    if (sub.metadata.reclaim_user_id !== row.user_id) {
      console.error(`billing: customer ${row.stripe_customer_id} has a second paid subscription ${sub.id} that Reclaim did not create; review it in Stripe`)
      return
    }
    await requireStripe().cancelSubscriptionNow(sub.id)
    console.error(`billing: cancelled duplicate subscription ${sub.id} of customer ${row.stripe_customer_id}; review it for a refund`)
  }

  async function ensureCustomer(user: UserRow): Promise<AccountRow> {
    const existing = account(user.id)
    if (existing) return existing
    const customer = await requireStripe().createCustomer({ email: user.email, name: `${user.first_name} ${user.last_name}`.trim(), userId: user.id }, `reclaim-customer-${user.id}`)
    db.prepare('INSERT INTO billing_accounts (user_id, stripe_customer_id, cancel_at_period_end, updated_at) VALUES (?, ?, 0, ?)').run(user.id, customer.id, Date.now())
    return account(user.id)!
  }

  // ---------- success fees ----------

  const settlementKey = (s: Settlement) => createHash('sha256').update(`${s.method}|${s.reference.trim().toLowerCase()}|${s.appliedToBill?.trim() ?? ''}`).digest('hex').slice(0, 32)

  function recordRecoveries(userId: string, project: Record<string, unknown>, options: { imported?: boolean } = {}): void {
    const projectId = typeof project.id === 'string' ? project.id : null
    if (!projectId) return
    const plan = planOf(auth.findUserById(userId)?.plan)
    const env = (project.environment ?? {}) as { result?: { findings?: Array<Record<string, unknown>> }; caseStates?: Record<string, { recoverySettlements?: Settlement[] | null; recoveryVerification?: Settlement | null }> }
    const findings = new Map((env.result?.findings ?? []).map((f) => [f.id as string, f]))
    const now = Date.now()
    const seen = new Set<string>()
    const insert = db.prepare(
      `INSERT OR IGNORE INTO recovery_fees (user_id, project_id, finding_id, settlement_key, amount_cents, fee_cents, method, reference, settled_at, recorded_at, plan, billable, reason)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    for (const [findingId, state] of Object.entries(env.caseStates ?? {})) {
      if (!state || typeof state !== 'object') continue
      const finding = findings.get(findingId)
      if (!finding) continue
      for (const s of validSettlements(state)) {
        const key = settlementKey(s)
        seen.add(`${findingId}|${key}`)
        const amountCents = Math.round(s.amount * 100)
        const usd = currencyOf(finding) === 'USD'
        // The plan at the moment the server first sees the money, not later.
        // A project is still browser-authored. Even a bank/accounting reference in
        // that JSON is a customer assertion, not an independently matched return.
        // Keep the record for review, but never create an invoiceable fee from it.
        const reason = options.imported ? 'imported_customer_assertion' : !usd ? 'not_usd' : 'customer_assertion_unmatched'
        insert.run(userId, projectId, findingId, key, amountCents, 0, s.method, s.reference.trim().slice(0, 200), s.settledAt, now, plan, 0, reason)
      }
    }
    // A settlement no longer in the case (reopened, reversed, corrected) stops being billable.
    const live = db.prepare('SELECT * FROM recovery_fees WHERE user_id = ? AND project_id = ? AND voided_at IS NULL').all(userId, projectId) as FeeRow[]
    const voidRow = db.prepare('UPDATE recovery_fees SET voided_at = ? WHERE user_id = ? AND project_id = ? AND finding_id = ? AND settlement_key = ?')
    for (const row of live) if (!seen.has(`${row.finding_id}|${row.settlement_key}`)) voidRow.run(now, userId, projectId, row.finding_id, row.settlement_key)
    // Success-fee billing remains disabled until attribution, independent match,
    // reversal handling and customer approval have an authoritative workflow.
  }

  function queueBilling(userId: string, options: { finalInvoice?: boolean } = {}): void {
    if (!stripe) return
    background = background.then(() => billFees(userId, options)).catch((err) => {
      // Unbilled rows stay unbilled and are retried on the next save or event.
      console.error('billing: success-fee sync failed:', err instanceof Error ? err.message : 'unknown error')
    })
  }

  async function billFees(userId: string, { finalInvoice = false }: { finalInvoice?: boolean } = {}): Promise<void> {
    // No success-fee invoice can be generated until a separate, independently
    // matched and approved fee event exists. Existing billed items require
    // operator review; this migration never changes external Stripe records.
    if (!SUCCESS_FEES_ENABLED) return
    const api = stripe
    const row = account(userId)
    if (!api || !row) return
    const subscriptionId = hasPaidSubscription(row) ? row.stripe_subscription_id : null
    // New fees go out while there is a subscription to carry them, or on the final invoice.
    if (subscriptionId || finalInvoice) {
      const unbilled = db.prepare('SELECT * FROM recovery_fees WHERE user_id = ? AND billable = 1 AND fee_cents > 0 AND voided_at IS NULL AND stripe_invoice_item_id IS NULL').all(userId) as FeeRow[]
      for (const fee of unbilled) {
        const item = await api.createInvoiceItem(
          {
            customerId: row.stripe_customer_id,
            subscriptionId,
            amountCents: fee.fee_cents,
            description: `Reclaim success fee: 10% of $${(fee.amount_cents / 100).toFixed(2)} recovered (${fee.method}, ref. ${fee.reference.slice(0, 60)})`,
            metadata: { reclaim_user_id: userId, project_id: fee.project_id, finding_id: fee.finding_id, settlement: fee.settlement_key },
          },
          `reclaim-fee-${userId}-${fee.project_id}-${fee.finding_id}-${fee.settlement_key}`
        )
        db.prepare('UPDATE recovery_fees SET stripe_invoice_item_id = ? WHERE user_id = ? AND project_id = ? AND finding_id = ? AND settlement_key = ?').run(item.id, userId, fee.project_id, fee.finding_id, fee.settlement_key)
      }
    }
    // Voided after billing: remove the pending item, or credit it back if it was already invoiced.
    const voided = db.prepare('SELECT * FROM recovery_fees WHERE user_id = ? AND voided_at IS NOT NULL AND stripe_invoice_item_id IS NOT NULL AND stripe_credit_item_id IS NULL').all(userId) as FeeRow[]
    for (const fee of voided) {
      const removed = await api.deleteInvoiceItem(fee.stripe_invoice_item_id!)
      const credit = removed
        ? 'deleted'
        : (
            await api.createInvoiceItem(
              { customerId: row.stripe_customer_id, subscriptionId, amountCents: -fee.fee_cents, description: `Reclaim success fee reversed (ref. ${fee.reference.slice(0, 60)})`, metadata: { reclaim_user_id: userId, reverses: fee.stripe_invoice_item_id! } },
              `reclaim-fee-credit-${fee.stripe_invoice_item_id}`
            )
          ).id
      db.prepare('UPDATE recovery_fees SET stripe_credit_item_id = ? WHERE user_id = ? AND project_id = ? AND finding_id = ? AND settlement_key = ?').run(credit, userId, fee.project_id, fee.finding_id, fee.settlement_key)
    }
    if (finalInvoice) await api.invoicePendingItems(row.stripe_customer_id)
  }

  function status(user: UserRow): BillingStatus {
    const row = account(user.id)
    const fees = db.prepare('SELECT * FROM recovery_fees WHERE user_id = ? AND billable = 1 ORDER BY recorded_at DESC').all(user.id) as FeeRow[]
    const d = new Date()
    const monthStart = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)
    const active = fees.filter((f) => f.voided_at === null)
    return {
      configured: stripe !== null,
      plan: planOf(user.plan),
      status: row?.subscription_status ?? null,
      currentPeriodEnd: row && hasPaidSubscription(row) ? row.current_period_end : null,
      cancelAtPeriodEnd: Boolean(row && hasPaidSubscription(row) && row.cancel_at_period_end),
      successFees: {
        rate: 0.1,
        monthCents: active.filter((f) => f.recorded_at >= monthStart).reduce((s, f) => s + f.fee_cents, 0),
        unbilledCents: active.filter((f) => !f.stripe_invoice_item_id).reduce((s, f) => s + f.fee_cents, 0),
        lines: fees.slice(0, 50).map((f) => ({ projectId: f.project_id, findingId: f.finding_id, amountCents: f.amount_cents, feeCents: f.fee_cents, method: f.method, reference: f.reference, settledAt: f.settled_at, recordedAt: f.recorded_at, billed: Boolean(f.stripe_invoice_item_id), voided: f.voided_at !== null })),
      },
    }
  }

  const answer = (userId: string, extra: Record<string, unknown> = {}) => {
    const user = auth.findUserById(userId)!
    return json(200, { ...extra, user: auth.toPublic(user), entitlements: entitlementsFor(planOf(user.plan), 0), billing: status(user) })
  }

  /** Card problems are the cardholder's to fix; Stripe writes those messages for them. Anything else stays generic. */
  const failed = (err: unknown, plan: Plan): never => {
    if (err instanceof HttpError) throw err
    const stay = `You’re still on ${PLAN_NAME[plan]}.`
    if (err instanceof StripeError && err.type === 'card_error') throw new HttpError(402, `${err.message} ${stay}`, 'card_declined')
    // A pm_… id from another Stripe account (publishable and secret keys that don't match).
    if (err instanceof StripeError && err.code === 'resource_missing' && /PaymentMethod/.test(err.message)) throw new HttpError(402, `That card couldn’t be used. Enter it again. ${stay}`, 'card_unusable')
    console.error('billing: Stripe call failed:', err instanceof StripeError ? `${err.type} ${err.code ?? ''}` : err instanceof Error ? err.message : 'unknown')
    throw new HttpError(502, `We couldn’t reach our payment provider. Nothing changed — ${stay.toLowerCase()} Try again in a minute.`, 'billing_failed')
  }

  const paidPlanFrom = (value: unknown): PaidPlan => {
    if (value !== 'growth' && value !== 'flat') throw new HttpError(400, 'Choose Growth or Flat.', 'validation')
    return value
  }

  async function route(req: Request): Promise<Response | null> {
    const path = req.url.pathname
    if (path !== '/api/billing' && !path.startsWith('/api/billing/')) return null
    const method = req.method

    if (path === '/api/billing/webhook' && method === 'POST') {
      if (!stripe || !webhookSecret) throw new HttpError(503, 'Billing is not configured.', 'billing_unavailable')
      const raw = await req.text()
      let event
      try {
        event = verifyWebhook(raw, req.headers['stripe-signature'] as string | undefined, webhookSecret)
      } catch {
        throw new HttpError(400, 'Invalid signature.', 'bad_signature')
      }
      if (db.prepare('SELECT 1 FROM billing_events WHERE id = ?').get(event.id)) return json(200, { received: true, duplicate: true })
      const subscriptionId = event.type.startsWith('customer.subscription.') || event.type.startsWith('invoice.') ? subscriptionIdOf(event.data.object) : null
      // The payload is only a pointer: the subscription is read back from Stripe.
      // A failure here answers 500 and the event is not recorded, so Stripe sends it again.
      if (subscriptionId) {
        const customer = event.data.object.customer
        const owner = typeof customer === 'string' ? accountByCustomer(customer)?.user_id : undefined
        await locks.run(owner ?? subscriptionId, async () => applySubscription(await stripe.retrieveSubscription(subscriptionId)))
      }
      db.prepare('INSERT OR IGNORE INTO billing_events (id, type, received_at) VALUES (?, ?, ?)').run(event.id, event.type, Date.now())
      return json(200, { received: true })
    }

    const user = requireUser(req)

    if (path === '/api/billing' && method === 'GET') {
      return json(200, status(user))
    }

    if (method !== 'POST') throw new HttpError(404, 'Not found.')
    if (!limiter.check(user.id)) throw new HttpError(429, 'Too many billing changes. Wait an hour and try again.', 'rate_limited')
    requireStripe()
    const body = (req.headers['content-type'] ?? '').includes('application/json') ? await req.json<Record<string, unknown>>() : {}
    return locks.run(user.id, () => {
      // Whatever held the lock may have been this account's deletion.
      const fresh = auth.findUserById(user.id)
      if (!fresh || (closing.get(user.id) ?? 0) > Date.now()) throw new HttpError(409, 'This account is being deleted. Nothing was charged.', 'account_closing')
      return change(path, fresh, body)
    })
  }

  const paymentMethodFrom = (value: unknown): string => {
    if (typeof value !== 'string' || !/^pm_\w{3,}$/.test(value)) throw new HttpError(400, 'The card wasn’t verified. Enter it again.', 'validation')
    return value
  }

  /**
   * Before a new subscription is made, every earlier one is settled: a paid one
   * becomes the plan (and nothing more is bought), an attempt that was never
   * paid is cancelled so its 3-D Secure page can't charge later. Returns an
   * identical attempt still waiting for the bank, which is simply used again.
   */
  async function settleEarlier(row: AccountRow, priceId: string, paymentMethodId: string): Promise<StripeSubscription | null> {
    const api = requireStripe()
    const open = (await api.listSubscriptions(row.stripe_customer_id)).filter((s) => !ENDED_STATUSES.has(s.status))
    const adopt = async (paid: StripeSubscription): Promise<never> => {
      await applySubscription(paid)
      throw new HttpError(409, 'You already have a paid plan. Change it from Settings.', 'already_subscribed')
    }
    const paid = open.find((s) => PAID_STATUSES.has(s.status))
    if (paid) await adopt(paid)
    const same = open.find((s) => s.status === 'incomplete' && s.priceId === priceId && s.defaultPaymentMethod === paymentMethodId && s.paymentIntent?.status === 'requires_action' && s.paymentIntent.clientSecret)
    for (const earlier of open) {
      if (earlier.id === same?.id) continue
      // Read again right before cancelling: the customer may be finishing it in another tab.
      const now = await api.retrieveSubscription(earlier.id)
      if (PAID_STATUSES.has(now.status)) await adopt(now)
      if (!ENDED_STATUSES.has(now.status)) await api.cancelSubscriptionNow(now.id)
    }
    return same ?? null
  }

  async function change(path: string, user: UserRow, body: Record<string, unknown>): Promise<Response> {
    const api = requireStripe()
    const current = planOf(user.plan)

    if (path === '/api/billing/subscribe') {
      const plan = paidPlanFrom(body.plan)
      const paymentMethodId = paymentMethodFrom(body.paymentMethodId)
      if (hasPaidSubscription(account(user.id))) throw new HttpError(409, 'You already have a paid plan. Change it from Settings.', 'already_subscribed')
      try {
        const priceId = await priceFor(plan)
        const row = await ensureCustomer(user)
        const waiting = await settleEarlier(row, priceId, paymentMethodId)
        if (!waiting) await api.attachPaymentMethod(paymentMethodId, row.stripe_customer_id)
        // The last subscription is part of the key: a retry of one attempt is the same
        // request to Stripe, an attempt after it was cancelled is a new one.
        const sub = waiting ?? (await api.createSubscription({ customerId: row.stripe_customer_id, priceId, paymentMethodId, userId: user.id, plan }, `reclaim-sub-${user.id}-${plan}-${paymentMethodId}-${account(user.id)?.stripe_subscription_id ?? 'first'}`))
        if (sub.status === 'incomplete' && sub.paymentIntent?.status === 'requires_action' && sub.paymentIntent.clientSecret) {
          db.prepare('UPDATE billing_accounts SET stripe_subscription_id = ?, subscription_status = ?, updated_at = ? WHERE user_id = ?').run(sub.id, sub.status, Date.now(), user.id)
          return json(200, { status: 'requires_action', clientSecret: sub.paymentIntent.clientSecret, subscriptionId: sub.id })
        }
        if (!PAID_STATUSES.has(sub.status)) {
          // Declined: drop the half-made subscription so it never charges later.
          await api.cancelSubscriptionNow(sub.id).catch(() => {})
          throw new HttpError(402, `Your card was declined, so nothing was charged. You’re still on ${PLAN_NAME[current]}.`, 'card_declined')
        }
        await applySubscription(sub)
        return answer(user.id, { status: 'active' })
      } catch (err) {
        return failed(err, current)
      }
    }

    if (path === '/api/billing/confirm') {
      const row = account(user.id)
      if (!row?.stripe_subscription_id || body.subscriptionId !== row.stripe_subscription_id) throw new HttpError(404, 'No payment is waiting.', 'not_found')
      try {
        const sub = await api.retrieveSubscription(row.stripe_subscription_id)
        if (sub.customer !== row.stripe_customer_id) throw new HttpError(404, 'No payment is waiting.', 'not_found')
        await applySubscription(sub)
        if (!PAID_STATUSES.has(sub.status)) throw new HttpError(402, `The payment wasn’t completed, so nothing was charged. You’re still on ${PLAN_NAME[current]}.`, 'payment_incomplete')
        return answer(user.id, { status: 'active' })
      } catch (err) {
        return failed(err, current)
      }
    }

    if (path === '/api/billing/card' || path === '/api/billing/card/confirm') {
      const confirming = path === '/api/billing/card/confirm'
      const paymentMethodId = confirming ? null : paymentMethodFrom(body.paymentMethodId)
      const row = account(user.id)
      if (!row?.stripe_subscription_id || !CARD_STATUSES.has(row.subscription_status ?? '')) throw new HttpError(409, 'There is no subscription to update. Choose a plan to subscribe.', 'no_subscription')
      if (confirming && body.subscriptionId !== row.stripe_subscription_id) throw new HttpError(404, 'No payment is waiting.', 'not_found')
      try {
        return await updateCard(user, row.stripe_customer_id, row.stripe_subscription_id, paymentMethodId)
      } catch (err) {
        return failed(err, current)
      }
    }

    const row = account(user.id)
    if (!hasPaidSubscription(row)) throw new HttpError(409, 'You’re on Free. Choose a plan to subscribe.', 'no_subscription')

    if (path === '/api/billing/change') {
      const plan = paidPlanFrom(body.plan)
      try {
        let sub = await api.retrieveSubscription(row.stripe_subscription_id)
        if ((await planForSubscription(sub)) === plan) {
          if (sub.cancelAtPeriodEnd) sub = await api.setCancelAtPeriodEnd(sub.id, false)
        } else {
          if (!sub.itemId) throw new Error('subscription has no item')
          sub = await api.changeSubscriptionPrice(sub.id, sub.itemId, await priceFor(plan))
          if (sub.pendingUpdate) throw new HttpError(402, `The payment for the switch didn’t go through, so your plan didn’t change. You’re still on ${PLAN_NAME[current]}. Update your card and try again.`, 'card_declined')
        }
        await applySubscription(sub)
        return answer(user.id, { status: 'active' })
      } catch (err) {
        return failed(err, current)
      }
    }

    if (path === '/api/billing/cancel' || path === '/api/billing/resume') {
      try {
        await applySubscription(await api.setCancelAtPeriodEnd(row.stripe_subscription_id, path === '/api/billing/cancel'))
        return answer(user.id)
      } catch (err) {
        return failed(err, current)
      }
    }

    throw new HttpError(404, 'Not found.')
  }

  /** Puts a card on the subscription (or, with none given, re-reads it after 3-D Secure) and pays a bill that failed. */
  async function updateCard(user: UserRow, customerId: string, subscriptionId: string, paymentMethodId: string | null): Promise<Response> {
    const api = requireStripe()
    let sub: StripeSubscription
    if (paymentMethodId) {
      await api.attachPaymentMethod(paymentMethodId, customerId)
      sub = await api.setSubscriptionPaymentMethod(subscriptionId, paymentMethodId)
      if (OPEN_BILL_STATUSES.has(sub.status) && sub.latestInvoiceId) {
        try {
          await api.payInvoice(sub.latestInvoiceId, paymentMethodId)
        } catch (err) {
          // Declined, wants 3-D Secure, or was paid meanwhile: the subscription says which.
          if (!(err instanceof StripeError && (err.status === 402 || err.status === 400))) throw err
        }
        sub = await api.retrieveSubscription(subscriptionId)
      }
    } else {
      sub = await api.retrieveSubscription(subscriptionId)
    }
    await applySubscription(sub)
    if (!OPEN_BILL_STATUSES.has(sub.status)) return answer(user.id, { status: sub.status })
    if (paymentMethodId && sub.paymentIntent?.status === 'requires_action' && sub.paymentIntent.clientSecret) {
      return json(200, { status: 'requires_action', clientSecret: sub.paymentIntent.clientSecret, subscriptionId: sub.id })
    }
    throw new HttpError(402, 'The new card is saved, but the overdue payment was declined or not completed. Try another card.', 'payment_incomplete')
  }

  async function closeAccount(userId: string): Promise<void> {
    await locks.run(userId, () => closeLocked(userId))
  }

  async function closeLocked(userId: string): Promise<void> {
    const row = account(userId)
    // Held until the rows are gone; short enough that a deletion that fails later doesn't lock billing.
    closing.set(userId, Date.now() + 60_000)
    if (!row) return
    if (!stripe) {
      closing.delete(userId)
      if (row.stripe_subscription_id && CARD_STATUSES.has(row.subscription_status ?? '')) throw new HttpError(503, 'Your subscription can’t be cancelled on this server right now, so the account wasn’t deleted. Contact us and we’ll cancel it.', 'billing_unavailable')
      return
    }
    await background
    try {
      // Asked of Stripe rather than read from the one tracked id, so nothing that could
      // still charge (a duplicate, an unpaid or unfinished attempt) outlives the account.
      const open = (await stripe.listSubscriptions(row.stripe_customer_id).catch((err: unknown) => {
        // The customer is gone from Stripe, so nothing of theirs can charge.
        if (err instanceof StripeError && err.code === 'resource_missing') return []
        throw err
      })).filter((s) => !ENDED_STATUSES.has(s.status))
      const paid = open.some((s) => PAID_STATUSES.has(s.status))
      await billFees(userId, paid ? {} : { finalInvoice: true })
      for (const sub of open) {
        try {
          await stripe.cancelSubscriptionNow(sub.id, PAID_STATUSES.has(sub.status) ? { invoiceNow: true } : {})
        } catch (err) {
          // Ended on Stripe's side between the list and now.
          if (!(err instanceof StripeError && err.code === 'resource_missing')) throw err
        }
      }
    } catch (err) {
      closing.delete(userId)
      console.error('billing: closing account failed:', err instanceof Error ? err.message : 'unknown')
      throw new HttpError(502, 'We couldn’t cancel your subscription with our payment provider, so the account wasn’t deleted. Try again in a minute.', 'billing_failed')
    }
  }

  return { route, recordRecoveries, idle: () => background, closeAccount }
}

/** What an account's billing looks like in its data export. Stripe's own ids are left out. */
export function exportBilling(db: DatabaseSync, user: Pick<UserRow, 'id' | 'plan'>) {
  const has = (table: string) => db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(table) !== undefined
  const row = has('billing_accounts') ? (db.prepare('SELECT * FROM billing_accounts WHERE user_id = ?').get(user.id) as AccountRow | undefined) : undefined
  const fees = has('recovery_fees') ? (db.prepare('SELECT * FROM recovery_fees WHERE user_id = ? ORDER BY recorded_at').all(user.id) as FeeRow[]) : []
  // A settlement's date was typed in a browser, so it may not be a date at all.
  const iso = (at: number | null) => (at === null || Number.isNaN(new Date(at).getTime()) ? null : new Date(at).toISOString())
  return {
    plan: planOf(user.plan),
    subscription: row?.subscription_status
      ? { plan: row.subscription_plan, status: row.subscription_status, currentPeriodEnd: iso(row.current_period_end), cancelAtPeriodEnd: row.cancel_at_period_end === 1 }
      : null,
    recordedReturns: fees.map((f) => ({ auditId: f.project_id, findingId: f.finding_id, amountCents: f.amount_cents, feeCents: f.fee_cents, method: f.method, reference: f.reference, settledAt: iso(f.settled_at), recordedAt: iso(f.recorded_at), plan: f.plan, billable: f.billable === 1, reason: f.reason, voidedAt: iso(f.voided_at) })),
  }
}

const PAID_PLANS: PaidPlan[] = ['growth', 'flat']
const isPaidPlan = (value: unknown): value is PaidPlan => value === 'growth' || value === 'flat'

const PLAN_NAME: Record<Plan, string> = { free: 'Free', growth: 'Growth', flat: 'Flat' }

interface Settlement {
  amount: number
  method: string
  source: string
  reference: string
  settledAt: number
  appliedToBill?: string
  /** Set when the return bounced or was reversed (src/ledger/caseState.ts). */
  reversal?: unknown
}

/**
 * Returned value only: cash that settled, or a credit/offset applied to a named
 * bill. Mirrors src/recovery/financials.ts validSettlements (that module uses
 * `@/` imports the plain-node server cannot load); billing.test.ts checks the two agree.
 */
export function validSettlements(state: { recoverySettlements?: Settlement[] | null; recoveryVerification?: Settlement | null }): Settlement[] {
  const all = state.recoverySettlements ?? (state.recoveryVerification ? [state.recoveryVerification] : [])
  return (Array.isArray(all) ? all : []).filter(
    (e) =>
      !!e &&
      // A return that bounced or was reversed is history, not money back.
      !e.reversal &&
      typeof e.amount === 'number' &&
      Number.isFinite(e.amount) &&
      e.amount > 0 &&
      Number.isFinite(e.settledAt) &&
      e.settledAt > 0 &&
      typeof e.reference === 'string' &&
      Boolean(e.reference.trim()) &&
      ['bank', 'accounting', 'document', 'manual'].includes(e.source) &&
      (e.method === 'refund' || ((e.method === 'credit' || e.method === 'offset') && typeof e.appliedToBill === 'string' && Boolean(e.appliedToBill.trim())))
  )
}

/** Same rule as the workspace's recovered total (src/workspace/selectors.ts currencyOf). */
function currencyOf(finding: Record<string, unknown>): string {
  if (typeof finding.currency === 'string' && finding.currency) return finding.currency
  const obligation = (finding.evidence as { obligation?: { reference?: string; confirmedBy?: string; currency?: string } } | undefined)?.obligation
  if (obligation?.reference?.trim() && obligation.confirmedBy?.trim() && obligation.currency?.trim()) return obligation.currency.trim().toUpperCase()
  return 'Unknown'
}
