# Demo simplification: working note and handoff

Branch `sid/reclaim-pilot` (HEAD `5f59386`), uncommitted. Nothing committed, pushed or deployed. `stash@{0}` untouched.
The three earlier demo fixes (evidence prefill, confirm-before-evidence stays on "Add evidence", progress bar) and
`PITCH_DEMO_REVIEW.md` are preserved in the working tree.

## Baseline (before this pass)

Server: `PORT=5180 MAILBOX_PORT=5181 DATABASE_PATH=<fresh sqlite> node e2e/browser/prodServer.ts` (production build,
email captured, never sent). Viewport 1440×900, plus 390 px.

| Screen | URL | What a first-time viewer sees |
|---|---|---|
| Home | `/audit?sample=1#/home` | "Welcome", four buttons, then one vendor's area chart ("Paid to Riverside Linens…" with an unexplained −$520 delta), "Leaks to watch", three figures, money cards, a table. No audit-wide summary, no breakdown by check. |
| Nav | all | 7 main items + Workspace group (Ask, Audits, Reports, Settings) + a raw "Recent questions" chat log. Import only on Home/Findings as a secondary button. |
| Findings | `#/findings` | Figures "Flagged for review $18,174 · Payments to verify $3,465 · Prevention $384", no intro or caption. 6 tabs + Track/Vendor chips. Column "Reclaim's check" says Holds up / Doubtful / Can't tell. Row opens a 400 px side drawer. |
| Recovery sample | `/audit?sample=recovery` | 1 finding, Example Supply Co., $4,280 flagged; recovery figures as fixed earlier. |

What the old confidence badge measures (`evidenceStrength`, `src/audit/ruleChecklist.ts:116`): the share of the rule's own
checklist conditions that matched, combined with severity. Strong = high severity and ≥ 75 % matched; Limited = low
severity or < 50 %; else Moderate. It is a signal-quality reading, not a calibrated probability and not recovery
eligibility. Relabelled: Strong → "Stronger signal", Moderate → "Needs more evidence", Limited → "Weak signal".

Checks: 8 rule types (`FINDING_TYPE_ORDER`, `src/lib/labels.ts`) shown as 7 groups — exact and near duplicates share
"Duplicate payments"; the other six map one-to-one.

## Log

### Slice 1: shell, confidence labels, Home

- **Issue:** Import was buried on two screens; 7 nav items plus a chat log; Home opened on one vendor's chart with an
  unexplained delta; confidence read "Holds up / Doubtful / Can't tell", which sounds like a verdict on eligibility.
- **Repro:** `/audit?sample=1#/home` at 1440 and 390 px.
- **Change:** Import payments is the top-bar primary (kept at 390 px); Ask, notifications and account are quiet circles,
  and the separate Settings circle is gone (Settings lives in the account menu). Nav is Home · Findings · Recoveries ·
  Ledger, with Approvals as a badge on Recoveries and a compact Workspace group (Ask, Audits, Reports). "Recent
  questions" left the nav. Ledger and Recoveries get section tabs (Payments/Vendors/Trends; Cases/Approvals). Old
  routes (`#/payments`, `#/vendors`, `#/insights`, `#/approvals`, `#/settings`) still resolve; `#/ledger` is new.
  Home is now "Payment review": audit name and coverage once, a 96 px findings count with one "Review findings"
  button, "Findings by check" bars (7 groups, each a link into Findings), Next actions, Returned / Awaiting vendor,
  and the data notes in a `<details>`. Vendor chart, "Leaks to watch" and the deltas are gone. Confidence labels are
  Stronger signal / Needs more evidence / Weak signal, from the same `evidenceStrength` thresholds.
- **Passed:** `tsc -b`, `vite build`; browser `sample=1` Home shows 16 findings, bars 5/2/2/2/0/2/3 (=16), "9 possible
  payment errors · 2 bank details alerts · 5 discount opportunities".
- **Remaining:** tests that asserted "Welcome" and the old nav need updating (done in the test slice below).

### Slice 2: Findings

