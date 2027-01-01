# Deploying Reclaim (supervised pilots)

Reclaim is one Node 24 process. It serves the API, the React app and the
landing site (all built into `dist/` by `npm run build`), and keeps everything
in one SQLite file. Any host that runs a container with a persistent volume and
HTTPS in front works. The provider is not chosen yet; nothing below depends on
which one it is.

- **Image:** `Dockerfile` (multi-stage, runs as the unprivileged `node` user).
- **State:** one volume at `/data`, holding `reclaim.sqlite` (plus its `-wal`/`-shm` while running).
- **Health:** `GET /healthz` → `200 {"ok":true,"database":"ok"}`, or `503` when SQLite can't be queried.
- **Startup checks:** in production the server refuses to start, listing every problem, when settings are missing or unsafe (`server/config.ts`).

## 1. Environment variables

Set these in the host's secret/environment settings. Never bake them into the
image, commit them, or pass them as build arguments. The image ignores `.env`
files entirely (`.dockerignore`), so a container only sees what the host gives it.
A blank value counts as not set. A number that isn't one (`REMEMBER_ME_DAYS=30 days`) stops the start with a message naming the setting.

| Variable | Secret? | Required | Notes |
|---|---|---|---|
| `NODE_ENV` | no | set by image | `production` in the image. Turns on Secure cookies, HSTS, static serving and the startup checks. |
| `APP_ORIGIN` | no | **yes** | Public address, e.g. `https://app.reclaim.example`. Must be `https://` with no path. Used in email links and both OAuth redirect URIs. |
| `PORT` | no | set by image | `8787`. Point the host's HTTP routing at it. |
| `TRUST_PROXY` | no | **yes** | How many proxies in front of the server add to `X-Forwarded-For`. `1` behind a host's load balancer, Caddy or nginx; `2` with a CDN in front of that; `0` if visitors connect directly. Too low and every visitor shares one rate limit; too high and a visitor can fake their address (§3). |
| `DATABASE_PATH` | no | set by image | `/data/reclaim.sqlite`. Keep it on the volume. |
| `RESEND_API_KEY` | **secret** | one provider **required** | With `EMAIL_FROM`. Resend needs a domain you own and have verified with them. |
| `EMAIL_FROM` | no | with Resend | e.g. `Reclaim <no-reply@reclaim.example>`. |
| `GMAIL_USER` | no | or this provider | Sends from that Gmail account. Used only when Resend isn't set. |
| `GMAIL_APP_PASSWORD` | **secret** | with Gmail | A Google app password (2-Step Verification → App passwords). |
| `CONTACT_EMAIL` | no | no | Where the landing site's contact form goes. Default `business@reclaim-ap.com`. |
| `REQUIRE_EMAIL_VERIFICATION` | no | no | Default `true`. Leave it on for pilots. |
| `ADMIN_EMAILS` | no | no | Who may open the owner's dashboard at `/admin`: confirmed accounts' addresses, commas between them. Everyone else gets "Page not found". Visit counting starts when this is set and the server restarts; empty turns both off. A mistyped address stops the start. |
| `SESSION_DAYS` / `REMEMBER_ME_DAYS` | no | no | Plain numbers of days. Default 1 and 30. |
| `GOOGLE_CLIENT_ID` | no (public id) | no | Both Google values set → "Continue with Google" appears. The server refuses to start with only one of the two. |
| `GOOGLE_CLIENT_SECRET` | **secret** | with the id | |
| `GMAIL_TOKEN_KEY` | **secret** | no | 32 random bytes, base64: `openssl rand -base64 32`. With the two Google values, turns on "Send from your Gmail" (all plans). Seals stored Gmail refresh tokens. Needs the Google setup in §4a. Rotating it disconnects every Gmail user, like `QBO_TOKEN_KEY` (§6). |
| `ANTHROPIC_API_KEY` | **secret** | no | Without it, "Draft with AI" reports itself unavailable. |
| `ANTHROPIC_MODEL` | no | no | Default `claude-sonnet-5-5`. |
| `DATA_KEY` | **secret** | **yes** | 32 random bytes, base64: `openssl rand -base64 32`. Encrypts every stored audit (AES-256-GCM). **Losing it loses every audit**, so keep a copy somewhere other than the server and the backups (§6). Must differ from `QBO_TOKEN_KEY`. |
| `DATA_KEY_PREVIOUS` | **secret** | only while rotating | The old `DATA_KEY` during a rotation (§6). Remove it once the rotation is done. |
| `QBO_CLIENT_ID` | no (public id) | no | QuickBooks Online GET-only adapter; Intuit's accounting OAuth scope permits writes. Sandbox is the default; production needs separate credentials and approval. All three `QBO_*` or none. |
| `QBO_CLIENT_SECRET` | **secret** | with the id | |
| `QBO_TOKEN_KEY` | **secret** | with the id | 32 random bytes, base64: `openssl rand -base64 32`. Seals stored QuickBooks tokens (AES-256-GCM). See §7. |
| `VITE_STRIPE_PUBLISHABLE_KEY` | no (public by design) | no | **Build argument**, not a runtime variable: it is compiled into the browser bundle. Must come from the **same Stripe account** as `STRIPE_SECRET_KEY` (card ids from another account are refused). Without it checkout runs on Stripe's demo test key and can't subscribe against a real account. |
| `STRIPE_SECRET_KEY` | **secret** | no | `sk_test_…` for pilots. Turns on paid plans (§7a). Without it, subscribing answers "paid plans aren't switched on" and nothing is charged. |
| `STRIPE_WEBHOOK_SECRET` | **secret** | with the key | `whsec_…` of the webhook endpoint (§7a). The server refuses to start with only one of the two. |
| `DEV_MAILBOX` | — | **must be unset** | Exposes reset links to anyone. The server refuses to start in production unless it is unset or `false`. |
| `SESSION_COOKIE_SECURE_OK` | — | never on a server | Lets a production build run over plain http, and only on a `localhost` origin, for local checks. |
| `BACKUP_DIR` | no | no | Where `server/backup.ts` writes. Default `/data/backups`. |

