# Reclaim threat model and data inventory

Written 2026-12-04, after an attacker-minded pass over the server (`server/`) and the app (`src/`).
This page covers three things:

- what we keep about each customer, and how it is protected;
- what an attacker would try, and what stops each attempt;
- what is still up to how we run the server.

## 1. What we keep about each person who signs up

| Data | Where | Protection |
| --- | --- | --- |
| Password | `users.password_hash` | scrypt (N=2^15, per-user salt). Never stored or logged in readable form. |
| Sessions, verify, reset and invite links | `sessions`, `tokens` | Only a SHA-256 of each random token is stored. A stolen database cannot be used to sign in. |
| Uploaded ledgers and audits (vendors, invoices, amounts, bank last-4) | `projects.payload` | AES-256-GCM under `DATA_KEY`, bound to the owner and the audit, so a copied row will not open on another account. |
| Server ledger rows | `source_records`, `ledger_imports` | AES-256-GCM under `DATA_KEY`; keyed hashes for matching. |
| Uploaded documents, extracted facts, supplier replies, proposed actions | `documents`, `proposed_facts`, `inbound_messages`, `action_proposals.payload_sealed` | AES-256-GCM under `DATA_KEY`, bound to the owner and the row. |
| Google, QuickBooks and Gmail access tokens | their link tables | AES-256-GCM under separate keys (`QBO_TOKEN_KEY`, `GMAIL_TOKEN_KEY`). |
| Email, first and last name, company, onboarding answers | `users` | **Not encrypted column by column** (see §4). Encrypted in every backup, and must sit on an encrypted disk. |
| Team names, invite emails, supplier addresses we emailed, amounts requested, settlement references, proposal reasons | `organizations`, `invites`, `gmail_sends`, `recovery_fees`, `action_proposals` | Same as the row above. |
| Database backups | `server/backup.ts` | **The whole file** is AES-256-GCM encrypted under a key derived from `DATA_KEY` (new in this pass). |

We do not collect bank logins, card numbers, or full account numbers. The ledger import keeps the last four digits of an account only when the customer's file has them.

## 2. What an attacker would try, and what stops it

| # | Attack | What stops it | Status |
| --- | --- | --- | --- |
| 1 | Guess passwords for one account | 10 failed tries per account per address in 15 minutes; 50 per account from anywhere. Only failures count, so an attacker can't lock the owner out. | Fixed in this pass |
| 2 | Crash the server with a giant or crafted email address | The email check runs in linear time and caps length at 254. Auth bodies are capped at 64 KB, and all requests in flight share a 160 MB buffer cap. | Fixed |
| 3 | Exhaust memory with millions of rate-limit keys | The limiter is capped at 100,000 keys, evicting the oldest; long keys are hashed. | Fixed |
| 4 | Sign up with someone else's address first, then take over their account when they confirm (pre-hijack / login CSRF) | Opening the confirm link no longer signs anyone in by itself. The person must enter the account's password. | Fixed |
| 5 | Run production with email verification off | The server refuses to start. | Fixed |
| 6 | Use the Gmail connect link to redirect a victim to a phishing site | The return path is checked again after URL normalisation. Only `/audit...` on our own site is allowed. | Fixed |
| 7 | As an invited member, send email from the owner's Gmail without approval | Only the owner or an admin can send follow-ups; members send theirs for approval. | Fixed |
| 8 | As a member, mark money as received (it bills the success fee and closes the case) | Owner or admin only. | Fixed |
| 9 | As an admin, switch off the "second approver" rule, then approve your own request | Only the owner can switch it off. | Fixed |
| 10 | As a teammate, read another organisation's ledger by adding `?tenant=` to the URL | Ledger and intelligence requests are pinned to the workspace the person is working in. **This leak was real:** the test reproduces it with the fix removed. | Fixed |
| 11 | Delete the owner's account from a session left open on a shared computer | Deleting needs the password; Google-only accounts need a sign-in from the last 15 minutes. | Fixed |
| 12 | Read the database from another user account on the same machine | Database folder 700, database, WAL and backups 600, server umask 077. | Fixed |
| 13 | Steal a backup | The backup is encrypted. Without `DATA_KEY` it is noise, with not even an email address readable. | Fixed |
| 14 | Keep reading data after a key leak, because rotation only re-encrypted audits | Rotation now re-seals documents, replies and proposals too, so the old key can be destroyed. | Fixed |
| 15 | Plant a forged unencrypted row in the database | With a key set, the server refuses to open plain rows in sealed columns. | Fixed |
| 16 | Answer a refund request from a look-alike Gmail account | When the supplier uses a shared provider (Gmail, Outlook, Yahoo…), only the exact address we wrote to is accepted. Anything else is quarantined. | Fixed |
| 17 | Mail-provider error text ending up in logs with addresses or keys | Only the error code is logged. | Fixed |
| 18 | Reach the dev mailbox (which shows sign-in links) from the network | When the dev mailbox is on, the server listens on 127.0.0.1 only. | Fixed |
| 19 | SQL injection, path traversal, SSRF, XSS, CSRF, forged Stripe webhooks, forged OAuth callbacks | Defenses in place before this pass:<br>• parameterised SQL everywhere;<br>• no user-supplied paths or URLs fetched;<br>• no raw HTML rendering;<br>• SameSite cookies plus `Sec-Fetch-Site` and Origin checks;<br>• signed webhooks;<br>• OAuth `state` bound to the account. | Checked, no change needed |
| 20 | Known-vulnerable packages | `npm audit`: 0 vulnerabilities. | Checked |
| 21 | Secrets committed to git | None found in history. Keys live only in the environment. | Checked |