- **Issue:** three unexplained figures that looked additive ("Flagged for review $18,174 · Payments to verify $3,465 ·
  Prevention $384"); 6 tabs plus chips; a 400 px side drawer that crowded the list and did not fit a phone.
- **Repro:** `/audit?sample=1#/findings` at 1440 and 390 px.
- **Change:** an intro line ("Review payments that may need a closer look."), then three figures that are never
  summed: "Possible payment errors flagged · Payments to verify · Prevention", with the caption "Flagged amounts need
  review before you request a refund." Other or unknown currencies sit beside the dollar figure ("Also KWD 1.234",
  "Also €300.00 + 100.00 (currency not known)"), never inside it. Visible tabs are To review / All (the other tab
  links still resolve), and the Track/Vendor chips became one Filters control (check, kind, vendor, signal, status,
  all kept in the URL). The confidence column uses the Slice 1 labels. A row opens a centred panel on desktop and a
  full-width sheet at ≤ 768 px (`role=dialog`, `aria-modal`, focus moves in, Esc closes).
- **Passed:** browser `precision` 6/6 and `limits` 12/12 (no mixed-currency sums on Home or Findings); at 390 px the
  finding opens as a full-width dialog labelled "Review: Pine Rill Produce, invoice INV-8042", takes focus, no
  horizontal overflow.
- **Remaining:** none for the demo.

### Slice 3: Import labels

- **Issue:** import steps used internal words ("Run the audit").
- **Change:** steps read Choose file → Review rows → Check payments. `e2e/browser/flows.mjs` follows the new label.
- **Passed:** Walkthrough A (below); browser `guest` 5/5.
- **Remaining:** none.

### Slice 4: Recovery steps and summary

- **Issue:** the recovery page mixed evidence, request, approval and send without an order a newcomer could follow.
- **Change:** a step strip Verify evidence → Review request → Approve → Send or simulate, driven by the case's existing
  stage (no new state). Recoveries opens on a summary: Requested / Returned / Still outstanding / Next step. Recovery
  math is untouched; the summary reads the existing `financials` helpers.
- **Passed:** `sample=recovery` → after recording $1,500 back: Requested $3,280.00, Returned $1,500.00, Still
  outstanding $1,780.00, "46% returned". Browser `partialReturn` 5/5, `team` 30/30 (viewer blocked, stale approval
  refused).
- **Remaining:** none for the demo.

### Slice 5: Messages and Calendar (P1)

- **Issue:** no single place to see the vendor conversation or what to do next.
- **Change:** Recoveries gains tabs Cases · Approvals · Messages · Calendar (`SectionTabs.tsx`; `#/inbox`,
  `#/inbox?tab=calendar`).
  - Messages (`Inbox.tsx`): one conversation per case, built from case state (`recoverySentEmail`, `vendorUpdates`),
    each line saying how it went out. On a sample (simulated) case waiting on the vendor, "Simulate vendor reply"
    records one fictional acknowledgement through the case's own vendor-update handler: no money, no stage or
    approval change, and the button disappears once any reply is on record, so a reload or second click cannot stack
    replies. Hidden for viewers and for non-simulated cases.
  - Calendar (`data/followups.ts`): suggestions only, labelled "Suggested". Stronger signal 7 days after the last
    message, others 14; a weak signal gets "Check evidence" instead of vendor outreach; a vendor reply or a recorded
    return pauses it; closing cancels it; a follow-up date a person set on the case wins. Nothing sends or schedules.
- **Passed:** `followups.test.ts` (11 cases: cadences, weak signal, pause, close, explicit date, no stacking) and the
  `AuditApp` tests for the simulate button (once only, viewer hidden, no money/approval change). Walkthrough B.
- **Remaining:** Messages does not read real Gmail threads (see the Gmail inventory).

### Slice 6: Ask (P2)

