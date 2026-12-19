import { AuthSplit } from '@/pages/AuthSplit'
import { LEGAL_CONTACT_EMAIL } from '@/legal/terms'

/**
 * `/quickbooks/disconnected`: where Intuit's Disconnect URL lands someone who
 * isn't logged in to Reclaim after they disconnected it inside QuickBooks.
 * A plain page: the connection has ended, and how to reconnect.
 */
export function QuickBooksDisconnectedPage() {
  return (
    <AuthSplit
      title={['QuickBooks', 'disconnected']}
      titleSize="long"
      lede="Reclaim is no longer connected to your QuickBooks company, so it can no longer read your books."
      alternate={
        <>
          Questions? Email <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>.
        </>
      }
    >
      <div className="rc-note" role="status">
        <p>To connect again:</p>
        <ol>
          <li>Log in to Reclaim.</li>
          <li>Choose Connect QuickBooks.</li>
          <li>Approve the connection on Intuit's page.</li>
        </ol>
        <p>
          Audits you already built from QuickBooks stay in your account until you delete them. To delete them, or your
          whole account, log in and open Settings, then Your data.
        </p>
      </div>
      <a className="rc-btn" data-theme="green" href="/api/integrations/quickbooks/connect">
        Log in and reconnect
      </a>
      <a className="rc-btn" data-theme="dark" href="/">
        Back to Reclaim
      </a>
    </AuthSplit>
  )
}
