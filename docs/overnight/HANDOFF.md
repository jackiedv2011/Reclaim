# Pilot run 3 handoff: verify the USD pilot and prepare the next release

| | |
|---|---|
| Branch | `sid/reclaim-pilot` (worktree `D:/Reclaim/reclaim-pilot`), never `main` |
| Commits | Start `2e94900` (Run 2's handoff, clean tree). End: the commit that adds this file; see `git log 2e94900..sid/reclaim-pilot` |
| Time | 2026-12-05, 13:39 to 15:45 EST, inside the 6 h budget |
| Data | Synthetic only (`e2e/browser/fixtures/`, `@example.test` accounts), disposable SQLite files in temp folders |
| Live activity | None. No push, deploy, production system, real customer record, real email, charge, money movement or external AI. No provider was called, and no provider sandbox was available on this machine (§5) |

Detailed evidence and decision records: [QA.md](QA.md), section "Run 3". The Run 2 handoff is in git (`git show 2e94900:docs/overnight/HANDOFF.md`).

## 1. START HERE

**What got better, for a user:**

- **An invited teammate can join.**
  - On a production build, an invitation link opened the marketing home page, so the person could not join at all. Development hid this because it serves the app at every address.
  - Fixed, and a test now fails if any app address is missing from the build.
  - Sign-up from an invite also fills in the invited address and says which workspace and role it joins (Q24).
- **A bookkeeper is no longer handed a money form that silently fails.**
  - Only the owner or an admin may record money received, and the server enforced that. But the bookkeeper was shown the full "Record money back" form, filled it in, and watched the entry disappear, with the reason shown at the top of the page, out of view.
  - The bookkeeper now sees who records money, and how much remains. The owner records it.
- **The pilot says its limits where they matter (§2).**
  - A blank currency is "currency not known", never "$".
  - USD-only recovery is said before import and on any non-USD finding.
  - The missing-reference limit is explained in one sentence.
- **The app serves its own fonts and loads nothing from outside once signed in (§3).**
  - Checkout loads no Stripe code while billing is off.
- **The whole pilot story now runs end to end on a production build, in Chrome and Edge, desktop and a phone-sized window.**
  - Invite, join, import, finding, evidence, request, stale approval refused, approve, preview, mark sent by hand (nothing is emailed), $500.00 partial return with Outstanding and "All time", Viewer refused.

**Bottom line.**
- Ready for a staging review.
- Not yet ready to invite USD pilot users: nothing has run on a deployed staging host, and real email delivery has never been shown.
- Not ready for a wider release.

## 2. SHOW ME

Everything below is local, with synthetic data. Email is captured, never sent.

**Start the production build** (Git Bash, from `D:/Reclaim/reclaim-pilot`):

```sh
npm ci
npm run build
PORT=5180 MAILBOX_PORT=5181 DATABASE_PATH="$TEMP/reclaim-show.sqlite" node e2e/browser/prodServer.ts
```

- This is the real server with `NODE_ENV=production`, the production CSP and routing.
- Mail goes into the database. Read it at `http://127.0.0.1:5181/?to=<address>`, which returns JSON with each message's link.
- Any request to another host is refused and logged. Delete `$TEMP/reclaim-show.sqlite` to start again.

**The invite (Q24 and §4).**
1. Open `http://localhost:5180/signup`. Sign up as `owner@example.test` with any password.
2. Open the confirmation link from `http://127.0.0.1:5181/?to=owner@example.test`, then confirm with the password.
3. Skip setup. Upload `e2e/browser/fixtures/owner-ledger.csv` and finish the import.
4. Go to Settings, then Team. Invite `bookkeeper@example.test` as Bookkeeper.
5. In a private window, open the invite link from `http://127.0.0.1:5181/?to=bookkeeper@example.test`. Click **Create an account**.
   - Expect the address filled in, and a line saying who invited `bookkeeper@example.test` to join which workspace, as a bookkeeper.
   - Sign up, confirm from the mailbox, then join.
   - Expect the owner's ledger (Northwind Supply).
6. Open the same invite link again. Expect "already used" and Log in, not Join.

**The USD workflow (§4).**
1. As the owner: Settings, Team, turn on **A second person approves**.
2. As the bookkeeper: open the $1,250.00 Northwind duplicate.
   - Confirm it.
   - Fill in the evidence.
   - Draft the request to `ap@northwind.example.test` for 1,250.00, then **Send for approval**.
3. As the owner: Approvals, then **Review**. Leave it open.
4. As the bookkeeper: change **Amount to request** to 1,000.00 and **Send for approval** again.
5. As the owner: **Approve**. Expect "The request changed after it was sent for approval" and $1,000.00. **Approve** again.
6. As the bookkeeper: on the case, open **Preview request**.
   - Expect `To ap@northwind.example.test` and $1,000.00.
   - Click **Mark request sent**. No email goes anywhere: the vendor's mailbox at port 5181 stays empty.
7. As the bookkeeper: **Record money back**. Expect "Only the owner or an admin can record money received", with no form.
8. As the owner: on the case, **Record money back**.
   - Enter 500.00, checked against bank, reference TEST-REFUND-001.
   - Click **Record settled value**.
   - On Home, "Money coming back · All time" shows Returned $500.00 and Outstanding $500.00. Reload, and it is the same.
9. As the owner: Settings, Team, make the bookkeeper a Viewer.
   - As the bookkeeper, reload and open an undecided finding. Expect a read-only line and no decision buttons.
   - Press `i` (the "needs info" shortcut). Expect "You can view this workspace but not change findings", and nothing changes after a reload.

**Currency messages (§2).**
- As the owner, upload `e2e/browser/fixtures/limits-ledger.csv`. Before you confirm the import, "Currencies in this file" says recovery works in US dollars only, with a count of the EUR and blank rows.
- After import:
  - Home lists the euro and "currency not known" amounts separately from dollars.
  - A EUR finding's page says it is in EUR, so no request can be prepared.
  - Home explains the payments without an invoice reference.

**Or let the browser suite do all of it.**
- `E2E_STACK=prod node e2e/browser/run.mjs team limits`. Screenshots land in `e2e/.artifacts/<time>/shots/`.
- To use Edge, add `CHROME_PATH="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"`. For a phone-sized window, add `E2E_VIEWPORT=390x844`.

Screenshots from this run's production-build runs:
- `e2e/.artifacts/2026-12-05T20-30-43-273Z/shots/team-bookkeeper-team-approved-preview.png`
- `…/team-bookkeeper-team-bookkeeper-money-tab.png`
- `…/team-owner-team-partial-return-home.png`
- `…/team-owner-stale-approval.png`
- `…/team-bookkeeper-viewer-finding.png`

## 3. WHAT CHANGED

- Start: `2e94900` (Run 2's handoff). End: the commit that adds this file (after `945b94e`). All commits are local on `sid/reclaim-pilot`.
- Commits, in order:
  - `77e2f5e` Q24: sign-up from an invite fills in the invited address.
  - `b0b9e06` §2: the pilot states its limits where they apply (Q6, Q8 USD-only, Q31).
  - `693e922` §3: brand fonts served by Reclaim, outside requests split, Stripe off for the pilot.
  - `945b94e` §4 and §5: invitation links work on the production build; a bookkeeper is not offered money forms; the pilot journey is replayed end to end; integrations inventory.
  - The last commit (this file): §6: final checks and this handoff.

**Fixes** (each has a decision record in QA.md, Run 3):

| What | Main files | Before | After |
|---|---|---|---|
| Q24 invite sign-up | `src/pages/SignupPage.tsx`, `InvitePage.tsx`, `src/lib/workspace.ts` | Empty email field, nothing said what was being joined, a dead invite was reported only after sign-up. `inviteSignup.test.tsx` 5 of 8 failed; team journey 16/19 | The invited address is filled in from the server (never the URL), workspace and role are named, a dead invite says so first. 8/8; team 19/19 |
| Q6 blank currency | `src/lib/detection.ts` (explanation text only), `src/lib/currency.ts`, `src/v4/screens/Findings.tsx`, `Home.tsx` | A blank-currency finding was explained in dollars ("$100.00") | "100.00 (currency not known)"; rule, class and amount unchanged, tested against the same rows in USD |
| USD-only recovery said | `src/lib/currencyCheck.ts`, `ImportPanel.tsx`, `FindingPage.tsx`, `CaseDetail.tsx` | Nothing before import said recovery is USD-only | Said before import with a count of non-USD and blank rows, and on every finding the gate refuses; a test ties the note to `eligibility.ts` for 7 currencies |
| Q31 missing references | `src/audit/dataReadiness.ts` | A vague import note, nothing after import | One sentence, in the import dialog and on Home. Detection rule unchanged |
| Fonts and outside requests | `public/fonts`, `src/index.css`, `landing-site/styles.css`, `package.json` (pinned `@fontsource`, OFL 1.1) | App fell back to system fonts; marketing pages loaded Google Fonts | App and marketing (except `/film`, `/launch`, `/together`) serve fonts from `/fonts`; fonts journey 48/48 |
| Checkout with billing off | `src/pages/CheckoutPage.tsx`, `src/billing/stripe.ts` | Loaded Stripe.js with the public demo key and showed a card form the server refuses | Asks the server first; says paid plans aren't switched on and loads nothing from Stripe; network 5/5 |
| Invitation links on the production build | `scripts/landingSitePlugin.ts` (+ new test) | `/invite?token=…` showed the marketing home page; team journey failed on the production build | The build writes the app page at every app route; a test fails if a route is missing; team 30/30 on the production build |
| Bookkeeper offered money forms | `RecoveryJourney.tsx`, `CaseDetail.tsx`, `src/v4/screens/recoveries/LiveWork.tsx` | Full "Record money back" form, then a 403 and the entry silently undone; same for Correct, Reverse and "Record earlier return" | Told "Only the owner or an admin can record money received", with what remains; no form. Server rule and money model unchanged. 3 new unit tests; team journey checks it |

**Harness changes** (test tooling, not product): `E2E_STACK=prod` runs the journeys on the production build (`e2e/browser/prodServer.ts`); `E2E_VIEWPORT`; `run.json` per run; new `limits` and `fonts` journeys; the `team` journey now replays the whole pilot story (30 checks).

**Investigated only, not changed:**
- Two "outstanding" figures on a case: the overpayment not yet returned ($1,250.00) and what is left of this request ($1,000.00). Both are right; they share a word. Founder decision below.
- When the server refuses any other change, the notice appears at the top of the page, not beside what was refused. Founder decision below.
- gsap, ScrollTrigger and lenis still load from public CDNs on marketing pages (vendoring was not approved); `/film`, `/launch`, `/together` still use Google Fonts.
- No provider was reachable: Google, QuickBooks, email, Stripe and AI were inventoried, not exercised (§5).
- Non-USD recovery and paid checkout: the remaining work and the smallest test are written down (QA.md §5), nothing was built.


**How to undo.** Nothing was pushed.
- All of Run 3: `git -C D:/Reclaim/reclaim-pilot revert --no-edit 2e94900..HEAD`.
- One fix: `git revert <sha>` with a commit above, then rerun the checks in section 4.
- No stored data, migration or schema changed, so no data needs restoring. Reverting `693e922` also removes the four pinned `@fontsource` packages and the font files copied into `public/fonts`.

## 4. WHAT YOU VERIFIED

Every result below comes from this machine. **Nothing ran on a deployed host, and no provider sandbox was used.** Full tables and artifact paths are in QA.md, Run 3, "Final checks" and §4.

**Local production build** (`npm run build`, then the real Node server with `NODE_ENV=production` through `e2e/browser/prodServer.ts`; captured mail, outside requests refused):

| Command | Outcome |
|---|---|
| `git status --porcelain --untracked-files=all` before and after `npm run build` (Q9) | 0 and 0 entries, identical. Nothing to clean up |
| `npm run build` | Exit 0. 2 warnings, both from before Run 3 (`__dirname`, chunk size) |
| `E2E_STACK=prod node e2e/browser/run.mjs` (Chrome, desktop) | 109/109: guest 5, partialReturn 5, team 30, precision 5, limits 12, fonts 48, routes 4 |
| `E2E_STACK=prod node e2e/browser/run.mjs network` (Chrome) | 5/5. The signed-in app reaches no outside host; checkout loads nothing from Stripe while billing is off |
| team, partialReturn, guest, routes and network in Chrome 390×844, Edge desktop and Edge 390×844 | All passed in each (team 30/30 each). A phone-sized window is not a device test |

**Unit tests and static checks** (no browser, no server):

| Command | Outcome |
|---|---|
| `npx vitest run` (full) | 175 files, 2,465 passed, 0 failed, 0 skipped |
| `npx vitest run` on the 9 files this run touched | 113 passed |
| `npx tsc -b` | Clean |
| `npx oxlint` | 0 errors, 254 warnings (same as the start of the run) |
| `git diff --check 2e94900 HEAD` | Clean |

**Simulation** (fakes standing in for providers): Google sign-in (fake Google, 5 tests), QuickBooks (fake Intuit, 27), Gmail sending (36), Gmail SMTP mail (3), mail outages (9), Stripe billing (`FakeStripe`, 43), plus the browser runs' capture mailbox. These prove Reclaim's side of each conversation, not the provider's.

**Provider sandbox:** none this run. No provider credentials are on this machine (only the variable names were checked). The last sandbox pass was QuickBooks on 2026-11-27, before `c04a7d6` changed `server/quickbooks.ts`.

**Deployed staging:** none. Nothing was pushed or deployed.

**Not verified:** staging, real email, any provider, Firefox, Safari, real phones, and screen readers.

## 5. CAN WE INVITE PEOPLE?

**(a) Ready for staging review: yes.**
- The whole pilot story passes on a local production build in Chrome and Edge, desktop and a 390×844 window, with no outside request from the signed-in app and nothing left over in the working tree.
- That is evidence that the build is worth deploying to staging. It is not evidence that a deployed pilot works.

**(b) Ready to invite USD pilot users: not yet.** Missing evidence, each with its next check:
1. **Nothing has run on a deployed staging host.** Next check: deploy this branch to staging and replay SHOW ME there, by hand, in Chrome and on one real phone. Pass: every step matches, the invite link opens the invite page, and Home shows $500.00 returned and $500.00 outstanding after a reload.
2. **No real email has ever been delivered.** Invitations, confirmation and password reset only reached the capture mailbox. Next check: on staging, set `RESEND_API_KEY` and `EMAIL_FROM` on a verified sending domain, then send one invite and one password reset to a mailbox we own. Pass: both arrive in the inbox (not spam), and both links open on the staging host and work once.
3. **Staging-only behaviour is untested:** the real host and TLS, the routing in front of the Node server, a managed database, and more than one server instance. Next check: part of check 1, plus a restart of the staging server between two steps. Pass: the session and data survive.
- QuickBooks is not needed for a CSV-only pilot. If pilot users will connect QuickBooks, add the QuickBooks sandbox rerun (next actions, step 3) before inviting them.

**(c) Ready for wider release: no.** Beyond (b):
- Billing has never run against Stripe. Next check: the Stripe test-mode test in QA.md §5.
- Recovery is USD-only by design. Next check: a founder decision, then the EUR test in QA.md §5.
- Google sign-in and Gmail sending are simulated only. Next check: Google OAuth verification, then one live sign-in and one send on staging.
- QuickBooks needs production Intuit keys and Intuit's app assessment.
- Marketing pages still load gsap and lenis from public CDNs.
- No real-device or accessibility audit was run. A 390×844 window is not a device test.

## 6. WHAT I DO NEXT

1. **Deploy this branch to staging, then replay SHOW ME there.**
   - Who: the founder or whoever owns the hosting account. Pushing and deploying were outside this run's permission.
   - Why first: every remaining pilot risk lives on the deployed host. Nothing else can turn "local production build" into "staging verified".
   - Pass: each SHOW ME step matches on the staging URL in Chrome and on one real phone; `node e2e/browser/run.mjs network` (pointed at staging, or a manual DevTools check) shows the signed-in app reaching no outside host.
2. **Turn on real email on staging and send to a mailbox we own.**
   - Who: the founder (owns the domain and the Resend account), then anyone to run the check.
   - Why next: an invited pilot user cannot join, confirm their address or reset a password without it, and it has never been shown.
   - Pass: an invite, a confirmation and a reset each land in the inbox within a minute, from the verified domain, with links that open on staging and work once. `docs/before-first-pilot.md` lists the DNS steps.
3. **Restore the QuickBooks sandbox keys and rerun the 2026-11-27 sandbox steps on this branch** (only if pilot users will connect QuickBooks; skip for a CSV-only pilot).
   - Who: the founder (holds the Intuit developer account), then an engineer.
   - Why: `c04a7d6` changed `server/quickbooks.ts` after the last sandbox pass.
   - Pass: connect, import, checks, sync, reconnect and disconnect all match `docs/intuit-app-assessment.md`, and the disconnect is revoked at Intuit.

**Founder decisions** (my recommendation first):
- **Pilot currency:** keep the first pilot USD-only, and invite only companies that pay in dollars. The app already says so before import and on every non-USD finding. Decide on EUR after the pilot, with the test in QA.md §5.
- **Billing:** keep it off for the pilot. Run the Stripe test-mode test (QA.md §5) before any paid plan is offered.
- **AI:** keep it off for the pilot (unchanged).
- **The two "outstanding" figures on a case:** rename the case-level one to "Not yet returned", with "of the overpayment" beneath. It is a copy-only change.
- **Refusal notices at the top of the page:** leave them for the pilot. Bookkeepers no longer reach the refusal pilot users would most likely hit; revisit if pilot users report a change that "disappeared".
- **Q24 company field for invitees:** keep it required for the pilot (unchanged from Run 2). The sign-up page now explains it.
- **Q6 (from Run 2), a blank currency cell in a file that has a currency column:** keep reading it as "currency not known", not USD. It is correct; the cost is that such pilots see lower USD totals. The app now says so in plain words (§2).
- **Q31 (from Run 2), same-day, same-price charges with no reference are never paired:** accept it as a documented trade-off for the pilot. Narrowing the guard brings back false alarms on fuel and card washes. The app now states the limit on import and on Home (§2).
- **Marketing CDN scripts (gsap, lenis):** approve vendoring them before a wider release, so marketing pages stop sending visitors' addresses to public CDNs. The app itself is already clean.