- **Issue:** a raw "Recent questions" log in the nav; answers did not say where they came from; stray markdown.
- **Change:** Ask shows three one-click questions ("Why was this payment flagged?", "Which invoices look like
  duplicates?", "How much is still outstanding?"). The page says answers come from the current audit only (source name
  and coverage), worked out on this device, and each answer lists the findings it used as sources. Recent
  chats live inside Ask (`askHistory.ts`): one entry per conversation (asking again reopens it), with a title derived
  locally (`askEngine.titleOf`), session-only. Answers are plain text; when the engine cannot answer it says so and
  points at Findings. The engine is local and deterministic: no model call, nothing leaves the browser.
- **Passed:** `insightsAsk.test.ts`, `demoLabels.test.ts`, `AuditApp` Ask cases.
- **Remaining:** a model-backed Ask is out of scope (no external AI call with ledger data).

### Slice 7: tests and e2e retargeting

- **Issue:** unit and browser tests pinned old strings ("Welcome", "Flagged for review", "Money coming back",
  "On vendors", "All time", "Run the audit").
- **Change:** retargeted to the new labels without loosening any assertion about amounts. Two findings came out of it:
  1. The money-back record in e2e failed because the request now defaults to the recommended remedy (vendor credit)
     since the evidence-prefill fix remounts the panel; credit needs the bill where it was applied. The e2e now
     chooses "Cash refund" explicitly. Product behaviour is intended; no math changed.
  2. The Q31 coverage limit had moved into the collapsed "About this data" fold on Home. A limit should not need a
     click, so coverage notes are shown under the meta again (`.hv-limits`).
- **Passed:** see the final gate.
- **Remaining:** none.

## Gmail inventory (inventory only; nothing was connected)

- **Outbound:** `server/gmail.ts` sends from the customer's own Gmail (`openid email` + `gmail.send` only; sign-in
  scopes are separate in `server/google.ts`). The refresh token is sealed under `GMAIL_TOKEN_KEY`. At most one send per
  case (a `gmail_sends` row is reserved first). Follow-ups are stored in `gmail_follow_ups` and go out on the same
  `threadId`. Route `/api/integrations/gmail`; client `src/components/gmail/Gmail.tsx`, `src/lib/gmailApi.ts`.
- **Inbound:** `server/inbound/webhook.ts`, `POST /api/inbound/webhook/:provider`, HMAC-signed with replay and dedup
  protection. Only the `fixture` provider exists. Routing by a hashed token in To; accepted only if DKIM/DMARC pass
  and the From domain matches, otherwise quarantined.
- **Config names (values not read or printed):** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GMAIL_TOKEN_KEY`,
  `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `RESEND_API_KEY`, `SMTP*`, `INBOUND_DOMAIN`, `INBOUND_WEBHOOK_SECRET`,
  `INBOUND_EVAL`.
- **Still needed for live use:** a settings owner; an OAuth client and Google verification for `gmail.send`; a test
  mailbox; linking reply threads (`threadId`) into Messages; choosing an inbound provider; a controlled verification
  run. The Messages tab today reads case state, not Gmail.

## Walkthroughs

**A: import a practice ledger** (`D:\Reclaim\Reclaim_Practice_Ledger_15_Rows.csv`, fictional)
1. Import payments → Choose file → Review rows: 15 valid records, 10 vendors, Nov 6–24 2026, notes that bank-account
   and terms checks are weaker without those columns → Check payments.
2. Home: 15 payments, 2 findings (Duplicate payments 1, Overpayments 1); Ready to request / Returned / Awaiting vendor
   all $0.00.
3. Findings: "Possible payment errors flagged $3,405.00". Pine Rill Produce INV-8042 $3,280.00 Duplicate, Stronger
   signal (net of the $1,000 refund already received). Glass Reed Labels $125.00 Overpayment, Needs more evidence.
   Mill Creek split payments and West Fork recurring payments are correctly not flagged.
4. 390 px: dialog becomes a full-width sheet, focus inside, no horizontal overflow. Console: only guest-session 401s
   from `/api/auth/me` (expected without sign-in).

**B: sample recovery** (`/audit?sample=recovery`)
1. Open the finding → add evidence → Save evidence (form prefilled) → Review request → Approve → Send (simulated:
   captured locally, reaches no one).
