import { Component, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  /** Tests replace this; the page reloads. */
  reload?: () => void
}

/** The last line of defence: a message and a way on, where React would leave a blank page. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    const reload = this.props.reload ?? (() => window.location.reload())
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-[#fcfbf7] px-6 text-[#08100c] [[data-theme=dark]_&]:bg-[#0f1011] [[data-theme=dark]_&]:text-[#f7f8f8]">
        <div role="alert" style={{ maxWidth: 420, textAlign: 'center' }}>
          <h1 style={{ fontFamily: "'Schibsted Grotesk Variable', 'Schibsted Grotesk', 'Geist', ui-sans-serif, system-ui, sans-serif", fontSize: 20, lineHeight: '28px', fontWeight: 500, letterSpacing: '-0.02em' }}>Something went wrong</h1>
          <p className="text-[#5c5850] [[data-theme=dark]_&]:text-[#8a8f98]" style={{ marginTop: 8, fontSize: 15, lineHeight: '24px' }}>Reclaim may have been updated since you opened this page. Reload to get the current version. Work already saved to your account is still there.</p>
          <button type="button" onClick={reload} className="bg-[#00fd74] text-[#08100c] hover:bg-[#00e468]" style={{ marginTop: 16, height: 40, padding: '0 20px', borderRadius: 999, fontSize: 15, fontWeight: 500 }}>
            Reload
          </button>
        </div>
      </main>
    )
  }
}
