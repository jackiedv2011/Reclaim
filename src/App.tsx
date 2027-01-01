import { lazy, Suspense, useEffect, type ReactElement } from 'react'
import { AuthProvider, useAuth } from '@/lib/auth/AuthContext'
import { ErrorBoundary } from '@/pages/ErrorBoundary'
import { loginUrlFor, nextAfterAuth, redirectTo } from '@/pages/authRedirect'
import { TermsUpdateGate } from '@/legal/TermsUpdateGate'
import { pendingInvite } from '@/lib/workspace'

const AuditApp = lazy(() => import('@/AuditApp').then((module) => ({ default: module.AuditApp })))
const NotFoundPage = lazy(() =>
  import('@/components/NotFoundPage').then((module) => ({ default: module.NotFoundPage }))
)
const LoginPage = lazy(() => import('@/pages/LoginPage').then((module) => ({ default: module.LoginPage })))
const SignupPage = lazy(() => import('@/pages/SignupPage').then((module) => ({ default: module.SignupPage })))
const ForgotPasswordPage = lazy(() =>
  import('@/pages/ForgotPasswordPage').then((module) => ({ default: module.ForgotPasswordPage }))
)
const ResetPasswordPage = lazy(() =>
  import('@/pages/ResetPasswordPage').then((module) => ({ default: module.ResetPasswordPage }))
)
const VerifyEmailPage = lazy(() =>
  import('@/pages/VerifyEmailPage').then((module) => ({ default: module.VerifyEmailPage }))
)
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage').then((module) => ({ default: module.PrivacyPage })))
const TermsPage = lazy(() => import('@/pages/TermsPage').then((module) => ({ default: module.TermsPage })))
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage').then((module) => ({ default: module.CheckoutPage })))
const QuickBooksDisconnectedPage = lazy(() =>
  import('@/pages/QuickBooksDisconnectedPage').then((module) => ({ default: module.QuickBooksDisconnectedPage }))
)
// The owner's private dashboard. Not linked from anywhere; the server refuses its data to anyone not in ADMIN_EMAILS.
const AdminPage = lazy(() => import('@/admin/AdminPage').then((module) => ({ default: module.AdminPage })))
const InvitePage = lazy(() => import('@/pages/InvitePage').then((module) => ({ default: module.InvitePage })))

function Redirect({ to }: { to: string }) {
  useEffect(() => {
    redirectTo(to)
  }, [to])
  return <RouteFallback />
}

/** The site's "Run a free audit" and sample links. These open the sample, which needs no account. */
function isSampleEntry(search: string): boolean {
  const params = new URLSearchParams(search)
  return params.get('entry') === 'sample' || ['1', 'recovery'].includes(params.get('sample') ?? '')
}

/** Starts a guest session for a visitor who came to try the sample, instead of asking them to log in first. */
function StartGuest() {
  const { continueAsGuest } = useAuth()
  useEffect(() => {
    continueAsGuest()
  }, [continueAsGuest])
  return <RouteFallback />
}

/**
 * The workspace needs a session. A visitor who came to try the sample gets a guest session;
 * anyone else without one is sent to log in and brought back afterwards.
 */
function RequireAuth({ children }: { children: ReactElement }) {
  const { user, status } = useAuth()
  if (status === 'loading') return <RouteFallback />
  if (!user && window.location.pathname === '/audit' && isSampleEntry(window.location.search)) return <StartGuest />
  if (!user) return <Redirect to={loginUrlFor(`${window.location.pathname}${window.location.search}`)} />
  return children
}

/**
 * Someone already logged in has no reason to see the log-in or sign-up forms.
 * They go where `next` asked (as the form itself would after logging in, which
 * this redirect otherwise beats), else the dashboard.
 */
function RedirectIfAuthed({ children }: { children: ReactElement }) {
  const { user, status } = useAuth()
  if (status === 'loading') return <RouteFallback />
  if (user && !user.isGuest) return <Redirect to={nextAfterAuth()} />
  return children
}

function ScannerRoute() {
  if (window.location.pathname !== '/audit' || window.location.search !== '?entry=upload') {
    window.history.replaceState({}, '', '/audit?entry=upload')
  }
  return <AuditApp />
}

/** Pages drawn in AuthSplit; index.html gives them the same data-route. */
const AUTH_SPLIT_ROUTES = ['/login', '/signup', '/forgot-password', '/reset-password', '/verify-email', '/invite']

function RouteFallback() {
  // The account pages are reached from the marketing site's fade-out, so they hold that blank
  // grey frame (set in index.html) until they can fade in, rather than flashing a message.
  if (AUTH_SPLIT_ROUTES.includes(window.location.pathname.replace(/\/+$/, ''))) return <main aria-busy="true" />
  return (
    <main className="grid min-h-[100dvh] place-items-center bg-[#fcfbf7] text-[#08100c] [[data-theme=dark]_&]:bg-[#0f1011] [[data-theme=dark]_&]:text-[#f7f8f8]" aria-busy="true">
      <p className="text-sm text-[#5c5850] [[data-theme=dark]_&]:text-[#8a8f98]">Loading Reclaim…</p>
    </main>
  )
}

const ROUTES: Record<string, () => ReactElement> = {
  '/audit': () => (
    <RequireAuth>
      <AuditApp />
    </RequireAuth>
  ),
  '/scanner': () => (
    <RequireAuth>
      <ScannerRoute />
    </RequireAuth>
  ),
  '/login': () => (
    <RedirectIfAuthed>
      <LoginPage />
    </RedirectIfAuthed>
  ),
  '/signup': () => (
    <RedirectIfAuthed>
      <SignupPage />
    </RedirectIfAuthed>
  ),
  '/verify-email': () => <VerifyEmailPage />,
  '/forgot-password': () => <ForgotPasswordPage />,
  '/reset-password': () => <ResetPasswordPage />,
  '/privacy': () => <PrivacyPage />,
  '/terms': () => <TermsPage />,
  '/checkout': () => <CheckoutPage />,
  '/invite': () => <InvitePage />,
  '/admin': () => (
    <RequireAuth>
      <AdminPage />
    </RequireAuth>
  ),
  '/quickbooks/disconnected': () => <QuickBooksDisconnectedPage />,
}

/**
 * An invitation opened before the person had an account: once they are signed
 * in (after sign-up and confirming their email, say), they go back to it.
 */
function PendingInvite() {
  const { user, status } = useAuth()
  useEffect(() => {
    if (status !== 'ready' || !user || user.isGuest || window.location.pathname === '/invite') return
    const token = pendingInvite()
    if (token) redirectTo(`/invite?token=${encodeURIComponent(token)}`)
  }, [user, status])
  return null
}

function App() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'
  const page = (ROUTES[pathname] ?? (() => <NotFoundPage />))()

  return (
    <ErrorBoundary>
      <AuthProvider>
        <Suspense fallback={<RouteFallback />}>{page}</Suspense>
        <TermsUpdateGate />
        <PendingInvite />
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
