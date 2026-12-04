import { useState } from 'react'
import { nextAfterAuth, redirectTo } from '@/pages/authRedirect'
import { useAuth } from '@/lib/auth/AuthContext'
import { isTemporary, messageOf } from '@/lib/auth/apiAuthService'
import type { AuthOutcome } from '@/lib/auth/types'
import { AuthSplit, SplitField } from '@/pages/AuthSplit'

/**
 * `/verify-email?token=…` — the link from the confirmation email. The link
 * alone doesn't confirm anything: the person also enters the password they
 * signed up with. A forwarded link (or one an attacker sends for an account
 * they made) can't log anyone in or confirm someone else's address.
 */
export function VerifyEmailPage() {
  const { verifyEmail, resendVerification } = useAuth()
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token') ?? '')
  const [state, setState] = useState<{ kind: 'ask' } | { kind: 'working' } | { kind: 'done' } | { kind: 'failed'; message: string; retry: boolean }>(() =>
    token ? { kind: 'ask' } : { kind: 'failed', message: 'This link is missing its token.', retry: false }
  )
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [resent, setResent] = useState(false)
  const [resendError, setResendError] = useState<string | null>(null)

  const confirm = async () => {
    if (!password) {
      setPasswordError('Enter the password you chose when you signed up.')
      return
    }
    setPasswordError(null)
    setState({ kind: 'working' })
    const result = await verifyEmail(token, password).catch((err): AuthOutcome => ({ ok: false, code: 'network', message: messageOf(err) }))
    if (result.ok) {
      setState({ kind: 'done' })
      redirectTo(nextAfterAuth())
    } else if (result.code === 'invalid_credentials' || result.code === 'rate_limited' || result.code === 'validation' || isTemporary(result)) {
      // The link is still unused: let them try again.
      setPasswordError(result.message)
      setState({ kind: 'ask' })
    } else {
      setState({ kind: 'failed', message: result.message, retry: false })
    }
  }

  if (state.kind === 'ask' || state.kind === 'working') {
    return (
      <AuthSplit title={['Confirm', 'your email']} titleSize="long" lede="Enter the password you chose when you signed up. That way nobody can confirm this address with a forwarded link.">
        <form
          className="rc-login-form"
          onSubmit={(event) => {
            event.preventDefault()
            if (state.kind !== 'working') void confirm()
          }}
          noValidate
        >
          <SplitField id="verify-password" label="Password" error={passwordError ?? undefined}>
            <input
              id="verify-password"
              className="rc-input"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              aria-invalid={passwordError ? 'true' : undefined}
              aria-describedby={passwordError ? 'verify-password-error' : undefined}
            />
          </SplitField>
          <button className="rc-btn" data-theme="green" type="submit" disabled={state.kind === 'working'}>
            {state.kind === 'working' ? 'Confirming…' : 'Confirm my email'}
          </button>
        </form>
        <a className="rc-btn" data-theme="dark" href="/forgot-password">
          Forgot your password?
        </a>
      </AuthSplit>
    )
  }

  if (state.kind === 'done') {
    return <AuthSplit title={['Confirmed']} lede="Email confirmed. Taking you to your dashboard." />
  }

  if (state.retry) {
    return (
      <AuthSplit title={['Not', 'confirmed yet']} titleSize="long" lede={state.message}>
        <button className="rc-btn" data-theme="green" type="button" onClick={() => setState({ kind: 'ask' })}>
          Try again
        </button>
        <a className="rc-btn" data-theme="dark" href="/login">
          Back to log in
        </a>
      </AuthSplit>
    )
  }

  return (
    <AuthSplit
      title={['Link', "didn't work"]}
      titleSize="long"
      lede={state.message}
      alternate={
        <>
          Already confirmed? <a href="/login">Log in</a>
        </>
      }
    >
      {resent ? (
        <div className="rc-note" role="status">
          If that address has an unconfirmed account, a new link is on its way.
        </div>
      ) : (
        <form
          className="rc-login-form"
          onSubmit={async (event) => {
            event.preventDefault()
            setResendError(null)
            try {
              await resendVerification(email)
              setResent(true)
            } catch (err) {
              setResendError(messageOf(err))
            }
          }}
          noValidate
        >
          <SplitField id="verify-email" label="Email" error={resendError ?? undefined}>
            <input
              id="verify-email"
              className="rc-input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
            />
          </SplitField>
          <button className="rc-btn" data-theme="green" type="submit">
            Send a new link
          </button>
        </form>
      )}
      <a className="rc-btn" data-theme="dark" href="/login">
        Back to log in
      </a>
    </AuthSplit>
  )
}
