/**
 * QA Q32: in development React StrictMode runs AuthProvider's start-up effect twice. Both runs ask the server who is
 * signed in. If the discarded first run answered last, it set the user back to "nobody" after the sample link had
 * already started a guest session, and the page stayed on "Loading Reclaim…". These tests control which answer
 * arrives first.
 */
import { StrictMode, useEffect, useRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'

type Session = Awaited<ReturnType<typeof import('@/lib/auth/apiAuthService').getSession>>
const pending: Array<(user: Session) => void> = []

vi.mock('@/lib/auth/apiAuthService', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/auth/apiAuthService')>()
  return {
    ...real,
    getSession: vi.fn(() => new Promise<Session>((resolve) => pending.push(resolve))),
    fetchProviders: vi.fn(async () => ({ google: false, ai: false, emailDelivery: 'dev', requireEmailVerification: true, devMailbox: false })),
    fetchEntitlements: vi.fn(async () => null),
  }
})

const { AuthProvider, useAuth } = await import('@/lib/auth/AuthContext')

/** Does what App's StartGuest does: once auth is ready and nobody is signed in, start a guest session (once). */
function SampleVisitor() {
  const { status, user, continueAsGuest } = useAuth()
  const started = useRef(false)
  useEffect(() => {
    if (status === 'ready' && !user && !started.current) {
      started.current = true
      continueAsGuest()
    }
  }, [status, user, continueAsGuest])
  return <span data-testid="who">{status}:{user ? (user.isGuest ? 'guest' : user.email) : 'nobody'}</span>
}

function mount() {
  return render(
    <StrictMode>
      <AuthProvider>
        <SampleVisitor />
      </AuthProvider>
    </StrictMode>
  )
}

beforeEach(() => {
  pending.length = 0
  sessionStorage.clear()
  localStorage.clear()
})
afterEach(cleanup)

describe('AuthProvider start-up under StrictMode', () => {
  it('asks the server twice in development (the case the fix is for)', async () => {
    mount()
    await act(async () => {})
    expect(pending).toHaveLength(2)
  })

  it('keeps a guest session started after the live answer when the discarded run answers last', async () => {
    mount()
    await act(async () => {})
    const [discarded, current] = pending
    await act(async () => current(null))
    expect(screen.getByTestId('who').textContent).toBe('ready:guest')
    await act(async () => discarded(null))
    expect(screen.getByTestId('who').textContent).toBe('ready:guest')
  })

  it('keeps the guest session when the discarded run answers first and the guest starts in between', async () => {
    mount()
    await act(async () => {})
    const [discarded, current] = pending
    await act(async () => discarded(null))
    await act(async () => current(null))
    expect(screen.getByTestId('who').textContent).toBe('ready:guest')
  })
})
