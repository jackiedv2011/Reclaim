/**
 * Tells Reclaim's own server that a page was opened (server/visits.ts): the
 * path, the site it was reached from and the browser's time zone. Nothing is
 * stored in the browser. The marketing pages send the same from landing-site/main.js.
 */
export function reportVisit(kind: 'view' | 'sample' = 'view'): void {
  // Automated browsers (our own checks among them) are not visitors, and the owner's dashboard doesn't count itself.
  if (navigator.webdriver || window.location.pathname.startsWith('/admin')) return
  try {
    const { path, source, zone } = describeVisit(window.location, document.referrer)
    void Promise.resolve(fetch('/api/visit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, path, source, zone }) })).catch(() => {})
  } catch {
    // Counting is never worth an error.
  }
}

/** Only the path: the rest of an address can hold a password-reset or invitation token. */
export function describeVisit(location: Pick<Location, 'pathname' | 'search' | 'host'>, referrer: string) {
  let from = ''
  try {
    const host = referrer ? new URL(referrer).host : ''
    if (host !== location.host) from = host
  } catch {
    // An unreadable referrer is no referrer.
  }
  return { path: location.pathname, source: new URLSearchParams(location.search).get('utm_source') || from, zone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? '' }
}

/** Counts the page once it is actually looked at, and again when someone comes back to a tab left alone for half an hour. */
export function startVisitReports(): void {
  let last = 0
  const report = () => {
    if (document.visibilityState !== 'visible' || Date.now() - last < 30 * 60 * 1000) return
    last = Date.now()
    reportVisit()
  }
  report()
  document.addEventListener('visibilitychange', report)
}