2. Recoveries › Messages: the request shows as Sent, tagged Simulated → Simulate vendor reply → one Received line;
   reload keeps exactly one; case stays With vendor; Returned still $0.00; no approval change.
3. Calendar: the case shows Paused (vendor replied).
4. Ask "How much is still outstanding?" → answer labelled from the current audit with the case as source.
5. Record $1,500.00 returned (Cash refund) → Requested $3,280.00 / Returned $1,500.00 / Still outstanding $1,780.00,
   "46% returned · $1,500.00 returned · $1,780.00 outstanding".

## Final gate (2026-12-06, after the last code change)

| Check | Result |
|---|---|
| `npx tsc -b` | OK |
| `npx vitest run` | 177 files, 2493/2493 passed |
| `npx vite build` | OK |
| `npm run test:browser` (production build, local server, email captured) | 110/110: guest 5, partialReturn 5, team 30, precision 6, limits 12, fonts 48, routes 4 |
| `git diff --check` | OK |
| 390 px, focus, console | Walkthrough A step 4; only guest-session 401s in the console |

**Skipped, and why:** no real Gmail send or OAuth (no credentials, by brief); no real inbound provider (only the
`fixture` provider exists); no external AI call (Ask is local); no payment processing, account connection or deploy.
Screenshots were taken in the browser pane during the walkthroughs, not saved into the repo. Nothing was committed,
pushed or deployed; `stash@{0}` is untouched.

## Handoff

**Startup (local only, fictional data)**
```sh
cd D:/Reclaim/reclaim-pilot
npm run build
PORT=5180 MAILBOX_PORT=5181 DATABASE_PATH=D:/Temp/reclaim-demo-fresh.sqlite node e2e/browser/prodServer.ts
# open http://localhost:5180/audit?sample=recovery   (use a new DATABASE_PATH for each clean run)
```

**Four-minute click path**
1. (0:00) Top bar → Import payments → choose `Reclaim_Practice_Ledger_15_Rows.csv` → Review rows (15 rows, 10 vendors)
   → Check payments. *"Reclaim reads a payment export and runs seven checks."*
2. (0:40) Home "Payment review": 2 findings, Findings by check. → Review findings.
3. (1:10) Findings: $3,405.00 possible payment errors; open Pine Rill Produce INV-8042, $3,280.00, Stronger signal.
   *"Paid twice, $1,000 already refunded, $3,280 still out."*
4. (1:40) Switch to `/audit?sample=recovery` for a ready case: add evidence → Save evidence → Review request →
   Approve → Send (simulated).
5. (2:40) Recoveries › Messages → Simulate vendor reply; Calendar shows the follow-up Paused.
6. (3:15) Record $1,500.00 returned → Recoveries shows $3,280.00 requested / $1,500.00 returned / $1,780.00 still
   outstanding, 46% returned.
7. (3:40) Ask → "How much is still outstanding?" → answer from the current audit with sources.

**Real vs simulated**
- Real: CSV import, the eight rule checks and thresholds, finding amounts, the evidence/approval workflow, recovery
  math, role checks (viewer blocked, stale approval refused), the Ask engine (local and deterministic).
- Simulated: the vendor email (captured locally, sent to no one), the vendor reply (demo only, labelled Simulated),
  Calendar entries (suggestions, never sent). All data is fictional.

**Go/no-go:** go for a local demo on this machine. This is not pilot-ready and is not deployed: Gmail send and
inbound replies have not been verified against a real mailbox, and nothing has run outside localhost.

**Fallback:** if the import misbehaves, open `/audit?sample=1` (16 findings, all screens populated). If the recovery
sample misbehaves, restart the server with a fresh `DATABASE_PATH` and reload `/audit?sample=recovery`. As a last
resort, use the browser-pane screenshots from the walkthroughs.

**Next task:** link Gmail reply threads (`threadId`) into Messages and choose an inbound provider, then run one
controlled send-and-reply against a test mailbox owned by the team, with a named settings owner.
