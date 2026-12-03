import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
  // The sample is kept per tab (sessionStorage); one test's sample must not reappear in the next.
  if (typeof window !== 'undefined') {
    for (let i = window.sessionStorage.length - 1; i >= 0; i--) {
      const key = window.sessionStorage.key(i)
      if (key?.includes('reclaim.sample-session')) window.sessionStorage.removeItem(key)
    }
  }
})

// Server tests run in the node environment, where there is no window to patch.
const hasWindow = typeof window !== 'undefined'

if (hasWindow) Object.defineProperty(window, 'scrollTo', { value: vi.fn(), writable: true })

if (hasWindow && !window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })
}

if (hasWindow && !('IntersectionObserver' in window)) {
  class MockIntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
  // @ts-expect-error jsdom has no IntersectionObserver
  window.IntersectionObserver = MockIntersectionObserver
}

if (hasWindow && !navigator.clipboard) {
  Object.assign(navigator, {
    clipboard: {
      writeText: () => Promise.resolve(),
    },
  })
}
