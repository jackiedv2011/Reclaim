/**
 * QA Q24: signing up from a team invitation. The invite link sends a signed-out person to
 * `/signup?next=/invite?token=…`. The form takes the invited address from the server's own
 * preview of that token (never from the URL), says which workspace and role it is for, and
 * says plainly when the invitation can no longer be used. Ordinary sign-up is unchanged.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { setFetch } from '@/lib/auth/apiAuthService'
import { AuthProvider } from '@/lib/auth/AuthContext'
import { SignupPage } from '@/pages/SignupPage'

type Answer = () => Promise<Response>
const json = (status: number, body: unknown): Answer => async () => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const TOKEN = 'tok_' + 'a'.repeat(40)
const fromInvite = `/signup?next=${encodeURIComponent(`/invite?token=${TOKEN}`)}`
const preview = { workspaceName: 'Lee Books', invitedBy: 'Pat Lee', role: 'member', email: 'sam@example.test' }

let answers: Record<string, Answer> = {}
let asked: string[] = []

beforeEach(() => {
  answers = {}
  asked = []
  setFetch((async (input: RequestInfo | URL) => {
    const url = String(input)
    asked.push(url)
    return (answers[url.split('?')[0]] ?? json(401, { message: 'Not logged in.', code: 'unauthenticated' }))()
  }) as typeof fetch)
})
afterEach(() => {
  cleanup()
  setFetch((...args) => fetch(...args))
  window.localStorage.clear()
})

function mount(path: string) {
  window.history.pushState({}, '', path)
  return render(
    <AuthProvider>
      <SignupPage />
    </AuthProvider>,
  )
}
const emailField = () => screen.getByLabelText('Work email') as HTMLInputElement

describe('sign-up from a team invitation (Q24)', () => {
  it('fills in the invited address from the server and says which workspace and role it joins', async () => {
    answers['/api/team/invites/preview'] = json(200, preview)
    mount(fromInvite)
    await waitFor(() => expect(emailField().value).toBe('sam@example.test'))
    expect(screen.getByText(/join Lee Books on Reclaim as a bookkeeper/)).toBeTruthy()
    // The token is asked about once; the address never travels in the URL.
    expect(asked.filter((u) => u.startsWith('/api/team/invites/preview'))).toEqual([`/api/team/invites/preview?token=${TOKEN}`])
    expect(window.location.search).not.toContain('sam')
  })

  it('explains that the company name is the person’s own workspace, and still asks for it', async () => {
    answers['/api/team/invites/preview'] = json(200, preview)
    mount(fromInvite)
    await screen.findByText(/join Lee Books on Reclaim/)
    expect(screen.getByText(/names your own workspace/i)).toBeTruthy()
    expect((screen.getByLabelText('Company name') as HTMLInputElement).required).toBe(true)
  })

  it('typing another address is allowed, and says joining needs the invited one', async () => {
    answers['/api/team/invites/preview'] = json(200, preview)
    mount(fromInvite)
    await waitFor(() => expect(emailField().value).toBe('sam@example.test'))
    fireEvent.change(emailField(), { target: { value: 'sam@personal.test' } })
    expect(screen.getByText('The invitation was sent to sam@example.test. Joining Lee Books needs that address.')).toBeTruthy()
    expect(emailField().getAttribute('aria-describedby')).toBe('signup-email-hint')
    fireEvent.change(emailField(), { target: { value: 'SAM@example.test' } })
    expect(screen.queryByText(/Joining Lee Books needs that address/)).toBeNull()
  })

  it.each([
    [410, 'invite_expired', 'This invitation has expired. Ask for a new one.'],
    [409, 'invite_used', 'This invitation was already used.'],
    [404, 'invite_invalid', 'This invitation is no longer valid. Ask for a new one.'],
  ])('a %s (%s) invitation says so, fills nothing in and claims no workspace', async (status, code, message) => {
    answers['/api/team/invites/preview'] = json(status, { message, code })
    mount(fromInvite)
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain(message)
    // A next step that does not depend on the dead link.
    expect(alert.textContent).toMatch(/still create an account|Log in/)
    expect(emailField().value).toBe('')
    expect(screen.queryByText(/join Lee Books/)).toBeNull()
  })

  it('ordinary sign-up asks about no invitation and shows none', async () => {
    mount('/signup')
    await screen.findByRole('button', { name: 'Create account' })
    expect(asked.some((u) => u.includes('/api/team/invites'))).toBe(false)
    expect(emailField().value).toBe('')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('a next page that is not an invitation is not treated as one', async () => {
    mount(`/signup?next=${encodeURIComponent('/audit')}`)
    await screen.findByRole('button', { name: 'Create account' })
    expect(asked.some((u) => u.includes('/api/team/invites'))).toBe(false)
  })
})