## 2. Build and run the container

```bash
docker build -t reclaim .
```

With a Stripe publishable key (public, safe as a build argument):

```bash
docker build --build-arg VITE_STRIPE_PUBLISHABLE_KEY=pk_live_xxx -t reclaim .
```

Run it with a named volume for `/data` and the settings from an env file kept
**outside** the repository (or the host's secret store):

```bash
docker volume create reclaim-data
docker run -d --name reclaim --restart unless-stopped -p 8787:8787 -v reclaim-data:/data --env-file /etc/reclaim/reclaim.env reclaim
curl -s http://127.0.0.1:8787/healthz
```

- The process runs as `node` (uid 1000). A named volume picks up the right
  owner from the image. If the host mounts a **directory** instead, it must be
  writable by uid 1000 (`chown 1000:1000 <dir>`), or the server can't create the database.
- First start creates the database and runs migrations. Later starts run any
  additive migrations automatically.
- `docker stop` sends SIGTERM: the server finishes in-flight requests, closes
  SQLite (folding the WAL into the main file) and exits within 10 seconds.
- **Run exactly one container per volume.** SQLite takes one writer; two
  instances on one file, or on a network filesystem (NFS, SMB, EFS), will corrupt it.
  Use a block volume (the host's "persistent disk").
- The image has a `HEALTHCHECK` on `/healthz`. If the host does its own health
  checks, point them at `/healthz` too.

If a start fails, the log names every problem, for example:

```
Refusing to start in production:
  - APP_ORIGIN must be an https:// origin with no path (session cookies are marked Secure).
  - No email provider. Set RESEND_API_KEY and EMAIL_FROM (or GMAIL_USER and GMAIL_APP_PASSWORD); ...
```

## 3. HTTPS and the domain

The container speaks plain HTTP on port 8787. HTTPS ends at the host's load
balancer or a reverse proxy (Caddy, nginx, the platform's router) that forwards to it.

1. Pick the app domain (e.g. `app.reclaim.example`) and point DNS at the host.
2. Turn on the host's managed certificate, or let Caddy fetch one.
3. Set `APP_ORIGIN` to exactly `https://` plus that domain, with no trailing path.
4. Redirect plain `http://` to `https://` at the proxy. The server sends HSTS
   (`max-age=31536000; includeSubDomains`) on every response, so browsers stay on HTTPS after the first visit.
   `includeSubDomains` covers every subdomain of the app's host: make sure they all serve HTTPS.
5. Email from Resend needs its DNS records (SPF/DKIM) on the sending domain.

**Behind a proxy, set `TRUST_PROXY`.** Sign-up, login, reset and contact-form
rate limits key on the visitor's address (`server/http.ts`). Behind a proxy the
connecting address is the proxy's, so the server takes the visitor's from
`X-Forwarded-For`, counting `TRUST_PROXY` entries from the right. Production
refuses to start without it. Check it after deploying: log in wrongly 21 times
from one network, then confirm another network can still log in.

## 4. Google sign-in and the Intuit redirect URI

Both are built from `APP_ORIGIN`, so they must match it character for character.

**Google** (console.cloud.google.com → APIs & Services → Credentials → the OAuth client):
- Authorized JavaScript origin: `<APP_ORIGIN>`
- Authorized redirect URI: `<APP_ORIGIN>/api/auth/google/callback`
- Publish the OAuth consent screen (scopes: `openid email profile` only), or only listed test users can sign in.

**Intuit** (developer.intuit.com → the app → Settings → Redirect URIs):
- Add `<APP_ORIGIN>/api/integrations/quickbooks/callback`.
- The connection is **sandbox only** today (Development keys). Production
  QuickBooks keys need Intuit's app assessment first; don't put production keys in until that's done.

The server prints the QuickBooks redirect URI it expects at startup.

## 4a. Gmail sending (Google Cloud setup)

Sending uses the **same Google Cloud project and OAuth client** as sign-in
(`GOOGLE_CLIENT_ID`). It's a separate consent from sign-in: Reclaim asks for
`gmail.send` (plus `openid email`, only to show which address is connected)
when a customer clicks **Connect Gmail**, never at sign-in. It can't read the
inbox. Someone with owner access to the Google Cloud project has to do this:

1. **Enable the Gmail API:** APIs & Services → Library → "Gmail API" → Enable.
2. **Add the redirect URI** to the existing OAuth client (APIs & Services → Credentials):
   `<APP_ORIGIN>/api/integrations/gmail/callback`. For local development also add
   `http://localhost:5174/api/integrations/gmail/callback`, or whatever `APP_ORIGIN` is in `.env`.
3. **Add the scope to the consent screen** (Google Auth Platform → Data access → Add or remove scopes):
   `https://www.googleapis.com/auth/gmail.send`. Google lists it as a **sensitive** scope.
4. **Test users:** while the app is unverified, only listed test users can connect Gmail
   (Audience → Test users → add Jagan's address, and each pilot customer's Gmail address, up to 100).
   Others see "This app is blocked" or an unverified-app warning.
5. **Verification before public use:** `gmail.send` needs Google's verification before
   anyone outside the test-user list can connect: Google Auth Platform → Verification Center. Google asks
   for a public homepage and privacy policy on a domain you've verified in Search Console, a
   justification for the scope ("sends recovery request emails the user has reviewed and approved, from
   the user's own address; never reads mail"), and a short screen recording of the connect → approve →
   send flow. It usually takes a few days to a few weeks. `gmail.send` is sensitive, not restricted, so no
   third-party security assessment is needed.
6. Set `GMAIL_TOKEN_KEY` (`openssl rand -base64 32`) in the host's secret store and restart.

Check it: Settings → Connected accounts shows a **Gmail** card. Connecting returns to the same
page with "Gmail is connected". If Google says `redirect_uri_mismatch`, step 2 doesn't match `APP_ORIGIN`
character for character.

How sending is guarded (so support can explain it): the server sends only for a case that passes the
evidence checks and the customer's approval on the server's copy, and only the approved subject,
message and recipient. Each case sends at most once (`gmail_sends` table), and a second
audit holding the same payments is refused unless the customer confirms. A send cut off by a crash or restart is treated as unconfirmed at the next start. If Gmail's answer is lost
(network failure or a Google 5xx), the case is **not** marked sent, and the customer is asked to check
their Gmail Sent folder before they can try again.

## 5. Backups and restore

`server/backup.ts` takes a consistent copy while the server keeps running
(`VACUUM INTO` reads one snapshot, WAL included), then integrity-checks the copy.

```bash
docker exec reclaim node server/backup.ts
# backup written: /data/backups/reclaim-2026-10-17T09-30-00-123Z.sqlite.enc (412 KB, encrypted, integrity ok)
```

A backup on the same volume is not a backup. Copy each one off the server, then
delete it from the volume:

```bash
docker cp reclaim:/data/backups/reclaim-2026-10-17T09-30-00-123Z.sqlite.enc ./
docker exec reclaim rm /data/backups/reclaim-2026-10-17T09-30-00-123Z.sqlite.enc
```

- Schedule it at least daily (host cron, or the platform's scheduled job), and keep 30 days.
- Audits in a backup stay sealed under the `DATA_KEY` of the day it was taken.
  **A backup is useless without that key**, and a backup together with its key
  is all the data. Keep the key and the backups in separate places.
- The whole backup file is encrypted (AES-256-GCM, under a key derived from
  `DATA_KEY`), account details included. In production the script refuses to
  write a backup without `DATA_KEY`. Inside the live database, account details
  (emails, names, company names, password hashes) are not sealed, which is why
  the host volume must be encrypted at rest.
- Test a restore once before the pilot starts and once a month.
- A volume snapshot from the host is a good second layer, but take it after a
  `server/backup.ts` run or with the container stopped. A snapshot of a live
  SQLite file can catch it mid-write.

**Restore**

1. `docker stop reclaim`
2. Keep the current file in case you need it back: `docker run --rm -v reclaim-data:/data alpine mv /data/reclaim.sqlite /data/reclaim.sqlite.before-restore`
3. Remove any leftover `/data/reclaim.sqlite-wal` and `/data/reclaim.sqlite-shm`. They belong to the old file and must not be replayed onto the restored one.
4. Decrypt it with the key that was current when it was taken:
   `DATA_KEY=... node server/backup.ts --restore reclaim-<date>.sqlite.enc reclaim.sqlite`
   (if the key has been rotated since, set the old one as `DATA_KEY_PREVIOUS`; both are tried).
   Copy the result in as `/data/reclaim.sqlite`, owned by uid 1000 (`docker cp` then `chown 1000:1000`, or a helper container).
5. Make sure `DATA_KEY` is the key that was current when the backup was taken.
   If it has been rotated since, set the old one as `DATA_KEY_PREVIOUS` and the
   server re-seals the restored audits under the current key at startup.
6. `docker start reclaim` and check `curl -s <APP_ORIGIN>/healthz`, then sign in with a known account.

Anything written after the backup was taken is lost. Tell affected pilot customers.

## 6. `DATA_KEY`: encryption at rest, and rotating it

Each stored audit (every record, finding, decision and recovery note in it) is
sealed with AES-256-GCM under `DATA_KEY`, bound to its account and audit IDs
(`server/projectStore.ts`). The audit's name and file name live only inside the
sealed payload. The key is never in the database.

**First start with `DATA_KEY`** (an existing database with plain audits): the
server seals every plain row in one transaction, then runs `VACUUM` and
`PRAGMA wal_checkpoint(TRUNCATE)`. That rebuilds the file without free pages
and empties the WAL, so no plaintext copy stays in `reclaim.sqlite` or
`reclaim.sqlite-wal`. The log says `encrypted N stored audits at rest`.
`VACUUM` needs free disk about the size of the database, and can take a while on a big one.
From then on `secure_delete` is on, so deleted audits and deleted accounts are
zeroed in the file instead of left in free pages.

What that does **not** clean up, so plan for it:
- Backups and volume snapshots taken before the first encrypted start still hold
  plaintext. Delete them once a fresh backup exists, or keep them under the same access as the live data.
- Disk blocks SQLite gave back to the filesystem (the old file VACUUM replaced,
  the truncated WAL) are not overwritten. Use a host volume that is itself encrypted at rest.
- The browser's working copy (localStorage) is plain JSON while someone is signed
  in, and is removed when they log out or delete their account.

**Rotating `DATA_KEY`** (if it may have leaked, or someone who had it leaves).
Nobody is signed out, and nothing needs reconnecting.

1. Generate a new key: `openssl rand -base64 32`.
2. Set `DATA_KEY` to the new key and `DATA_KEY_PREVIOUS` to the old one. Restart.
   At startup every audit is re-sealed under the new key, then the file is vacuumed and the WAL truncated.
3. Check the log for `encrypted N stored audits at rest`, and that `/healthz` and sign-in work.
4. Remove `DATA_KEY_PREVIOUS` and restart.
5. Take a fresh backup. Keep the old key, stored as carefully as the new one,
   for as long as you keep backups taken under it (30 days), then destroy it.

**Never just replace `DATA_KEY` without step 2.** The database keeps a value sealed under its key and the server
checks it at startup: with a different key, and no `DATA_KEY_PREVIOUS` that matches, it refuses to start and changes nothing.

**One audit that can't be opened** (a damaged row) doesn't stop the server or the account. It is left in the database
as it is, reported as `unreadable` by `GET /api/projects` and `unreadableAudits` in the export, never saved over, and logged. Restore it from a backup.

## 7. Rotating `QBO_TOKEN_KEY`

The key seals each customer's QuickBooks tokens. There's no re-encryption
step: tokens sealed with the old key can't be opened with the new one.

**Rotating it disconnects every QuickBooks user. Each one reconnects from
Settings.** No audits or other data are lost. Rotate when the key may have
leaked, or someone who had it leaves.

1. Generate a new key: `openssl rand -base64 32`.
2. Replace `QBO_TOKEN_KEY` in the host's secret store and restart the container.
3. Tell pilot customers who had QuickBooks connected to reconnect it.
4. Destroy every copy of the old key. Backups taken before the rotation still
   hold tokens sealed with it, so a leaked old key plus an old backup exposes
   them until those tokens expire. If the key leaked, also revoke the app's tokens in the Intuit developer portal.

`QBO_CLIENT_SECRET` and the other secrets rotate in their own consoles: issue
the new value, update the host, restart, then revoke the old one.

## 7a. Paid plans (Stripe)

Billing lives in `server/billing.ts`; the REST client is `server/stripe.ts` (no SDK).

- **Prices:** two monthly USD prices found by lookup key, `reclaim_growth_monthly` ($15) and `reclaim_flat_monthly` ($50). Create them once per Stripe account (test and live are separate) with `npm run stripe:setup` (reads `STRIPE_SECRET_KEY` from `.env`; safe to re-run; a live key needs `--live`). The server refuses to sell a plan whose price isn't exactly what the site says.
- **Source of truth:** `users.plan` is only set from a subscription read back from Stripe. Checkout and Settings read it right after a change so the app switches at once; the webhook keeps it right afterwards (renewals, failed payments, the end of a cancelled period). Webhook payloads are treated as pointers: the subscription is re-fetched with the pinned API version (`2024-06-20`).
- **Transitions:** Free → Growth/Flat (card, 3-D Secure supported); Growth ↔ Flat (prorated, charged now; if that charge fails the plan doesn't change); Cancel (paid features stay on until the period ends, then Free); Keep plan (undo a cancel). `past_due` keeps access while Stripe retries; when retries run out Stripe cancels and the account returns to Free. Configure retries in Stripe → Settings → Billing → Subscriptions and emails → "Manage failed payments" (recommended: cancel the subscription after the last retry).
- **Updating a card:** `/checkout?card=update`. The new card becomes the one the subscription charges; if a bill failed it is tried again at once (3-D Secure supported), otherwise nothing is charged.
- **One subscription per account:** billing changes run one at a time per account. Starting a plan first cancels earlier unpaid attempts, so an abandoned 3-D Secure page can't charge later. Deleting an account cancels every subscription of that Stripe customer that could still charge. A log line starting `billing: cancelled duplicate subscription` means a customer was charged twice by an older version: check it for a refund.
- **Replaced prices:** the server remembers which plan each Stripe price id stands for, so archiving or replacing a price doesn't change existing subscribers. If Stripe can't be reached while handling an event, the webhook answers 500 and Stripe retries.
- **Stored:** only Stripe's customer and subscription ids (`billing_accounts`). Card data never reaches the server.
- **Growth's proposed 10% success fee:** automatic success-fee invoicing is disabled. A customer-entered return creates no billable fee. Existing unbilled legacy fee rows are quarantined at startup; any already-invoiced item needs operator review. Define independent matching, attribution, reversals, customer approval and invoiceable fee events before activating this feature. Subscription billing is separate and may charge if Stripe live credentials are configured, so verify the deployment configuration before enabling checkout.

**Webhook endpoint.** Stripe Dashboard → Developers → Webhooks → Add endpoint:
URL `https://<APP_ORIGIN host>/api/billing/webhook`, events `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`. Copy its signing secret into `STRIPE_WEBHOOK_SECRET`.

**Locally,** with the [Stripe CLI](https://docs.stripe.com/stripe-cli):

```bash
stripe login
stripe listen --forward-to localhost:8790/api/billing/webhook
```

`stripe listen` prints a `whsec_…` for this session: put it in `.env` as `STRIPE_WEBHOOK_SECRET` and restart the API.

**Without keys,** `node server/devFakeBilling.ts` runs the API against an in-memory fake Stripe (same as the tests) with its events delivered to the webhook; see the header of that file. Test cards: 4242 4242 4242 4242 succeeds, 4000 0000 0000 9995 declines, 4000 0025 0000 3155 asks for 3-D Secure.

## 8. Pre-launch checklist

- [ ] `docker build` succeeds from a clean checkout. The image has no `.env` or `data/`: `docker run --rm reclaim ls -a /app` shows no `.env`.
- [ ] Domain resolves, HTTPS works, `http://` redirects to `https://`.
- [ ] `APP_ORIGIN` matches the domain exactly. The container starts with no "Refusing to start" lines.
- [ ] `TRUST_PROXY` set to the real number of proxies (§3).
- [ ] `GET /healthz` returns 200 through the public URL. The host's health check uses it.
- [ ] Volume mounted at `/data` and survives a container restart: sign up, restart, sign in.
- [ ] Email works end to end: sign up with a fresh address, get the verification email, follow the link, run a password reset.
- [ ] `/admin`: with `ADMIN_EMAILS` set, it opens for that account and shows "Page not found" to any other. Open the home page in a private window and check the visit appears.
- [ ] `DEV_MAILBOX` is unset. `GET /api/dev/mailbox?to=x` returns 404.
- [ ] Google sign-in works on the real domain (origin and redirect URI set, consent screen published).
- [ ] QuickBooks: either all three `QBO_*` set with the redirect URI registered at Intuit, or none set.
- [ ] `DATA_KEY` set, different from `QBO_TOKEN_KEY`, and a copy kept apart from the server and the backups. The first-start log says audits were encrypted (or there were none).
- [ ] Any backups or snapshots from before encryption deleted, or held under the same access as live data. The host volume is encrypted at rest.
- [ ] Gmail: `GMAIL_TOKEN_KEY` set, Gmail API enabled, redirect URI and `gmail.send` scope added (§4a). Until Google verifies the app, only listed test users can connect. Send one request to an address you own and check it arrives and shows the Gmail message ID in the case history.
- [ ] Daily backup scheduled and copied off the server. One restore tested, with the key.
- [ ] Secrets live only in the host's secret store. Nobody has pasted them in chat, tickets or the repo.
- [ ] One container per volume. No autoscaling to more than one instance.
- [ ] Pilot customers know it's supervised: billing is test-mode only, and QuickBooks is sandbox only.
- [ ] Stripe: prices created (`npm run stripe:setup`), webhook endpoint added with the five events, both `STRIPE_*` secrets set, `VITE_STRIPE_PUBLISHABLE_KEY` from the same account baked into the build. One test subscription started, switched, cancelled.
- [ ] Rate limiting behind the proxy (§3): accepted for this pilot, or fixed.
- [ ] Data policy (`docs/pilot-data-policy.md`) reviewed by the founders, and the Privacy Policy updated to match.

## Running a production build locally

To check the production build on this Mac without real email or the main checkout's `.env`:

```bash
npm run build
env -i PATH="$PATH" HOME="$HOME" NODE_ENV=production SESSION_COOKIE_SECURE_OK=1 PORT=8799 APP_ORIGIN=http://localhost:8799 DATABASE_PATH=/tmp/reclaim-qa.sqlite RESEND_API_KEY=re_not_real EMAIL_FROM=qa@localhost DATA_KEY="$(openssl rand -base64 32)" node server/index.ts
```

The dummy Resend key gets past the startup check. Any email the server tries to send fails, which is fine for browsing.
A fresh `DATA_KEY` each run means audits saved in an earlier run can't be read; use a fresh `DATABASE_PATH` too, or keep the key.
