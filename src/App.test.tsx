import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import App from '@/App'
import { continueAsGuest, logOut } from '@/lib/auth/localAuthService'
import { redirectTo } from '@/pages/authRedirect'
import { findHome, setupV4Dom } from '@/test/v4'

vi.mock('@/pages/authRedirect', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/pages/authRedirect')>()),
  redirectTo: vi.fn(),
}))

function setLocation(path: string) {
  window.history.pushState({}, '', path)
}

describe('App routes', () => {
  beforeAll(setupV4Dom)
  afterEach(() => {
    cleanup()
    logOut()
    window.localStorage.clear()
    window.sessionStorage.clear()
    vi.mocked(redirectTo).mockClear()
  })

  it('sends a visitor with no session from the workspace to log in, remembering where they were going', async () => {
    setLocation('/audit?mode=findings')
    render(<App />)

    await screen.findByText(/loading reclaim/i)
    // the gate waits for the server to say there is no session before redirecting
    await waitFor(() => expect(redirectTo).toHaveBeenCalledWith('/login?next=%2Faudit%3Fmode%3Dfindings'))
  })

  it('takes a visitor with no session from "Run a free audit" to the audit page as a guest, with the sample button pointed out', async () => {
    setLocation('/audit?entry=sample')
    render(<App />)

    // The first visit loads the whole workspace (AuditApp and V4) on demand, which takes a while in jsdom.
    // A guest session starts, and the audit page offers the sample with a coach mark on its button; nothing runs until asked.
    const sample = await screen.findByRole('button', { name: /try the sample ledger/i }, { timeout: 12_000 })
    expect(screen.getByRole('dialog', { name: 'Tip' })).toHaveTextContent('Click this to run a sample ledger audit.')
    expect(redirectTo).not.toHaveBeenCalled()

    sample.click()
    await findHome(12_000)
    expect(screen.getByText(/120 payments/i)).toBeInTheDocument()
    // The sample offers its tutorial.
    expect(await screen.findByRole('button', { name: 'Take the tutorial' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Skip tutorial' })).toBeInTheDocument()
  }, 30_000)

  it('opens the scanner upload screen from /scanner for a logged-in session', async () => {
    continueAsGuest()
    setLocation('/scanner')

    render(<App />)

    expect(await screen.findByLabelText(/upload a csv ledger/i, undefined, { timeout: 5000 })).toBeInTheDocument()
    expect(redirectTo).not.toHaveBeenCalled()
  })

  it('sends someone who is already logged in on to the page that asked them to log in', async () => {
    const { setFetch } = await import('@/lib/auth/apiAuthService')
    const user = { id: 'user_1', firstName: 'Ada', lastName: 'Test', name: 'Ada Test', email: 'ada@example.com', company: 'Ada Co', createdAt: 1, emailVerified: true, termsAcceptedAt: 1, termsVersion: null, methods: ['password'], plan: 'free', onboardingSeenAt: 1, onboardingProfile: null }
    setFetch((async (input: RequestInfo | URL) => String(input).endsWith('/api/auth/me')
      ? Response.json({ user })
      : new Response('{}', { status: 404, headers: { 'Content-Type': 'application/json' } })) as typeof fetch)
    try {
      // Intuit's Connect URL sends a signed-out customer to log in; once they are in, they must reach the connection, not the dashboard.
      setLocation('/login?next=%2Fapi%2Fintegrations%2Fquickbooks%2Fconnect')
      render(<App />)
      await waitFor(() => expect(redirectTo).toHaveBeenCalledWith('/api/integrations/quickbooks/connect'))
      expect(redirectTo).not.toHaveBeenCalledWith('/audit')
    } finally {
      setFetch(fetch)
    }
  })

  it('serves the log-in form to a visitor with no session', async () => {
    setLocation('/login')
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /forgot password/i })).toHaveAttribute('href', '/forgot-password')
  })

  it('serves the sign-up form with every required field and the terms agreement', async () => {
    setLocation('/signup')
    render(<App />)

    expect(await screen.findByRole('heading', { name: /sign up/i })).toBeInTheDocument()
    for (const label of ['First name', 'Last name', 'Work email', 'Company name', 'Password', 'Confirm password']) {
      expect(screen.getByLabelText(label)).toBeInTheDocument()
    }
    const agreement = screen.getByRole('checkbox', { name: /terms of service/i })
    expect(agreement).not.toBeChecked()
    const label = agreement.closest('label') as HTMLElement
    expect(within(label).getByRole('link', { name: 'Terms of Service' })).toHaveAttribute('href', '/terms')
    expect(within(label).getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy')
  })

  it('publishes the draft legal pages', async () => {
    setLocation('/privacy')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Privacy Policy' })).toBeInTheDocument()
    expect(screen.getByText(/draft for internal review/i)).toBeInTheDocument()

    cleanup()
    setLocation('/terms')
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Terms of Service' })).toBeInTheDocument()
  })
})