The behaviour behind each fix has a test:

- `server/hardening.test.ts`: the "an attacker probing the edges" and "per-address limits" groups.
- `server/team.test.ts`: "what a teammate cannot do".
- `server/resealRows.test.ts`.
- `server/backup.test.ts`.
- `server/inbound/inbound.test.ts`.
- `server/authFailures.test.ts`.
- `src/pages/authFailures.test.tsx`.

## 3. What depends on how we run it

Encryption is only as good as where the keys live. These are operating rules, not code:

1. **The host disk must be encrypted at rest** (most hosts do this by default; confirm it for ours). It is the only thing protecting the account details in §4 on the live server.
2. **`DATA_KEY`, `QBO_TOKEN_KEY` and `GMAIL_TOKEN_KEY` live in the host's secret store**, never in the repo, a chat or a backup folder. Keep one offline copy of `DATA_KEY`, apart from the backups. Lose it and the audits are gone.
3. **Backups go off the server** daily, and stay apart from the key (`docs/deploy.md` §5).
4. **Rotate `DATA_KEY`** if it may have been seen (`docs/deploy.md` §6). The server now finishes the job on its next start.
5. **Two-factor sign-in on every account that can reach production:** the host, GitHub, Google Cloud, Stripe, Resend and the domain registrar. A stolen founder password is now a likelier way in than the app.

## 4. What is not done, and why

- **Account details are not encrypted column by column.** Email has to be searchable to sign in. Names and company show on almost every screen. Encrypting them in place would add a lot of code for little gain: anyone who can read the live database file is already on the server, where the key also lives. They are encrypted in backups (the likelier leak) and must be on an encrypted disk. If we later host the database apart from the app, revisit this with a keyed index for email.
- **Repeat-upload fingerprints** (`upload_rows.fingerprint`) are an unkeyed 53-bit hash of vendor, invoice, date and amount. With a copy of the database someone could confirm a guess ("did they pay Acme $1,200 on 3 March?"), but could not list payments. It is low risk; switching to a keyed hash means rebuilding the table from stored audits.
- **The app does not hide the follow-up and settlement buttons from members yet.** The server refuses those actions, so this only affects the experience: a member sees a clear "ask the owner or an admin" message.
