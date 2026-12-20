# Intuit production application: the full package

**Status (2026-12-19): filled in as far as anyone but the founders can take it. Not submitted.** This file has
everything needed to get Reclaim's QuickBooks Online **production keys**:
- what to paste into each portal field
- every questionnaire answer
- the test Intuit's reviewers can run
- who has to do what before anyone presses Submit

It is written from what the code on `main` does:
- QuickBooks: `server/quickbooks.ts` and the QuickBooks routes in `server/app.ts`
- Storage: `server/projectStore.ts`, `server/crypto.ts`, `server/account.ts`

It describes the code, not plans. Checked against Intuit's own pages on 2026-12-19: release notes, Publishing
requirements, Technical requirements, Security requirements.

**[Name: …]** marks a fact only that person can supply, or a decision only they can make. Intuit reads this
alongside the Privacy Policy and `docs/pilot-data-policy.md`, so keep all three in step.

Intuit's portal: developer.intuit.com → your app → **Keys and credentials**, switch to **Production** →
- **App details** (the settings tabs)
- **Compliance** (the questionnaire)

Production keys unlock when both reach 100% and Intuit approves.

### Where the portal stands (checked and saved 2026-12-19)

**Saved:**
- The production App URLs: host domain, launch, disconnect, connect/reconnect.
- The Terms and Privacy links, now on reclaim-ap.com.
- The live redirect URI, added to the **development** keys.

**App details: 83%.** The last task is your developer profile. Only Jagan can finish it:
- the mailing address
- verifying jackiedv2011@gmail.com through the **Verify** link

