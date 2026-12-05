import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { AuthProvider } from '@/lib/auth/AuthContext'
import { setFetch } from '@/lib/auth/apiAuthService'
import { CheckoutPage } from '@/pages/CheckoutPage'

/**
 * Run 3 §3: on a server without a Stripe key (the USD pilot), nothing can be bought. Checkout must say so and must
 * not load Stripe.js or show a card form; before this, it loaded Stripe under Stripe's public demo key and showed a
 * working-looking card field whose subscribe call the server then refused.
 */
const getStripe = vi.hoisted(() => vi.fn(() => Promise.resolve({})))
vi.mock('@/billing/stripe', () => ({ getStripe, STRIPE_IS_TEST_MODE: true }))
vi.mock('@stripe/react-stripe-js', () => ({
  Elements: ({ children }: { children: React.ReactNode }) => children,
  CardElement: () => <span>card field</span>,
  useStripe: () => ({}),
  useElements: () => ({ getElement: () => ({}) }),
}))

const user = { id: 'u1', firstName: 'Pat', lastName: 'Lee', name: 'Pat Lee', email: 'pat@example.com', company: 'Lee Co', createdAt: 1, emailVerified: true, termsAcceptedAt: 1, termsVersion: 't', methods: ['password'], plan: 'free', onboardingSeenAt: 1, onboardingProfile: null }
let billing: { status: number; body: unknown } | 'offline'

beforeEach(() => {
  getStripe.mockClear()
  setFetch((async (input: RequestInfo | URL) => {
    const path = String(input)
    if (path === '/api/billing') {
      if (billing === 'offline') throw new TypeError('Failed to fetch')
      return new Response(JSON.stringify(billing.body), { status: billing.status })
    }
    if (path === '/api/auth/me') return new Response(JSON.stringify({ user }), { status: 200 })
    if (path === '/api/projects') return new Response(JSON.stringify({ projects: [] }), { status: 200 })
    return new Response(JSON.stringify({ message: 'Not found.' }), { status: 404 })
  }) as typeof fetch)
})
afterEach(() => {
  cleanup()
  setFetch((...args) => fetch(...args))
})

function mountAt(search: string) {
  window.history.pushState({}, '', `/checkout${search}`)
  render(
    <AuthProvider>
      <CheckoutPage />
    </AuthProvider>
  )
}

describe('checkout when the server has billing switched off', () => {
  it.each(['?plan=growth', '?plan=flat', '?card=update'])('%s says paid plans are off and never loads Stripe', async (search) => {
    billing = { status: 200, body: { configured: false } }
    mountAt(search)
    const off = await screen.findByTestId('checkout-billing-off')
    expect(off).toHaveTextContent('Paid plans aren’t switched on yet.')
    expect(off).toHaveTextContent('Nothing was charged and no card is needed.')
    expect(getStripe).not.toHaveBeenCalled()
    expect(screen.queryByText('card field')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Subscribe|Save card/ })).not.toBeInTheDocument()
    expect(screen.queryByTestId('checkout-test-mode')).not.toBeInTheDocument()
    expect(screen.queryByText('Due today')).not.toBeInTheDocument()
  })

  it('a billing check that cannot reach the server shows an error, not a card form', async () => {
    billing = 'offline'
    mountAt('?plan=growth')
    expect(await screen.findByText(/Couldn’t check whether paid plans are available/)).toBeInTheDocument()
    expect(getStripe).not.toHaveBeenCalled()
    expect(screen.queryByText('card field')).not.toBeInTheDocument()
  })

  it('with billing configured, the card form loads as before', async () => {
    billing = { status: 200, body: { configured: true } }
    mountAt('?plan=growth')
    expect(await screen.findByText('card field')).toBeInTheDocument()
    await waitFor(() => expect(getStripe).toHaveBeenCalledTimes(1))
    expect(screen.getByRole('button', { name: /Subscribe/ })).toBeInTheDocument()
    expect(screen.queryByTestId('checkout-billing-off')).not.toBeInTheDocument()
  })
})
