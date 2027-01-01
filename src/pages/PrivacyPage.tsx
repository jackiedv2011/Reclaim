import { LegalLayout, Placeholder } from '@/pages/LegalLayout'
import { LEGAL_CONTACT_EMAIL } from '@/legal/terms'

export function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      summary="How Reclaim handles the information you give it: your account details, your company details, and the financial records you upload or import from QuickBooks for review."
    >
      <section>
        <h2>1. What this policy covers</h2>
        <p>
          This policy describes what information Reclaim collects when you create an account and run an audit, how that
          information is used, where it is kept, and the choices you have. It applies to the Reclaim web application
          and the reclaim marketing site. It does not cover third-party websites linked from Reclaim.
        </p>
      </section>

      <section>
        <h2>2. Account information</h2>
        <p>When you create an account we ask for:</p>
        <ul>
          <li>Your first and last name</li>
          <li>Your work email address</li>
          <li>A password, which is stored only as a salted hash and never in plain text</li>
          <li>The date and time you accepted these terms, and the version you accepted</li>
        </ul>
        <p>We use this to identify your account, let you log in, and keep a record of your agreement to our terms.</p>
      </section>

      <section>
        <h2>3. Company information</h2>
        <p>
          We ask for the name of the company you are auditing on behalf of. We use it to label your workspace and, if
          you contact us, to understand who we are speaking with. We do not verify it against any external register.
        </p>
      </section>

      <section>
        <h2>4. Uploaded financial data</h2>
        <p>
          To run an audit you upload a CSV export of payment records. Depending on what your export contains, this can
          include vendor names, invoice numbers and dates, payment dates and amounts, payment terms, general-ledger
          categories, and the last four digits of a vendor bank account. It may also contain other columns Reclaim does
          not use.
        </p>
        <p>
          This is business financial data. Treat it as such before uploading: remove columns you do not need Reclaim to
          see, and do not upload data you are not authorised to share.
        </p>
      </section>

      <section>
        <h2>5. Connected accounts: QuickBooks Online and Gmail</h2>
        <p>
          Instead of uploading a file you can connect QuickBooks Online. Until Intuit approves Reclaim for live
          QuickBooks companies, this works only with Intuit's sandbox (test) companies. You approve the connection on Intuit's own page; Reclaim never sees your Intuit
          password.
        </p>
        <p>When you connect, Reclaim receives and keeps:</p>
        <ul>
          <li>An access token and a refresh token from Intuit, which let Reclaim read the company's records until you disconnect</li>
          <li>The QuickBooks company ID and company name</li>
          <li>The date you connected and the date of your last import</li>
        </ul>
        <p>When you import, Reclaim reads only these records from the connected company:</p>
        <ul>
          <li>Vendors, bills and bill payments, including invoice numbers, dates, amounts, payment terms and the account each payment came from</li>
          <li>Vendor credits, deposits, and checks or card purchases paid directly to vendors</li>
        </ul>
        <p>
          It does not read your customers, sales invoices, payroll, employees, bank login details or attachments. The
          imported records become an audit in your workspace and are handled like an uploaded file (sections 6 to 8).
        </p>
        <p>
          <b>Reclaim only reads from QuickBooks.</b> Intuit's permission for accounting data also allows changes, but
          Reclaim's software only ever requests to read, and never creates, changes or deletes anything in your books.
          Reclaim is not affiliated with or endorsed by Intuit. Intuit and QuickBooks are registered trademarks of
          Intuit Inc.
        </p>
        <p>
          <b>Gmail, sending only.</b> On any plan you can connect a Gmail account so that recovery requests you approve are sent from your own
          address. This is a separate Google consent from signing in. You approve it on Google's own page; Reclaim
          never sees your Google password.
        </p>
        <p>
          <b>Reclaim asks Google only for permission to send email</b> (the <code>gmail.send</code> permission), plus
          your email address (<code>openid</code> and <code>email</code>) so it can show which account is connected.
          <b> Reclaim never reads, searches, lists, labels or deletes anything in your inbox</b>, and the permission it
          holds does not allow it to.
        </p>
        <p>When you connect Gmail, Reclaim keeps:</p>
        <ul>
          <li>A refresh token from Google, encrypted (section 8), which lets Reclaim send email as you until you disconnect</li>
          <li>The connected Gmail address and Google's account ID for it, and the date you connected</li>
        </ul>
        <p>
          <b>Reclaim sends only the emails you approve.</b> A recovery request goes out only after you approve it and
          then confirm the send, and only with the recipient, subject and message you approved, plus any Cc addresses
          you add.
        </p>
        <p>
          <b>Follow-ups are never sent automatically.</b> When a request you sent has no recorded reply after the
          number of days you choose (7 unless you change it), Reclaim offers a follow-up and drafts one from the facts
          already on the case, quoting your original request. It goes out only if you open it, edit it as you like and
          confirm the send, in the same Gmail conversation as your request. Reclaim sends at most one follow-up a day
          and five per case.
        </p>
        <p>
          For each email sent, request or follow-up, Reclaim keeps the Gmail message ID and conversation ID, the time,
          the sender and the recipients, and adds them to that case's history; for a request it also keeps the amount
          requested. The text of a follow-up is not stored by Reclaim. Sent emails stay in your Gmail Sent folder;
          Reclaim does not keep a separate copy beyond the letter already saved on the case. The download under Settings → Your data
          lists every email sent this way.
        </p>
      </section>

      <section>
        <h2>6. How Reclaim uses your financial data</h2>
        <p>Reclaim uses uploaded and imported records only to provide the service to you. Specifically, to:</p>
        <ul>
          <li>Run its checks for duplicate payments, overpayments, unused credits and similar errors</li>
          <li>Show you each finding together with the source rows behind it</li>
          <li>Keep a record of the decisions you make on each finding and the recovery steps you record</li>
          <li>Produce the summaries and reports shown in your workspace</li>
        </ul>
        <p>
          Reclaim does not sell your data, use it to train models, or share it with other customers. Reclaim does not
          contact your vendors on your behalf; recovery requests are drafted for you to review and send yourself.
        </p>
        <p>
          <b>AI-drafted recovery emails.</b> AI is off for every account until the account owner turns it on and
          agrees to what it sends. After that, on paid plans, when you choose to draft a recovery email with AI, Reclaim
          sends the facts of that one case to Anthropic, which provides the AI model. Before anything leaves Reclaim,
          the vendor's name, the invoice numbers, the dates and the sender are replaced with stand-ins, which Reclaim
          puts back after the draft returns. The amounts, the kind of finding and any note you add are sent as they are,
          so the request still describes a real business. Your email address and the free text in your ledger are never
          sent. Nothing is sent until you ask for a draft, and Reclaim never runs AI on your data on its own. Reclaim
          never sends anything that came from your QuickBooks connection to an AI model: a case built from QuickBooks
          data can&rsquo;t be drafted with AI.
        </p>
      </section>

      <section>
        <h2>7. Where data is stored</h2>
        <p>
          <b>With an account, your uploaded records, findings, decisions and recovery history are stored on Reclaim's
          server, attached to your account and visible only to it.</b> A QuickBooks connection is stored the same way,
          with its tokens encrypted (section 8). Your browser keeps a working copy while you are
          logged in and removes it when you log out. If you log out before your latest changes have reached the server
          (for example, while offline), the working copy stays in that browser so your next log-in can send them, for
          seven days at most; after that it is removed even if you don't log back in. In a guest session the sample audit stays in your
          browser for that tab only; the server is told only that a page or the sample was opened (section 10).
        </p>
        <p>
          <b>Reclaim's server, its database and its backups are hosted on Oracle Cloud Infrastructure, in Oracle's US
          East (Ashburn, Virginia) region.</b> Backups are taken daily, encrypted, and copied off the server into a
          private Oracle Cloud storage bucket that the server can add to but cannot read from or delete. An account you
          delete stays in backups taken before the deletion until those backups expire.{' '}
          <Placeholder>How long backups are kept (30 days is proposed) will be confirmed here.</Placeholder>
        </p>
      </section>

      <section>
        <h2>8. Security practices</h2>
        <p>
          Passwords are never stored in plain text; they are hashed with scrypt and a per-account salt before being
          saved, and never leave the server. If you sign in with Google, Reclaim receives only your name, email address
          and Google account identifier — signing in does not give Reclaim access to your Gmail or any other Google
          data. Sessions are kept in an HttpOnly cookie that page scripts cannot read. QuickBooks tokens and the Gmail
          refresh token are encrypted (AES-256-GCM) with keys kept outside the database, are never shown to your
          browser, and are never written to logs. The security of your data also depends on the security of your device and browser profile.
        </p>
        <p>
          <b>Your audits are encrypted at rest.</b> Uploaded and imported records, findings, decisions and recovery
          history are encrypted in the database with AES-256-GCM, under a key kept outside the database. Your account
          details (name, email, company) are not encrypted at rest. The working copy in your browser (section 7) is not
          encrypted. Every connection to Reclaim uses HTTPS, and pages are served with a strict Content Security Policy
          that only lets them load code from Reclaim, from Stripe at checkout, and from two public code libraries
          (cdnjs and jsDelivr) used by the marketing pages.
        </p>
        <p>
          Reclaim does not currently hold any third-party security certification (such as SOC 2 or ISO 27001). Do not
          rely on protections that are not listed here.
        </p>
      </section>

      <section>
        <h2>9. Third-party services</h2>
        <p>These services receive information from Reclaim, and only what is listed:</p>
        <ul>
          <li>
            <b>Google sign-in (optional).</b> If you choose Sign in with Google, Google tells Reclaim your Google account
            ID, email address, whether Google has verified that address, and your first and last name. Reclaim asks
            only for those (the <code>openid</code>, <code>email</code> and <code>profile</code> permissions), stores
            the account ID, email and name, and does not request access to Gmail, Drive, contacts or any other Google
            data. Google learns that you signed in to Reclaim.
          </li>
          <li>
            <b>Intuit QuickBooks Online (optional).</b> If you connect QuickBooks, Intuit learns that your company
            authorised Reclaim, and Reclaim reads the records described in section 5. Intuit's own privacy statement
            covers what Intuit does with your data.
          </li>
          <li>
            <b>Gmail (optional, sending only).</b> If you connect Gmail, Google learns that you authorised Reclaim to
            send email for you, and each recovery request you approve and send is delivered by Gmail from your address
            to the recipients you chose (section 5). Google's own privacy policy covers what Google does with your
            email.
          </li>
          <li>
            <b>Anthropic (AI drafting, paid plans, off until the account owner turns it on).</b> Receives the facts of
            a single case, with names, invoice numbers and dates replaced by stand-ins, when you ask for an AI draft, as
            described in section 6.
          </li>
          <li>
            <b>Oracle Cloud Infrastructure (hosting).</b> Runs Reclaim's server and stores its database and encrypted
            backups (section 7), so everything Reclaim stores for your account is kept on Oracle's computers in the
            United States.
          </li>
          <li>
            <b>Email delivery (Resend).</b> Account emails (verification, password reset) and messages sent through the
            contact form pass through Resend, Reclaim's email provider, so they can be delivered. Reclaim also keeps
            contact-form messages, with the name, email and role you give, on its own server so it can follow up.
          </li>
          <li>
            <b>Stripe (checkout, test mode).</b> Card details typed at checkout go directly to Stripe; Reclaim never
            sees the full card number. Billing is not live and no card is charged.
          </li>
          <li>
            <b>Public code libraries (marketing pages only).</b> The marketing pages load their animation libraries from
            cdnjs (Cloudflare) and jsDelivr. Those services receive the usual details of any web request (your IP
            address, browser and the page that asked) but no account or audit data. The app itself, once you sign in,
            loads nothing from them.
          </li>
          <li>
            <b>Fonts.</b> Reclaim serves its own fonts; the app and the marketing pages request no fonts from Google or
            any other provider. Three standalone presentation pages (<code>/film</code>, <code>/launch</code> and{' '}
            <code>/together</code>) still load fonts from Google Fonts, which may record your IP address when the font
            files are requested.
          </li>
        </ul>
        <p>
          <Placeholder>
            If Reclaim adds an outside analytics or error-reporting service, or another accounting-system integration, each provider
            and what it receives will be listed here before it is enabled.
          </Placeholder>
        </p>
      </section>

      <section>
        <h2>10. Cookies, local storage and visit counts</h2>
        <p>
          Reclaim sets one cookie that keeps you logged in. While you sign in with Google or connect QuickBooks it also
          sets a short-lived cookie (ten minutes at most) that confirms the reply came back to the same person who
          started. Reclaim uses browser local storage as a working copy of your audits while you are logged in (kept up
          to seven days after log-out only if changes had not yet reached the server, section 7). It does not set
          advertising or cross-site tracking cookies.
        </p>
        <p>
          <b>Reclaim counts visits to its own pages, on its own server, without cookies.</b> For each page opened it
          records the time, the page, the site or tagged link you came from, whether you are on a phone, tablet or
          computer, your browser&rsquo;s name and its time zone, and whether the sample was opened. To tell one visitor
          from another it stores a code made from your network address and browser with a secret key; the address
          itself is not stored with the visit, and the key is replaced every month, so visits can&rsquo;t be linked
          from one month to the next. While you are signed in, the visit is also linked to your account. Reclaim uses
          this to see how many people use it, when, and how far they get. Visits are kept for up to 12 months, are seen
          only by the people who run Reclaim, and are not shared or sold.
        </p>
      </section>

      <section>
        <h2>11. Your choices and data deletion</h2>
        <ul>
          <li>You can download everything Reclaim holds for your account from Settings → Your data → Export my data.</li>
          <li>You can delete your account from Settings → Your data → Delete my account. Reclaim first asks Intuit and Google to cancel any connection, then deletes the account and every audit, upload record, session, visit record, contact-form message and connection tied to it, and signs out every device. Copies in backups taken before the deletion are removed when those backups expire (section 7).</li>
          <li>You can delete any audit from its Settings page, which removes every record, finding and decision in it.</li>
          <li>You can disconnect QuickBooks at any time from Settings → Connected accounts. Reclaim asks Intuit to cancel its access and deletes the stored tokens; audits you already imported stay until you delete them. You can also remove Reclaim from the connected apps in your QuickBooks account.</li>
          <li>You can disconnect Gmail at any time from Settings → Connected accounts. Reclaim asks Google to cancel its access and deletes the stored token and address. You can also remove Reclaim from the third-party apps in your Google account. Emails already sent stay in your Gmail and in the case history.</li>
          <li>You can log out at any time, which ends your session on that device and removes the working copy of your audits from it (or, if changes had not reached the server yet, keeps it for seven days at most, section 7).</li>
          <li>Clearing your browser's site data for Reclaim removes the working copy and any guest-session data; your account and its audits remain on the server until you delete them or ask us to.</li>
          <li>
            To ask for anything else, or to confirm what data exists for you, email{' '}
            <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>.
          </li>
        </ul>
      </section>

      <section>
        <h2>12. Children</h2>
        <p>Reclaim is a business tool and is not directed at anyone under 18.</p>
      </section>

      <section>
        <h2>13. Changes to this policy</h2>
        <p>
          When this policy changes materially, the version and effective date at the top will change and existing
          account holders will be asked to review it the next time they log in.
        </p>
      </section>

      <section>
        <h2>14. Contact</h2>
        <p>
          Questions about this policy: <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>.{' '}
          <Placeholder>Legal entity name and postal address to be added.</Placeholder>
        </p>
      </section>
    </LegalLayout>
  )
}
