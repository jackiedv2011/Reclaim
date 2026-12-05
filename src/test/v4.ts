// Test helpers for the V4 workspace (src/v4): hash routes, Home's figures and the Findings list.
import { act, screen, waitFor } from '@testing-library/react'
import { expect } from 'vitest'

/** jsdom gaps V4 touches, and reduced motion: Home's headline figures count up from $0 unless motion is reduced,
 *  and tests read the settled value. */
export function setupV4Dom() {
  Element.prototype.scrollIntoView ??= () => {}
  document.elementsFromPoint ??= () => []
  const base = window.matchMedia
  window.matchMedia = (query: string) => (query.includes('prefers-reduced-motion') ? { ...base(query), matches: true } : base(query))
}

/** Opens a V4 page by hash, as the sidebar's links do (#/home, #/findings, #/case/<id>, …). */
export async function go(path: string) {
  await act(async () => {
    window.location.hash = `#/${path}`
    // jsdom fires hashchange as a task, not synchronously.
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/** Lets a click's hash navigation land (jsdom fires hashchange as a task). */
export async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/** The V4 Home page, the first page an open audit shows. */
export const homeHeading = () => screen.queryByRole('heading', { level: 1, name: /^Welcome/ })
export const HOME_READY = () => expect(homeHeading()).toBeInTheDocument()
export const findHome = (timeout = 5000) => waitFor(HOME_READY, { timeout })

export type HomeFigure = 'Flagged for review' | 'Payments to verify' | 'Prevention' | 'Ready to request' | 'Outstanding' | 'Returned'
/** One of Home's figures, as shown ("$1,234.56"). Each is drawn next to its own label and never summed. */
export function homeFigure(label: HomeFigure): string {
  const home = document.querySelector('.home')
  if (!home) throw new Error('Not on Home')
  const term = Array.from(home.querySelectorAll('.h-label, .h-label2')).find((node) => node.textContent === label)
  if (!term) throw new Error(`No Home figure labelled "${label}"`)
  return term.nextElementSibling?.textContent ?? ''
}

/** Home's "Review N findings": the findings still waiting on a review. */
export function reviewCount(): number {
  const button = screen.getByRole('button', { name: /^Review \d+ findings/ })
  return Number(/Review (\d+)/.exec(button.textContent ?? '')![1])
}

/** The rows of the V4 Findings table (#/findings), in order. */
export function findingRows(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[role="table"][aria-label="Findings"] [role="row"][tabindex="0"]'))
}

/** The finding a Findings row opened in the drawer (#/findings?open=<id>). */
export function openFindingId(): string {
  const id = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('open')
  if (!id) throw new Error('No finding open')
  return id
}

/** The sidebar's destinations, by label (without their counts). */
export function navLabels(): string[] {
  return Array.from(document.querySelectorAll<HTMLElement>('.side .nav a.nav-item')).map((link) => {
    const copy = link.cloneNode(true) as HTMLElement
    copy.querySelectorAll('.ct').forEach((count) => count.remove())
    return copy.textContent?.trim() ?? ''
  })
}
