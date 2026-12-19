import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import App from '@/App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('/quickbooks/disconnected', () => {
  it("says the connection has ended and how to reconnect, without needing a log-in", async () => {
    window.history.pushState({}, '', '/quickbooks/disconnected')
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ message: 'Not logged in.' }), { status: 401, headers: { 'Content-Type': 'application/json' } })))
    const { container } = render(<App />)
    expect(await screen.findByText(/no longer connected to your QuickBooks company/)).toBeTruthy()
    expect(container.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('QuickBooks disconnected')
    expect(screen.getByText('Choose Connect QuickBooks.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Log in and reconnect' }).getAttribute('href')).toBe('/api/integrations/quickbooks/connect')
  })
})
