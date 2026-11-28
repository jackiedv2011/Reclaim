# Accounts only Jagan can set up

Written 2026-11-27. These need you to sign up, verify an email or phone, or pay, so Claude can't do them.
Each one ends with what to hand back. **Put keys in `.env` yourself and never paste them in chat.**
Claude does the setup and testing after that. Every variable is explained in `docs/deploy.md` §1.

## Part 1: test on this Mac first (no domain needed, all free)

### 1. Stripe, test mode (about 10 minutes)
1. Sign up at stripe.com. Stay in **Test mode** (toggle top right). Don't activate live payments.
2. Developers → API keys: copy the **Publishable key** (`pk_test_…`) and **Secret key** (`sk_test_…`).
3. Add to `.env`:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
   ```
4. Install the Stripe CLI (`brew install stripe/stripe-cli/stripe`) and run `stripe login` once.

**Then Claude:** runs `npm run stripe:setup` (creates the $15 and $50 prices), forwards webhooks with
`stripe listen`, and runs one test subscription end to end with Stripe's test card: start Growth, switch to
Flat, update the card, cancel. Nothing is charged in test mode.

### 2. Intuit developer app, sandbox keys: done
The app "reclaim" (workspace RECLAIM) already existed with this redirect URI; its keys are in `.env.local`.
The live sandbox test passed on 2026-11-27, and the production application is drafted in the portal
(`docs/intuit-app-assessment.md` §0). The original steps, for reference:

1. Sign up at developer.intuit.com and create an app (QuickBooks Online and Payments → Accounting scope).
2. Keys & credentials → **Development**: copy the Client ID and Client Secret.
3. Settings → Redirect URIs (Development): add `http://localhost:5174/api/integrations/quickbooks/callback` (locally everything goes through the app's address, `APP_ORIGIN` in `.env`).
4. A sandbox company is created for you automatically (Dashboard → Sandbox).
5. Add to `.env` (make the key with `openssl rand -base64 32`):
   ```
   QBO_CLIENT_ID=...
   QBO_CLIENT_SECRET=...
   QBO_TOKEN_KEY=...
   ```

**Then Claude:** runs the live sandbox test the handoff lists as a release blocker: connect, import, run the
checks, disconnect, and confirm Intuit revoked the tokens.

### 3. Google Cloud: sign-in and Gmail sending (about 20 minutes)
1. console.cloud.google.com → new project "Reclaim".
2. APIs & Services → OAuth consent screen: External, app name Reclaim, your email as support contact.
   Scopes: `openid`, `email`, `profile`, `gmail.send`. Add yourself as a **test user**.
3. Enable the **Gmail API**.
4. Credentials → Create OAuth client (Web application):
   - Authorized JavaScript origin: `http://localhost:5174`
   - Redirect URIs: `http://localhost:5174/api/auth/google/callback` and `http://localhost:5174/api/integrations/gmail/callback`
5. Add to `.env` (`GMAIL_TOKEN_KEY` from `openssl rand -base64 32`):
   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   GMAIL_TOKEN_KEY=...
   ```

**Then Claude:** tests Continue with Google, connects Gmail, and sends one approved request **to an address you
own** to check it arrives and the Gmail message ID shows in the case history.

## Part 2: going live for the pilot (needs money: a domain, about $12 a year, and hosting)

### 4. Domain
Buy one (for example `getreclaim.com`). Everything below is tied to it.

### 5. Hosting
Pick a host that runs a Docker container with a persistent disk: Fly.io, Render or Railway all work
(`docs/deploy.md` §2–3). Claude writes the host's config and does the deploy with you, then the checklist in
`docs/deploy.md` §8, including a backup and one restore test. Then fill in the hosting provider and region on
the Privacy page (§7).

### 6. Sign-up email (Resend)
Sign up at resend.com, add your domain, and add the DNS records it shows you at your domain registrar. Then set
`RESEND_API_KEY` and `EMAIL_FROM=Reclaim <no-reply@yourdomain>` on the host. This replaces sending from your
personal Gmail.

### 7. Google, for real
Add the real domain's origin and redirect URIs to the OAuth client, then **publish** the consent screen and
**submit for verification** (needed because of `gmail.send`). Google wants the privacy policy URL, the domain
verified in Search Console, and a short video of the Gmail connect flow. Review takes days to weeks; until then
only listed test users can connect Gmail. Sign-in with only `openid email profile` doesn't need review.

### 8. QuickBooks production (Intuit app assessment)
Once deployed: add the production redirect URI, run one sandbox connect on the real domain, then fill the
**[Jagan: …]** blanks in `docs/intuit-app-assessment.md` and submit the questionnaire from the developer portal
(Production settings). Switch to production keys and `QBO_ENVIRONMENT=production` only after Intuit approves.

### 9. Stripe, live (later)
Only when you're ready to charge: activate the account (business details, bank account), create live prices
with `npm run stripe:setup`, and set the live keys. Billing stays in test mode for the pilot.

## Part 3: a real business's data

The pilot data policy says real customer data only goes on the production server, never on a laptop. So:

- **Now:** ask Saagar Fresh Market and Aachis whether they'd try it, and what system they pay bills from.
- **After step 5:** they create an account on the live site and upload their own export there. With their
  permission, you look at the findings together and note every false alarm. Claude turns those notes into
  fixes to the checks.
