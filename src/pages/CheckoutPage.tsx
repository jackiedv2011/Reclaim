import { useEffect, useState } from 'react'
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js'
import type { Stripe, StripeCardElement, StripeCardElementChangeEvent, StripeCardElementOptions, StripeElementsOptions } from '@stripe/stripe-js'
import { ArrowLeft, BadgeCheck, Check, CreditCard, Lock, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/lib/auth/AuthContext'
import { PLAN_LABEL, PLAN_PITCH, PLAN_PRICE_USD, PLAN_SUCCESS_FEE, FLAT_BREAK_EVEN, planOf, type Plan } from '@/lib/plans'
import { getStripe, STRIPE_IS_TEST_MODE } from '@/billing/stripe'
import { changePlan, confirmSubscription, fetchBilling, subscribe, type BillingResult, type BillingStatus } from '@/billing/api'
import { UpdateCardForm } from '@/components/billing/UpdateCardForm'
import { ReclaimLogo } from '@/components/ReclaimLogo'
import { LEGAL_CONTACT_EMAIL } from '@/legal/terms'
import { useTheme } from '@/workspace/theme'
import '@/workspace/workspace.css'

type PaidPlan = Exclude<Plan, 'free'>

const COUNTRIES = ['United States', 'Canada', 'United Kingdom', 'Australia', 'Ireland', 'New Zealand', 'Other']
const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

function planFromUrl(): PaidPlan | null {
  const p = new URLSearchParams(window.location.search).get('plan')
  return p === 'growth' || p === 'flat' ? p : null
}

/** `/checkout?card=update`: a subscriber replacing the card on file. */
const isCardUpdate = () => new URLSearchParams(window.location.search).get('card') === 'update'

/**
 * The server has no Stripe key (a pilot or staging box): nothing can be bought, so the page says that and loads no
 * card form. Stripe.js is only requested once the server reports billing is configured.
 */
function BillingOff() {
  return (
    <div className="wk-card" data-testid="checkout-billing-off" role="status">
      <p style={{ fontWeight: 500 }}>Paid plans aren’t switched on yet.</p>
      <p className="wk-dim" style={{ marginTop: 6, fontSize: 13.5 }}>
        Nothing was charged and no card is needed. Everything on your current plan keeps working.
      </p>
      <p className="wk-dim" style={{ marginTop: 6, fontSize: 13.5 }}>
        Want every finding in your file now? Email <a href={`mailto:${LEGAL_CONTACT_EMAIL}?subject=${encodeURIComponent('Early access to a paid plan')}`}>{LEGAL_CONTACT_EMAIL}</a> to ask for early access.
      </p>
    </div>
  )
}

/** What the server says about billing, before any card form is shown. */
function BillingGate({ billing, children }: { billing: BillingStatus | null | undefined; children: React.ReactNode }) {
  if (billing === undefined) return <div className="wk-card" aria-busy="true"><p className="wk-dim">Checking whether paid plans are available…</p></div>
  if (billing === null) {
    return (
      <div className="wk-alert" role="alert">
        <p>Couldn’t check whether paid plans are available. Reload this page. Nothing was charged.</p>
      </div>
    )
  }
  return billing.configured ? <>{children}</> : <BillingOff />
}

/** The card iframe can't see the page's @font-face, so Stripe is handed the self-hosted Geist. One object, so Elements never sees its options change. */
const ELEMENTS_OPTIONS: StripeElementsOptions = { fonts: [{ family: 'Geist', src: `url(${window.location.origin}/fonts/geist-latin.woff2)` }] }

/** Stripe's card field lives in an iframe and cannot read CSS variables, so it is handed the resolved colours. */
function cardOptions(): StripeCardElementOptions {
  const probe = document.querySelector('.wk') ?? document.documentElement
  const css = getComputedStyle(probe)
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
  return {
    hidePostalCode: true,
    style: {
      base: { fontFamily: 'Geist, system-ui, sans-serif', fontSize: '15px', color: v('--text', '#111'), iconColor: v('--text-muted', '#777'), '::placeholder': { color: v('--text-muted', '#888') } },
      invalid: { color: v('--danger', '#c33'), iconColor: v('--danger', '#c33') },
    },
  }
}

interface Receipt {
  brand: string
  last4: string
}

function PaymentForm({ plan, email, defaultName, theme, onDone }: { plan: PaidPlan; email: string; defaultName: string; theme: string; onDone: (r: Receipt) => void }) {
  const { refreshAccount } = useAuth()
  const stripe = useStripe()
  const elements = useElements()
  const [name, setName] = useState(defaultName)
  const [country, setCountry] = useState('United States')
  const [postal, setPostal] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [cardComplete, setCardComplete] = useState(false)
  const [cardError, setCardError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  // Read after mount (and on a theme change): before that the themed wrapper isn't in the page,
  // and the card field would get the light theme's text colour on a dark page.
  const [options, setOptions] = useState<StripeCardElementOptions>(cardOptions)
  useEffect(() => setOptions(cardOptions()), [theme])

  const errors = {
    name: !name.trim() ? 'Enter the name on the card.' : null,
    postal: !postal.trim() ? 'Enter a ZIP or postal code.' : null,
    card: cardError ?? (!cardComplete ? 'Enter your card details.' : null),
    agreed: !agreed ? 'Please agree to the subscription terms.' : null,
  }
  const show = (key: keyof typeof errors) => (submitted ? errors[key] : null)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    setFormError(null)
    if (Object.values(errors).some(Boolean) || !stripe || !elements) return
    const card = elements.getElement(CardElement)
    if (!card) return
    setBusy(true)
    try {
      await pay(stripe, card)
    } catch {
      // Stripe.js throws when it can't be reached; the server may or may not have been asked.
      await refreshAccount()
      setFormError('Couldn’t reach our payment provider. Check Settings to see whether your plan changed before trying again.')
    } finally {
      setBusy(false)
    }
  }

  const pay = async (stripe: Stripe, card: StripeCardElement) => {
    // The card number is entered in Stripe's own iframe and turned into a token
    // there; it never passes through Reclaim's code or server.
    const result = await stripe.createPaymentMethod({
      type: 'card',
      card,
      billing_details: { name: name.trim(), email, address: { postal_code: postal.trim() } },
    })
    if (result.error || !result.paymentMethod.card) {
      setFormError(result.error?.message ?? 'That card could not be verified. Check the details and try again.')
      return
    }
    // The server starts the subscription with Stripe and reads it back; the plan only changes if Stripe says it's paid.
    let outcome: BillingResult = await subscribe(plan, result.paymentMethod.id)
    if (outcome.ok && 'requiresAction' in outcome) {
      const { subscriptionId } = outcome
      const challenge = await stripe.confirmCardPayment(outcome.clientSecret)
      outcome = challenge.error ? { ok: false, message: `${challenge.error.message ?? 'Your bank didn’t approve the payment.'} Nothing was charged, and your plan hasn’t changed.` } : await confirmSubscription(subscriptionId)
    }
    await refreshAccount()
    if (!outcome.ok) {
      setFormError(outcome.message)
      return
    }
    onDone({ brand: result.paymentMethod.card.brand, last4: result.paymentMethod.card.last4 })
  }

  return (
    <form className="wk-checkout-form" onSubmit={submit} noValidate>
      <fieldset>
        <legend className="wk-label">Contact</legend>
        <div className="wk-field">
          <label htmlFor="co-email">Email</label>
          <input id="co-email" className="wk-input" value={email} readOnly />
          <span className="wk-field-hint">Receipts and billing notices go here.</span>
        </div>
      </fieldset>

      <fieldset>
        <legend className="wk-label">Payment</legend>
        <div className="wk-field">
          <label htmlFor="co-name">Name on card</label>
          <input id="co-name" className="wk-input" autoComplete="cc-name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={show('name') ? 'true' : undefined} />
          {show('name') ? <span className="wk-field-error" role="alert">{errors.name}</span> : null}
        </div>
        <div className="wk-field">
          <label htmlFor="co-card">Card</label>
          <div id="co-card" className="wk-input wk-checkout-card" data-invalid={Boolean(show('card')) || undefined}>
            <CardElement
              options={options}
              onChange={(e: StripeCardElementChangeEvent) => {
                setCardComplete(e.complete)
                setCardError(e.error?.message ?? null)
              }}
            />
          </div>
          {show('card') ? <span className="wk-field-error" role="alert">{errors.card}</span> : null}
        </div>
        <div className="wk-checkout-row">
          <div className="wk-field">
            <label htmlFor="co-country">Country</label>
            <select id="co-country" className="wk-input" autoComplete="country-name" value={country} onChange={(e) => setCountry(e.target.value)}>
              {COUNTRIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="wk-field">
            <label htmlFor="co-postal">ZIP / postal code</label>
            <input id="co-postal" className="wk-input" autoComplete="postal-code" value={postal} onChange={(e) => setPostal(e.target.value)} aria-invalid={show('postal') ? 'true' : undefined} />
            {show('postal') ? <span className="wk-field-error" role="alert">{errors.postal}</span> : null}
          </div>
        </div>
      </fieldset>

      <label className="wk-checkout-consent">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
        <span>
          I agree to be billed {money(PLAN_PRICE_USD[plan])} every month until I cancel
          {PLAN_SUCCESS_FEE[plan] > 0 ? `, plus ${PLAN_SUCCESS_FEE[plan] * 100}% of money recorded as recovered` : ''}, and to the{' '}
          <a href="/terms" target="_blank" rel="noreferrer">Terms of Service</a>.
        </span>
      </label>
      {show('agreed') ? <span className="wk-field-error" role="alert">{errors.agreed}</span> : null}

      {formError ? (
        <div className="wk-alert" role="alert">
          <p>{formError}</p>
        </div>
      ) : null}

      <button type="submit" className="wk-btn wk-checkout-pay" data-variant="primary" disabled={busy || !stripe}>
        <Lock aria-hidden="true" />
        {busy ? 'Starting your plan…' : `Subscribe · ${money(PLAN_PRICE_USD[plan])}/month`}
      </button>
      <p className="wk-checkout-secure">
        <ShieldCheck aria-hidden="true" />
        Card details go straight to Stripe over an encrypted connection. Reclaim never sees or stores your card number.
      </p>
    </form>
  )
}

/** Already on the other paid plan: no card needed, the subscription changes price (prorated). */
function SwitchPlan({ plan, current, onDone }: { plan: PaidPlan; current: PaidPlan; onDone: () => void }) {
  const { refreshAccount } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const go = async () => {
    setBusy(true)
    setError(null)
    const outcome = await changePlan(plan)
    await refreshAccount()
    setBusy(false)
    if (outcome.ok) onDone()
    else setError(outcome.message)
  }
  return (
    <div className="wk-card" data-testid="checkout-switch">
      <p style={{ fontWeight: 500 }}>
        Switch from {PLAN_LABEL[current]} to {PLAN_LABEL[plan]}?
      </p>
      <p className="wk-dim" style={{ marginTop: 6, fontSize: 13.5 }}>
        The card on file is charged (or credited) the prorated difference for the rest of this billing period, and {money(PLAN_PRICE_USD[plan])} a month after that.
        {plan === 'flat' ? ' No success fee applies.' : ` The proposed ${PLAN_SUCCESS_FEE.growth * 100}% success fee is not currently billed; a verified-return policy must be approved first.`}
      </p>
      {error ? (
        <div className="wk-alert" role="alert" style={{ marginTop: 12 }}>
          <p>{error}</p>
          <p>
            <a className="wk-linklike" href="/checkout?card=update">Update your card</a>
          </p>
        </div>
      ) : null}
      <button type="button" className="wk-btn" data-variant="primary" style={{ marginTop: 14 }} disabled={busy} onClick={() => void go()}>
        {busy ? 'Switching…' : `Switch to ${PLAN_LABEL[plan]}`}
      </button>
    </div>
  )
}

function UpdateCard({ email, name, theme }: { email: string; name: string; theme: string }) {
  const { refreshAccount } = useAuth()
  const [done, setDone] = useState(false)
  const [options, setOptions] = useState<StripeCardElementOptions>(cardOptions)
  useEffect(() => setOptions(cardOptions()), [theme])
  if (!done) {
    return (
      <UpdateCardForm
        email={email}
        name={name}
        options={options}
        onDone={async () => {
          await refreshAccount()
          setDone(true)
        }}
      />
    )
  }
  return (
    <div className="wk-card wk-checkout-done" data-testid="card-updated" role="status">
      <BadgeCheck aria-hidden="true" className="wk-plans-badge" />
      <h2 className="wk-display wk-h2">Your card is updated</h2>
      <p className="wk-dim" style={{ marginTop: 10, fontSize: 13.5 }}>Your next bill goes to the new card. Any overdue payment has been made.</p>
      <a className="wk-btn" data-variant="primary" href="/audit?mode=settings" style={{ marginTop: 16 }}>
        Back to settings
      </a>
    </div>
  )
}

function Summary({ plan }: { plan: PaidPlan }) {
  const pitch = PLAN_PITCH[plan]
  const other: PaidPlan = plan === 'growth' ? 'flat' : 'growth'
  return (
    <aside className="wk-checkout-summary" aria-label="Order summary">
      <span className="wk-label">Order summary</span>
      <div className="wk-checkout-plan">
        <div>
          <div className="wk-display wk-h2">Reclaim {PLAN_LABEL[plan]}</div>
          <div className="wk-dim" style={{ fontSize: 13 }}>{pitch.tagline} · billed monthly</div>
        </div>
        <a className="wk-linklike" href={`/checkout?plan=${other}`}>
          Switch to {PLAN_LABEL[other]}
        </a>
      </div>
      <ul className="wk-plan-features">
        {pitch.features.map((f) => (
          <li key={f}>
            <Check aria-hidden="true" />
            {f}
          </li>
        ))}
      </ul>
      <dl className="wk-checkout-lines">
        <div>
          <dt>{PLAN_LABEL[plan]} subscription</dt>
          <dd>{money(PLAN_PRICE_USD[plan])}/mo</dd>
        </div>
        <div>
          <dt>Success fee</dt>
          <dd>{PLAN_SUCCESS_FEE[plan] > 0 ? `${PLAN_SUCCESS_FEE[plan] * 100}% proposed; billing disabled` : 'None'}</dd>
        </div>
        <div className="wk-checkout-total">
          <dt>Due today</dt>
          <dd>{money(PLAN_PRICE_USD[plan])}</dd>
        </div>
      </dl>
      <p className="wk-table-sub">
        {plan === 'growth'
          ? `The proposed ${PLAN_SUCCESS_FEE.growth * 100}% fee is not currently billed. It would require independently verified returns and an approved fee policy. If that policy is introduced, Flat may cost less above ${money(FLAT_BREAK_EVEN)} in monthly returns.`
          : 'One fixed price. Every dollar you recover stays with you.'}
      </p>
      <p className="wk-table-sub">Cancel any time from Settings. Your audits and findings stay yours either way.</p>
    </aside>
  )
}

/**
 * Checkout for Growth and Flat. Card entry is Stripe's own hosted field; the
 * browser sends the server only Stripe's `pm_…` id. The server starts the
 * subscription (server/billing.ts) and the account switches as soon as Stripe
 * reports it paid. A paid account choosing the other paid plan switches
 * without re-entering a card.
 */
export function CheckoutPage() {
  const { user, status } = useAuth()
  const { resolved: theme } = useTheme()
  const updating = isCardUpdate()
  const plan = planFromUrl()
  const signedIn = Boolean(user && !user.isGuest)
  // undefined while asking the server, null if it could not be asked.
  const [billing, setBilling] = useState<BillingStatus | null | undefined>(undefined)
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null)
  const [cardFormMissing, setCardFormMissing] = useState(false)
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [switched, setSwitched] = useState(false)

  useEffect(() => {
    if (!plan && !updating) window.location.replace('/audit?mode=plans')
  }, [plan, updating])

  useEffect(() => {
    if (!signedIn) return
    let cancelled = false
    void fetchBilling().then((answer) => !cancelled && setBilling(answer))
    return () => {
      cancelled = true
    }
  }, [signedIn])

  // Stripe.js is requested only when the server can actually start a subscription.
  const billingOn = billing?.configured === true
  useEffect(() => {
    if (!billingOn) return
    let cancelled = false
    const loading = getStripe()
    setStripePromise(loading.catch(() => null))
    void loading.catch(() => !cancelled && setCardFormMissing(true))
    return () => {
      cancelled = true
    }
  }, [billingOn])

  useEffect(() => {
    document.title = updating ? 'Update your card — Reclaim' : plan ? `Checkout — Reclaim ${PLAN_LABEL[plan]}` : 'Checkout — Reclaim'
  }, [plan, updating])

  if ((!plan && !updating) || status === 'loading') return <main className="wk wk-checkout" aria-busy="true" />

  const current = signedIn && user ? planOf(user.plan) : null

  return (
    <main className="wk wk-checkout">
      <header className="wk-checkout-bar">
        <a href="/" className="wk-checkout-brand" aria-label="Reclaim home">
          <ReclaimLogo />
        </a>
        <span className="wk-checkout-lock">
          <Lock aria-hidden="true" />
          Secure checkout
        </span>
        <a className="wk-btn" data-variant="ghost" data-size="sm" href={updating ? '/audit?mode=settings' : '/audit?mode=plans'}>
          <ArrowLeft aria-hidden="true" />
          {updating ? 'Back to settings' : 'Back to plans'}
        </a>
      </header>

      {STRIPE_IS_TEST_MODE && !(billing && !billing.configured) ? (
        <div className="wk-checkout-test" role="note" data-testid="checkout-test-mode">
          <strong>Test mode.</strong> No real card is charged. Stripe’s test card 4242 4242 4242 4242 works with any future date and CVC.
        </div>
      ) : null}

      {cardFormMissing ? (
        <div className="wk-alert" role="alert">
          <p>The card form couldn’t load from Stripe. Check your connection (or an ad blocker) and reload this page. Nothing was charged.</p>
        </div>
      ) : null}

      {updating || !plan ? (
        <div className="wk-checkout-grid">
          <section className="wk-checkout-main">
            <h1 className="wk-display wk-h1">Update your card</h1>
            {signedIn && user ? (
              <BillingGate billing={billing}>
                {stripePromise ? (
                  <Elements stripe={stripePromise} options={ELEMENTS_OPTIONS}>
                    <UpdateCard email={user.email} name={user.name} theme={theme} />
                  </Elements>
                ) : null}
              </BillingGate>
            ) : (
              <div className="wk-card">
                <p style={{ fontWeight: 500 }}>Log in to change the card on your account.</p>
                <a className="wk-btn" data-variant="primary" href={`/login?next=${encodeURIComponent('/checkout?card=update')}`} style={{ marginTop: 14 }}>
                  Log in
                </a>
              </div>
            )}
          </section>
        </div>
      ) : (
      <div className="wk-checkout-grid">
        <section className="wk-checkout-main">
          <h1 className="wk-display wk-h1">Start Reclaim {PLAN_LABEL[plan]}</h1>
          {!signedIn || !user ? (
            <div className="wk-card">
              <p style={{ fontWeight: 500 }}>A subscription belongs to an account.</p>
              <p className="wk-dim" style={{ marginTop: 6, fontSize: 13.5 }}>Create one (or log in) and you’ll come straight back here.</p>
              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <a className="wk-btn" data-variant="primary" href={`/signup?next=${encodeURIComponent(`/checkout?plan=${plan}`)}`}>
                  Create an account
                </a>
                <a className="wk-btn" data-variant="outline" href={`/login?next=${encodeURIComponent(`/checkout?plan=${plan}`)}`}>
                  Log in
                </a>
              </div>
            </div>
          ) : receipt || switched ? (
            <div className="wk-card wk-checkout-done" data-testid="checkout-done" role="status">
              <BadgeCheck aria-hidden="true" className="wk-plans-badge" />
              <h2 className="wk-display wk-h2">You’re on {PLAN_LABEL[plan]}</h2>
              {receipt ? (
                <p style={{ marginTop: 6 }}>
                  <CreditCard aria-hidden="true" style={{ width: 16, height: 16, verticalAlign: '-3px', marginRight: 6 }} />
                  {receipt.brand.toUpperCase()} ending {receipt.last4}
                </p>
              ) : null}
              <p className="wk-dim" style={{ marginTop: 10, fontSize: 13.5 }}>
                Every finding, AI drafts, full letters and the every-vendor report are unlocked now. Your plan, next bill date and cancellation are in Settings.
              </p>
              <a className="wk-btn" data-variant="primary" href="/audit" style={{ marginTop: 16 }}>
                Back to your workspace
              </a>
            </div>
          ) : current === plan ? (
            <div className="wk-card">
              <p style={{ fontWeight: 500 }}>You’re already on {PLAN_LABEL[plan]}.</p>
              <a className="wk-btn" data-variant="primary" href="/audit" style={{ marginTop: 14 }}>
                Back to your workspace
              </a>
            </div>
          ) : (
            <BillingGate billing={billing}>
              {current && current !== 'free' ? (
                <SwitchPlan plan={plan} current={current} onDone={() => setSwitched(true)} />
              ) : stripePromise ? (
                <Elements stripe={stripePromise} options={ELEMENTS_OPTIONS}>
                  <PaymentForm plan={plan} email={user.email} defaultName={user.name} theme={theme} onDone={setReceipt} />
                </Elements>
              ) : null}
            </BillingGate>
          )}
        </section>
        {billing && !billing.configured ? null : <Summary plan={plan} />}
      </div>
      )}
    </main>
  )
}