**Questionnaire:** every answer is filled in except **General Q3** (agreeing to Intuit's security policies).
Jagan answers it after reading the policies. One saved answer depends on a founder decision: the AI training
question says "No" (§4). The portal's progress figure still says 10% because it counts the
questionnaire as done only once it is submitted.

**Nothing has been submitted.** The questionnaire page has a **Submit** button next to Save; only the adult
signer presses it (§6).

---

## 0. What changed at Intuit since the October draft

| Intuit change | What it means for Reclaim | Done? |
|---|---|---|
| **REST requests time out after 45 seconds** (Dec 2026) | Every request Reclaim makes to Intuit now gives up at 45 s instead of hanging. | Yes, this branch |
| **Refresh tokens last 5 years at most** (June 2026) | Reclaim stores the expiry Intuit gives (`x_refresh_token_expires_in`). After it, Reclaim asks for a new connection without calling Intuit. | Yes, this branch |
| **New questions for apps that use AI** (Publishing requirements, "AI apps and MCP") | Answers are in §4. One needs a founder decision. | Answers drafted |
| **Reconnect URL is its own portal field** | `https://reclaim-ap.com/api/integrations/quickbooks/connect` | Paste in §1 |
| **Updated Developer Terms of Service** (Nov 2026) and the **App Partner Program** (July 2025) | The portal asks you to accept the new terms and pick a tier. Builder is free (see §1). | **[Jagan or a parent: accept]** |
| Security requirements: TRACE and unused methods off; `no-cache, no-store` on sensitive responses | The server now refuses TRACE, OPTIONS and any other unused method (405). API responses send `Cache-Control: no-cache, no-store`. | Yes, this branch |
| Disconnect URL for apps without Intuit sign-in: "a static page that says the connection is terminated and how to reconnect" | Someone who isn't logged in now lands on `/quickbooks/disconnected`, which says exactly that. If Intuit passes the company id, Reclaim checks that connection and deletes it if Intuit refused it. | Yes, this branch |

---

## 1. Portal fields: what to paste

### App details → Basic info
| Field | Value |
|---|---|
| App name | Reclaim |
| Logo | The October upload shows as a broken image on Intuit's consent screen, so upload it again. The portal wants 100 × 100 pixels; the copy in `pitch/` is 120 × 120, so resize it first. **[Jagan: upload it. Aditya also asked on 12/13 for the logo file to be in `main`.]** |
| Categories (saved) | Expenses; Business Insights |
| Regulated industries (saved) | None of the above. Reclaim doesn't lend, insure, give investment advice or move money. |

### App details → URLs (production)
| Field | Value |
|---|---|
| Host domain | `reclaim-ap.com` |
| Launch URL | `https://reclaim-ap.com/audit` |
| Disconnect URL | `https://reclaim-ap.com/api/integrations/quickbooks/disconnected` |
| Connect / Reconnect URL | `https://reclaim-ap.com/api/integrations/quickbooks/connect` |
| Redirect URI (production keys) | `https://reclaim-ap.com/api/integrations/quickbooks/callback`, the only one the app uses |
| Redirect URI (**development** keys, too) | Add `https://reclaim-ap.com/api/integrations/quickbooks/callback` next to the localhost one. Then the live site can run the sandbox test in §5 before production keys exist. |
| End-user licence agreement | `https://reclaim-ap.com/terms`. It currently says `tryreclaim.vercel.app/terms`: change it. |
| Privacy policy | `https://reclaim-ap.com/privacy`. It currently says `tryreclaim.vercel.app/privacy`: change it. |
| Hosting country | United States. The servers are Oracle Cloud Infrastructure, US East (Ashburn, Virginia). No fixed outbound IP. |

### App Partner Program tier
Choose **Builder**: free, with 500,000 CorePlus calls a month included. Reclaim's reads are CorePlus calls. Calls
above the cap are blocked, not billed.

Reclaim's usage:
- A small company's sync is about 7-15 GET requests.
- Syncs are capped at 20 per account per hour.
- An automatic sync runs only when someone opens the dashboard and the last sync was over 15 minutes ago.

Even 50 active companies syncing several times a day is a few thousand calls a month.

### Company and contacts (the questionnaire asks these, and so does the developer profile)
| Field | Value |
|---|---|
| Company legal name, address, country | **[Jagan: the Georgia LLC's legal name and registered address once filed (`docs/entity-prep.md`). Until it exists, ask the attorney whether to apply as an individual developer instead.]** |
| Who accepts Intuit's Developer Terms and submits | **[Jagan: check with a parent or the attorney.]** Intuit's terms are a binding contract, and all three founders are 15. Expect the person who accepts them to need to be an adult who can bind the company (`docs/entity-prep.md`, question 2). |
| Primary contact | Jagan Venkatraman, CEO, business@reclaim-ap.com, 470-404-4163 |
| Security / incident contact | business@reclaim-ap.com (Sid, privacy and security owner). PR #18 makes business@reclaim-ap.com the public address everywhere; on `main` the Terms and Privacy Policy still say reclaimbusiness1@gmail.com. **[Merge PR #18 first, then use business@reclaim-ap.com here]** |
| Developer account email | Intuit sends every compliance notice to the address registered on the app. Use one someone reads daily. |

### "Describe your app"
> Reclaim helps small and mid-sized businesses find and recover money they paid suppliers by mistake. With the
> customer's permission it reads their accounts payable from QuickBooks Online: vendors, bills, bill payments,
> vendor credits, deposits and purchases. It checks them for the same bill paid twice, overpayments and similar
> errors. Each finding shows the exact transactions behind it, and Reclaim helps the customer put together the
> evidence to ask the supplier for the money back. Reclaim only reads from QuickBooks. It never creates, changes
> or deletes anything in the customer's books, never moves money, and never contacts a supplier on its own.

### "How many QuickBooks Online customers do you anticipate?"
**[Jagan: your estimate.]** Something honest for a pilot, for example "fewer than 50 in the first year".

---

## 2. Questionnaire answers

Saved in the portal as a draft in October. **Changed** marks answers to update now.

### General
| Question | Answer |
|---|---|
| Complaints, lawsuits, government requests | No |
| Legal counsel | No. **Changed** to Yes once the attorney from `docs/entity-prep.md` is engaged. |
| Read and agree to Intuit's security policies | **[Jagan: read them, then answer Yes.]** Still blank. |
| Related to QuickBooks | Yes |
| On a sanctions list, or doing business in a listed country or region | No |
| Uses generative AI | Yes (see §4) |
| QuickBooks data used to train models | No |

### App information
| Question | Answer |
|---|---|
| Public or private | Public (any QuickBooks Online company can connect) |
| Built from scratch or on another platform | From scratch |
| Platform | Web / SaaS |
| Reads, writes or both | Reads only |
| Who can connect | Only the account owner or an admin of the Reclaim workspace, and only once signed in |
| Other platforms the app connects to | Yes: Gmail (send-only, for recovery letters the customer approves), Stripe (billing, test mode during the pilot), Anthropic (only if the account owner turns AI on, §4). Customers can also upload CSV or Excel exports from other accounting systems. |
| Anticipated customers | **[Jagan]** (see §1) |

### Authorization
The current form asks only two questions here: whether the app uses the discovery document (Yes), and whether it
uses the OAuth Playground (No). Both are saved. The rest of this table is the background, in case a reviewer asks.

| Question | Answer |
|---|---|
| Connect, disconnect and reconnect tested in sandbox | Yes (locally on 2026-11-27; repeat on reclaim-ap.com, §5) |
| When are tokens refreshed | Only when the access token has under a minute left, or after a 401 |
| Retries after a 401 | Yes: one refresh, then one retry |
| Asks the user to reconnect when access is lost | Yes ("Reconnect QuickBooks") |
| Uses the discovery document | Yes |
| Handles expired access token, expired refresh token, invalid grant, CSRF | Yes. **Changed**: an expired refresh token is now detected from Intuit's own expiry date, before any call. |
| Uses the OAuth Playground in production | No |

### API usage
| Question | Answer |
|---|---|
| APIs | Accounting API |
| When are calls made | Only on demand, while a customer is using the app. There are no background jobs and no syncs for companies whose owner isn't using Reclaim. |
| Products supported | QuickBooks Online Essentials, Plus, Advanced |
| Handles minor-version changes | Yes; pinned to minor version 75 |
| Multicurrency / sales tax | None of the above |
| Webhooks | No |
| Change data capture | Yes, only to read what changed within the last 29 days when a customer syncs; no scheduled polling. (Intuit recommends webhooks for continuous monitoring. Reclaim doesn't monitor continuously.) |

### Error handling
| Question | Answer |
|---|---|
| Error handling tested | Yes |
| Captures `intuit_tid` | Yes: in error messages and logs, never with a response body or token |
| Keeps error logs | Yes (errors only; no tokens, passwords or QuickBooks data) |
| In-app support | Yes: the Contact support link in the app sidebar, plus business@reclaim-ap.com |

### Security
| Question | Answer |
|---|---|
| Past breach requiring notice | No |
| Dedicated security team | No. Sid is the named privacy and security owner. |
| Client ID, secret and customer tokens stored securely | Yes: secrets are in the host's environment, never in the database, image or repository, and tokens are sealed with AES-256-GCM (§3). |
| "Does your app use multi-factor authentication?" | No (saved). The question is about Reclaim's own log-in, and Reclaim has no second sign-in step for customers. Still turn on MFA for the Intuit developer account, GitHub and Oracle Cloud: Intuit's annual review can ask about it. |
| CAPTCHA | No. Sign-in, sign-up, imports and syncs are rate-limited per account and per IP address instead. |
| WebSockets | No |
| One customer's data shown to another | No. Each customer's data is used only for that customer. |

---

## 3. How Reclaim handles QuickBooks data (for the questionnaire's free-text boxes and any follow-up)

**Scope:** `com.intuit.quickbooks.accounting` only. Intuit has no read-only accounting scope, so Reclaim limits
itself to reads:
- Every company-data call goes through one function (`apiGet`), which sends GET requests only.
- Requests go only to this environment's API host, and only to `query`, `cdc` and `companyinfo`.
- Queries must start with SELECT and may name only these entities: `CompanyInfo`, `Vendor`, `Bill`,
  `BillPayment`, `VendorCredit`, `Deposit`, `Purchase`.
- Reclaim reads no customers, invoices, sales, payroll, employees, attachments or reports.
- Automated tests fail if any data request uses another method, another host or another kind of statement.

**OAuth:**
- Authorization-code flow, with endpoints read from Intuit's discovery document.
- `state` is 32 random bytes, kept in an HttpOnly, Secure cookie for 10 minutes and tied to the account that
  started the flow.
- The callback exchanges the code on the server and answers with a 302 redirect. The browser never sees a
  secret, a token or a page containing them.
- The latest refresh token always replaces the previous one.

**Storage:**
| Data | Protection | Kept until |
|---|---|---|
| Access and refresh tokens, realm id, company name | Tokens: AES-256-GCM under `QBO_TOKEN_KEY`, a 32-byte key held in the host's environment. The account and realm are bound in, so a row copied to another account can't be opened. | The customer disconnects or deletes the account |
| Audits built from QuickBooks data (the payment rows, links between them, and findings) | AES-256-GCM under `DATA_KEY`, a separate key | The customer deletes the audit or the account |
| Raw API responses | Not stored. The server turns each pull into audit rows in memory and discards the rest. | n/a |

Other protections:
- **In transit:** HTTPS only, through Caddy with Let's Encrypt certificates (TLS 1.2 and 1.3). HSTS is on.
- **Deleted data:** the database overwrites deleted data (`secure_delete`).
- **Backups:** daily, encrypted, and copied to a private Oracle Object Storage bucket in the same region. The
  server can add backups there but can't read, list or delete them. **[Aditya: add the 30-day lifecycle rule;
  until then the Privacy Policy leaves retention as a placeholder.]**
- **Logs:** errors only, with the HTTP status and `intuit_tid`. Never tokens, passwords, response bodies or
  QuickBooks data.
- **Who can see it:**
  - Each customer sees only their own data; every route and query is scoped to the signed-in account, with
    cross-account tests.
  - Server access is limited to the founders.
  - Pilot rule: nobody opens a customer's audit without that customer's permission.
- **Not in place (say so if asked):** a per-customer access audit log, intrusion detection, a third-party
  penetration test, and SOC 2 or ISO 27001.
- **Patching:** `npm audit` showed 0 known vulnerabilities on 2026-12-04. Proposed policy: run it before every
  deploy and patch critical and high findings within 7 days. **[Sid: confirm]** Intuit can ask for a
  vulnerability scan within 2 weeks of a request.
- **Availability:** Intuit expects apps to be available 24/7, 99.95% of the time. Reclaim runs on one Oracle
  Cloud VM. Its container restarts on its own, but there is no second server and no uptime alert yet.
  **[Aditya: add a free uptime monitor on `/healthz` that emails the founders.]**

**Disconnect and deletion:**
| Event | What happens |
|---|---|
| Disconnect QuickBooks in Reclaim (Settings → Connected accounts) | Reclaim calls Intuit's revoke endpoint, then deletes the stored tokens and connection, even if Intuit can't be reached. |
| Disconnect inside QuickBooks, while logged in to Reclaim | Intuit sends the person to the Disconnect URL. Reclaim tries one refresh; Intuit refuses it; Reclaim deletes the connection and says so. |
| Disconnect inside QuickBooks, not logged in to Reclaim | The Disconnect URL shows `/quickbooks/disconnected`, which says the connection has ended and how to reconnect. If Intuit passes the company id, that connection is checked and deleted if Intuit refused it. Otherwise it is deleted the next time it is used. |
| Delete the account (Settings → Your data) | Revoke at Intuit, then delete the account and everything tied to it. |
| Audits after a disconnect | Kept until the customer deletes them, because they hold the customer's open recovery cases. **[Founders: or offer "also delete audits imported from QuickBooks" at disconnect. Intuit's AI questions ask whether data is deleted on disconnect (§4).]** |
| Backups | Deleted data stays in backups until they expire (30 days once Aditya's lifecycle rule is set) |

---

## 4. AI questions (new in 2026)

Intuit now asks every app that uses generative AI:
- whether Intuit customer data goes to an external model, and if so the provider, the processing region, and
  whether a contract bans training and limits retention
- whether the data is kept in AI history or logs
- whether the AI can change QuickBooks records without approval

Intuit also says customer data must not be used, by you or your AI provider, for "model training, fine-tuning,
model improvement, evaluation, analytics, or product improvement".

| Question | Answer |
|---|---|
| Does the app send Intuit customer data to an external AI model? | Yes, but only on the Pro plan, after the account owner has turned AI on (it is off for every account by default), and only when someone clicks **Draft with AI** on one case and approves what will be sent. It sends only that case's facts: the kind of finding, how strong the evidence is, the amounts, and the payment terms when they are standard ones like "Net 30". The vendor name, invoice numbers, dates and the sender's name are replaced with stand-ins first. A tone note the person types is sent too, with contact details, links and long numbers removed. The rest of the ledger, its free text and the customer's email address are never sent. Amounts are sent as they are, so the packet still describes a real business. |
| Provider | Anthropic (Claude API), model set by `ANTHROPIC_MODEL` (default `claude-sonnet-5-5`) |
| Processing region | Anthropic's privacy pages make no promise about where API requests are processed, and Reclaim doesn't choose a region. Say "not specified by the provider" rather than guessing. **[Aditya: ask Anthropic or read their Trust Center before answering.]** |
| Contract banning training and limiting retention | Partly, on what Anthropic's privacy pages say (read 2026-12-19; see "What Anthropic says" below). Not yet checked against the signed Commercial Terms or the data processing addendum, which are what Intuit means by "contract". **[Aditya and Sid: read those, and save a dated copy.]** |
| Does the app keep Intuit data in AI history, memory or logs? | No AI conversation history or memory. Each call is logged by a hash of what was sent, not its content. The draft letter the customer approves is saved on the case, inside the encrypted audit. It is deleted with the audit or account, not on disconnect (see §3). |
| Can the AI create, change or delete QuickBooks records without approval? | No. Reclaim can't write to QuickBooks at all, and every AI draft is reviewed by a person before anything is sent. |
| Are MCP tools or credentials shared with other apps? | No. Reclaim doesn't use Intuit's MCP server. |

**What Anthropic says (Privacy Center, pages dated March to October 2026):**
- **Training:** API content isn't used to train its models unless the customer joins the Development Partner
  Program or explicitly opts in (for example by sending feedback on an output). Reclaim has done neither.
- **Retention:** API inputs and outputs are deleted from Anthropic's systems within 30 days.
- **The exception:** content that Anthropic's automated safety systems flag as breaking its Usage Policy is kept
  for up to 2 years, and the classifier scores for up to 7 years. Law and abuse enforcement can also extend
  retention. Reclaim's drafts are routine business letters, so a flag is unlikely, but Reclaim can't rule it out.
- **Zero retention:** only by agreement, through Anthropic's sales team, and Anthropic still keeps safety
  classifier results.
- **Region:** nothing stated.

Intuit's wording is that data must not be used for "model training, fine-tuning, model improvement, evaluation,
analytics, or product improvement". Anthropic doesn't train on this data, so the training answer of **No** is
accurate for Reclaim and, on Anthropic's published terms, for Anthropic. The retention for safety review is the
part a reviewer could question, so describe it openly if asked rather than say Anthropic keeps nothing.

**In the portal today:** General Q6 says Yes, with a short description of Draft with AI, and the training
question says **No**.

**Decision for the founders.** AI drafting isn't switched on in production today (the live server has no
Anthropic key), so nothing is being sent now.
- **(a)** Leave it as it is and answer Yes. This needs Aditya and Sid to read the signed Anthropic terms first.
  A reviewer may ask about the safety-review retention above.
- **(b)** Turn off AI drafting for cases that came from QuickBooks, and change General Q6 to "No Intuit customer
  data is sent to an AI model". This is the shorter route to approval, and it needs a small code change that
  isn't made yet. Customers who upload their own files would still get AI drafts.

Recommendation: **(b) for the first submission.** The letters can still be written by hand, and QuickBooks
customers lose nothing the audit itself needs. If AI drafting is wanted later, the AI answers in the portal
would have to be updated first; ask Intuit how it handles a change after approval.

---

## 5. Test on the live site before submitting (with sandbox keys)

Do this on `https://reclaim-ap.com` with the **development** keys, so production keys are never needed for it:

1. **Aditya:**
   - Set `QBO_CLIENT_ID` and `QBO_CLIENT_SECRET` (development keys) on the server.
   - Set `QBO_TOKEN_KEY` (`openssl rand -base64 32`, backed up off the server).
   - Set `QBO_ENVIRONMENT=sandbox`, then redeploy.
   - The server refuses to start if only some of the three QuickBooks values are set.
2. **Jagan:** add the reclaim-ap.com redirect URI to the development keys (§1).
3. Then, with a test account on the live site:
   - Connect, using the Connect URL while logged out → log in → approve on Intuit → connected.
   - Import → findings appear → Sync now.
   - Log in from a different browser → still connected; the Connect button is hidden.
   - Disconnect in Settings → Intuit revokes the token, and the stored connection is gone.
   - Reconnect, then disconnect inside the sandbox company's Apps page → land on the Disconnect URL.
   - Log out and open the Disconnect URL → the "QuickBooks disconnected" page appears.
4. Write down the date and the result here.

**What to send Intuit's reviewers if they ask** (Intuit says this speeds up review):
- Test steps: the list above.
- A test login on reclaim-ap.com, created for them and deleted after review. Share it through Intuit's support
  case, not by email.
- A 2-minute screen recording of connect → import → findings → disconnect.

---

## 6. Who does what before anyone presses Submit

| # | Task | Who |
|---|---|---|
| 1 | Merge this branch (Intuit's newer requirements) and PR #18 (business@reclaim-ap.com); redeploy | Jagan merges, Aditya deploys |
| 2 | Confirm who may accept Intuit's Developer Terms and sign as the company; settle the legal entity, or apply as an individual on the attorney's advice | Jagan, with a parent or the attorney |
| 3 | Turn on MFA for the Intuit developer account, GitHub and Oracle Cloud (good practice; the form's MFA question is about the app's own log-in) | Everyone with access |
| 4 | Set the QuickBooks sandbox keys on the server; add the live redirect URI to the development keys; run §5 | Aditya and Jagan |
| 5 | Choose (a) or (b) in §4. For (a), read Anthropic's signed terms and save a dated copy. For (b), the code change is still to do. | Founders; Aditya and Sid |
| 6 | Add the backup lifecycle rule and an uptime monitor | Aditya |
| 7 | In the portal: finish the profile (address and email verification), accept the updated Developer Terms, pick Builder, re-upload the logo (100 × 100), read the security policies and answer General Q3. The URLs and other answers are already saved. | Jagan (or the adult signer for the terms) |
| 8 | Read this file once more against the portal, then **Submit** | The adult signer, when everyone agrees |

## 7. After Intuit approves

1. Put the **production** client ID and secret on the server and set `QBO_ENVIRONMENT=production`.
   - Keep `QBO_TOKEN_KEY` as it is.
   - The server refuses to start in production unless `NODE_ENV=production`, all three QuickBooks values are
     set, and `APP_ORIGIN` is `https://reclaim-ap.com`.
2. Connect a real company with its owner watching (a pilot customer, or a bookkeeper's client with their OK).
   Check the import against QuickBooks itself.
3. The Privacy Policy and Terms already describe the QuickBooks connection. Remove the "sandbox only" wording
   when production opens, and bump `TERMS_VERSION`.
4. Intuit may run an annual security review: apps with over 500 connections, and every listed app. Listing on
   the QuickBooks App Store is optional and adds a technical and security review (about 10 + 30 business days).
   Don't list until there are paying customers.
