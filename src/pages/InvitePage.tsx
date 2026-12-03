import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth/AuthContext'
import { acceptInvite, previewInvite, type InvitePreview } from '@/lib/teamApi'
import { forgetInvite, rememberInvite, ROLE_LABEL } from '@/lib/workspace'
import { AuthSplit } from '@/pages/AuthSplit'
import { redirectTo } from '@/pages/authRedirect'

const ROLE_PHRASE = { admin: 'an admin', member: 'a bookkeeper', viewer: 'a viewer' } as const

/**
 * `/invite?token=…` — the link in a team invitation. Shows who is inviting,
 * then accepts it for the signed-in account whose email it was sent to. Someone
 * not signed in logs in or signs up first and is brought back here.
 */
export function InvitePage() {
  const { user, status, logOut } = useAuth()
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token') ?? '')
  const [preview, setPreview] = useState<InvitePreview | null>(null)
  const [problem, setProblem] = useState<string | null>(token ? null : 'This link is missing its invitation. Open it again from the email.')
  const [accepting, setAccepting] = useState(false)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    void previewInvite(token).then((result) => {
      if (cancelled) return
      if (result.ok) setPreview(result.value)
      else {
        setProblem(result.message)
        forgetInvite()
      }
    })
    return () => {
      cancelled = true
    }
  }, [token])

  const signedIn = Boolean(user && !user.isGuest)
  // Kept until the person has an account to accept it with, through sign-up and email confirmation.
  useEffect(() => {
    if (token && preview && status === 'ready' && !signedIn) rememberInvite(token)
  }, [token, preview, status, signedIn])

  async function accept() {
    setAccepting(true)
    const result = await acceptInvite(token)
    if (!result.ok) {
      setAccepting(false)
      setProblem(result.message)
      return
    }
    forgetInvite()
    // A fresh page opens the workspace just joined.
    redirectTo('/audit')
  }

  if (problem) {
    return (
      <AuthSplit title={['Invitation', 'not available']} titleSize="long" lede={problem}>
        <a className="rc-btn" data-theme="dark" href={signedIn ? '/audit' : '/login'}>
          {signedIn ? 'Go to your dashboard' : 'Log in'}
        </a>
      </AuthSplit>
    )
  }

  if (!preview || status === 'loading') return <AuthSplit title={['Invitation']} lede="Opening the invitation. One moment." />

  const lede = `${preview.invitedBy ?? 'Someone'} invited ${preview.email} to join ${preview.workspaceName} on Reclaim as ${ROLE_PHRASE[preview.role]}.`
  const here = `/invite?token=${encodeURIComponent(token)}`

  if (!signedIn) {
    return (
      <AuthSplit title={['Join', preview.workspaceName]} titleSize="long" lede={<>{lede} Log in or create an account with {preview.email} to accept it.</>}>
        <a className="rc-btn" data-theme="green" href={`/signup?next=${encodeURIComponent(here)}`}>
          Create an account
        </a>
        <a className="rc-btn" data-theme="dark" href={`/login?next=${encodeURIComponent(here)}`}>
          Log in
        </a>
      </AuthSplit>
    )
  }

  if (user!.email.trim().toLowerCase() !== preview.email) {
    return (
      <AuthSplit title={['Wrong', 'account']} titleSize="long" lede={<>{lede} You’re logged in as {user!.email}. Log out, then log in or sign up with {preview.email} to accept it.</>}>
        <button className="rc-btn" data-theme="dark" type="button" onClick={() => void logOut().then(() => redirectTo(`/login?next=${encodeURIComponent(here)}`))}>
          Log out
        </button>
      </AuthSplit>
    )
  }

  return (
    <AuthSplit title={['Join', preview.workspaceName]} titleSize="long" lede={<>{lede} As {ROLE_LABEL[preview.role].toLowerCase()}, {ROLE_HINT_SHORT[preview.role]}</>}>
      <button className="rc-btn" data-theme="green" type="button" disabled={accepting} onClick={() => void accept()}>
        {accepting ? 'Joining…' : `Join ${preview.workspaceName}`}
      </button>
      <a className="rc-btn" data-theme="dark" href="/audit">
        Not now
      </a>
    </AuthSplit>
  )
}

const ROLE_HINT_SHORT = {
  admin: 'you can do everything the owner can, including approving recovery requests and managing the team.',
  member: 'you can upload files and work the findings, and send recovery requests for approval.',
  viewer: 'you can look at every audit and change nothing.',
} as const
