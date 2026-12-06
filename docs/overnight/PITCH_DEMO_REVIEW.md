# Pitch demo review: the recovery sample on the local production build

Reviewed 2026-12-05 on `sid/reclaim-pilot` at `5f59386`, with a clean working tree. No product code was changed.

- **What ran.** The production build (`dist/`, built from `945b94e`; `5f59386` changed only docs) on the real Node server, through `e2e/browser/prodServer.ts`.
- **Data.** Reclaim's built-in "Sample recovery exercise": fictional, 2 payments, 1 vendor.
- **Safety.**
  - Mail is captured, never sent.
  - Requests to any other host are refused.
  - `ANTHROPIC_API_KEY` is unset.
  - After page load, the browser made no network requests for the whole walkthrough. The only error was the guest check (`401` on `/api/auth/me`).
- **Not done.** Nothing was pushed or deployed, no money moved, and no model was called.

The whole workflow was completed once in the browser, from checking to a partial recovery: $1,500.00 back and $1,780.00 still outstanding. One step needed a fallback, the request amount on the case page (fix #1 below).

---

## START HERE

**1. Start the server.** In Git Bash, from `D:\Reclaim\reclaim-pilot`:

```bash
cd /d/Reclaim/reclaim-pilot
git status --short            # should print nothing
npm run build                 # only if dist/ is missing or you changed code since 945b94e
PORT=5180 MAILBOX_PORT=5181 DATABASE_PATH="$TEMP/reclaim-demo.sqlite" node e2e/browser/prodServer.ts
```

The same in PowerShell:

```powershell
cd D:\Reclaim\reclaim-pilot
$env:PORT=5180; $env:MAILBOX_PORT=5181; $env:DATABASE_PATH="$env:TEMP\reclaim-demo.sqlite"; node e2e/browser/prodServer.ts
```

- **Ready when:** the log says `production build on http://localhost:5180: email dev (captured, never sent), production=true, devMailbox=false`.
- **Stop it:** press Ctrl+C in that terminal. If it is running in the background, run `netstat -ano | findstr :5180`, then `taskkill /PID <pid> /F`.
- **Start over:** delete the SQLite file. The demo itself doesn't need this, because the sample lives in the browser tab.

**2. Open the sample:** **http://localhost:5180/audit?sample=recovery**

- **No account or role needed.** It runs as a guest ("Account: Guest session") and the banner says "Demo data — not saved to your account".
- **A guest approves their own requests.** The Approves field reads "You". The second-person approval rule (owner or admin) applies only in a signed-in team workspace (see Approvals below).
- **This URL resets the sample to fresh every time you open it.** A plain reload of the same tab (F5, no `?sample=` in the address) keeps your progress.
- **Each tab keeps its own state.** I checked: resetting the sample in a second tab didn't change the first tab, and the first kept its progress after a reload.

**3. The first screen is Home** (`#/home`, heading "Welcome"). The first click is the sidebar **Audits**, to show where the ledger came from. If you're short on time, click **Review 1 finding** instead.

---

## WALK ME THROUGH IT

These are the exact labels I saw, in order, with the amounts on screen. "Click" means a live click.

### 1. Home: what was paid and what was found

URL `#/home`.

- **On screen:**
  - "Welcome", with buttons **Review 1 finding**, **Import payments**, **Recoveries**, **Insights**.
  - "Paid to Example Supply Co. **$8,560.00**" (Jan – May 2025).
  - "Vendors with open findings: Example Supply Co. · 1 open".
  - The card "Example Supply Co. · Duplicate payment · **$4,280.00** · Duplicate payment of invoice SAMPLE-4280 · Holds up".
  - "Found to review: Flagged for review $4,280.00".
- **What it does:** Home summarises the imported ledger and what the checks found.
- **Notice:** the footer gives the source: "Reclaim's sample ledger · covers May 4, 2025 – May 9, 2025 · 2 payments · 1 vendor".

### 2. Audits: where the ledger came from and how checks start

Click the sidebar **Audits** (`#/audits`).

- **On screen:**
  - Source "Sample recovery exercise · Sample data · 2 newly imported · 0 rejected · 0 overlapping".
  - **"5 of 8 checks ran"**:
    - **Found 1:** exact duplicate.
    - **Ran clear:** near-duplicate, overpayment, outlier, shared invoice number.
    - **Could not run:** the bank-account-change check (needs a bank-account column) and the discount checks (need payment terms).
  - "Reclaim only reads the files you give it… cannot change your books."
- **What it does:** each import runs the checks automatically. In a real workspace the import comes from **Import payments** (CSV) or a QuickBooks sync. Here the sample is the import.
- **Notice:** it says which checks could not run and why. Point this out: Reclaim is honest about what it didn't check.

### 3. Findings: one duplicate payment and why it was flagged

Click **Findings** in the sidebar, or **Review 1 finding** on Home.

- **The list.** Click the **All** tab first (see step 4 for why). The row reads May 9 · Example Supply Co. · Needs review · **$4,280.00** · Duplicate payment · Payment · Holds up.
- **The side panel.** Clicking the row opens a side panel on the right. It shows "$4,280.00 · Needs review", "Reclaim's check · Holds up", and "Checked · 3 of 4 passed" (✓ Same vendor, ✓ Same invoice reference, ✓ Same amount, plus a dimmed "Different payment date").
- **The proof table**, in the panel. The expand icon at the panel's top right opens the same content full-page at `#/findings/exact_duplicate-rec_0-rec_1`.
  - Paid **May 4, 2025** and **May 9, 2025**.
  - Bill **SAMPLE-4280**, **$4,280.00** each.
  - Method "Payment", from "Sample data", "Paid from: Account not in the file".
- **Why it was flagged:** the same vendor was paid the same invoice reference for the same amount twice, five days apart.

### 4. Evidence: what the imported rows establish and what needs confirmation

The panel's footer reads "3 of 5 confirmed. **Finish the checks** to confirm." Click **Finish the checks** to scroll to the "Quick check" list.

- **Established by the imported rows** (pre-ticked, tagged "Your records"): Same vendor, Same invoice reference, Same amount.
- **Needs a person to confirm** (unticked):
  - "Vendor statement: Ask the vendor to confirm how each payment was applied…"
  - "GL category: Confirm the GL category with accounting…"
- **Click:** tick both, then **Confirm**. The keyboard shortcuts are C / I / D. Clicking Confirm before both are ticked does nothing visible (fix #3).
- **Why the All tab:**
  - From **All**, the list stays put after Confirm. The row becomes "Investigating", and the panel shows "You · Confirmed as real" and the link **Add evidence to start a recovery**.
  - From **To review**, the app shows an empty list with a wrong message instead (fix #2).
- **Click:** **Add evidence to start a recovery**. This opens the case page `#/case/exact_duplicate-rec_0-rec_1`.

**On the case page** ("Needs more context"):
- **"Why it was flagged":** "Invoice SAMPLE-4280 from Example Supply Co. was paid 2 times at $4,280.00 … The ledger rows alone do not prove separate settled payments or money owed."
- **Fact tape:** Days apart 5, Difference $0.00.
- **The evidence form is pre-filled with fictional records:**
  - Payments SAMPLE-PAY-1 and SAMPLE-PAY-2, with bank refs "Sample bank statement line 1/2", settled.
  - The refund, credit, void and duplicate checks, all ticked.
  - Under "Refunds and applied credits already confirmed": **$1,000.00** Refund (SAMPLE-REFUND-1000).
- **"Still needed (1)":** your name, as the person confirming these facts.
- **Notice:** "Your answers are assertions based on the cited records, not independent bank verification." This is the line that separates what the ledger shows from what a person attests.
- **Click:** type a name (I used "Demo Owner") → **Save evidence**.
- **Result:**
  - "Money to claim back · Awaiting approval".
  - "Amount: Outstanding **$3,280.00**", which is $4,280.00 less the $1,000.00 already refunded.
  - The steps: Prove it ✓ → Approve the request → Send it to the vendor → Money comes back → Record it in your books.
- **Do not use the request form on this page.** It shows Amount **0.00** with a red "Enter the amount to request." and an empty vendor email (fix #1). Go to step 5 instead.

### 5. Request preview

Click the sidebar **Recoveries**, then the **SAMPLE-4280** row ("Example Supply Co. · Prepare the request · Ready to request · $3,280.00"). This opens `#/recoveries/r-exact_duplicate-rec_0-rec_1`.

- **Pre-filled correctly here:**
  - "Amount to request" **3280.00**, with "The evidence supports up to $3,280.00".
  - Vendor email **billing@example-supply.test** ("Workspace supplier record · Sample supplier master").
  - "Suggested: a cash refund"; Ask for: Refund / Account credit / Offset against our next payment.
  - "Draft with AI (paid plans)" is disabled. No model is involved.
- **Click:** tick **I confirmed this supplier billing address**.
- **Optional click:** open **Attachments · none selected** and tick **Include a payment evidence summary**. This adds `payment-evidence.txt`, which lists SAMPLE-4280 and both $4,280.00 payments.
- **Click:** **Preview request**. Check:
  - **To:** billing@example-supply.test.
  - **Subject:** "Request for refund — duplicate payment on invoice SAMPLE-4280".
  - **Body:** "…$4,280.00 on May 4, 2025 and $4,280.00 on May 9, 2025. The extra payment comes to $4,280.00. Payment references: SAMPLE-PAY-1, SAMPLE-PAY-2. We have already received $1,000.00 in refunds. We request a refund of **$3,280.00** for the duplicate payment." Signed "Accounts Payable Team".
  - "Included attachment · payment-evidence.txt".
- **Notice:** the amount, the prior refund, and both payment references all appear in the draft. The page also says "This isolated sample records a simulated send. External sending is disabled."

### 6. Approvals

- **Click:** answer **Was this issue already known before Reclaim found it?** → **No, Reclaim surfaced it**. The approve button stays disabled until this is answered.
- **Click:** **Approve recovery request** → "Approved for outreach". The right rail now shows the vendor email and Progress "Requested $3,280.00".
- **What approval does.** It records the go-ahead on this exact package: content, recipient, attachment, amount and method. The UI says "Approving records your go-ahead; it does not send an email." Sending is a separate step.
- **Who can approve.**
  - In a team workspace, only the **owner or an admin**. Settings → Team says "A second person approves every request" and "Recovery requests you prepare go to the owner or an admin to approve."
  - A bookkeeper can prepare but not approve, and cannot record money received.
  - The guest sample approves for itself ("Approves: You").
- **The Approvals page** (sidebar **Approvals**, `#/approvals`) afterwards shows "Waiting for approval 0" and, under Decided, "Example Supply Co. · Duplicate payment of invoice SAMPLE-4280 · Approved · … · $3,280.00 · Open recovery". The page itself does not say who may approve.

### 7. Recoveries: send, then record a partial return

- **Click:** **Simulate sending request**.
  - Status becomes "With vendor".
  - The Emails tab shows the message marked "Sample data · a simulated send, nothing reached the vendor".
  - "With the vendor: Asked for $3,280.00 on Dec 5, 2026 · $3,280.00 outstanding".
  - Next follow-up 12/11/2026.
- **Click:** the **Record money back** tab and fill it in:
  - **Amount settled:** change 3280.00 to **1500.00**.
  - **Date it arrived:** leave as today.
  - **Came back as:** Cash refund.
  - **Checked against:** Bank transaction.
  - **Settlement reference:** SAMPLE-REFUND-1500.
- **Click:** **Record settled value**.
- **Result:**
  - Status **"Partly returned"**.
  - "Asked for $3,280.00 on Dec 5, 2026 · **$1,500.00 back so far · $1,780.00 outstanding**".
  - "$1,500.00 came back · Cash refund · SAMPLE-REFUND-1500", with **Correct this entry** and **It bounced or was reversed**.
  - "**$1,780.00 remains on this request**".
- **Where it is recorded:**
  - The case's Activity, newest first: money received recorded → recovery request simulated → approved → evidence reviewed (Demo Owner) → confirmed as real → flagged in the Sample recovery exercise.
  - Home → "Money coming back · All time: Returned **$1,500.00**, Outstanding **$1,780.00**". The waiting list shows "Example Supply Co. $1,780.00 Partly returned".
  - Approvals → Decided ("Partly returned").
- **Notice:** the right-rail Progress says "Outstanding 54%" rather than $1,780.00, and the Recoveries list row still shows $3,280.00 (fixes #5 and #8). Point to the "With the vendor" line instead.

### 8. Ask Reclaim (optional)

- **Click:** the header **Ask Reclaim** button (or press `/`), then type **Paid twice**.
- **Answer:**
  - "Checked 2 payments · 1 finding · 2 sources".
  - "1 duplicate payment, $4,280.00 flagged."
  - "Example Supply Co.: duplicate payment, $4,280.00, paid May 9. [SAMPLE-4280] **Open**". Open goes to Findings → All with this finding's panel open (`#/findings?tab=all&open=…`), which is exactly where step 3 starts.
- **It is case-specific, clean and linked.** There was no raw `**bold**`, no generic wording, and no claim the ledger doesn't support.
- **It is not current with the case.** After the return it still says "flagged" and doesn't mention the $1,500.00 back or the $1,780.00 outstanding (fix #6).
- **It uses ledger rules, not a model.** The answer comes from Reclaim's local ledger rules (`src/v4/data/askEngine.ts`). No request left the browser. The panel footer says "Reads Reclaim's sample ledger only. Reclaim prepares; you send."
- **Don't click "2 sources" in the panel.** It jumps to the full Ask page, which shows only the question for about 2 seconds before the answer appears (fix #4). On that full page, "2 sources" expands correctly to the sample ledger (2 payments) and the finding.

---

## FOUR-MINUTE DEMO

**Target: 3:20, with one case (SAMPLE-4280) and every step clicked live.** "Prepared" below means a tab you set up before going on.

**Pre-open before you start:**

| Tab | How | Purpose |
|---|---|---|
| **Tab 1: live** | Open `http://localhost:5180/audit?sample=recovery` within a minute of going on. It lands on Home with "Review 1 finding". | The whole demo |
| **Tab 2: prepared fallback** | In a second tab, open the same URL and run the whole route to "Partly returned", then leave it on the recovery page (`#/recoveries/r-exact_duplicate-rec_0-rec_1`). **Never reload it with `?sample=recovery`.** | If anything stalls, switch here and finish the story |
| (optional) Tab 3 | The terminal running the server, out of view | Only if the server needs a restart |

Zoom the browser to about 90% so the case page's right rail fits on screen.

| Time | Screen | Live clicks | Say / point at |
|---|---|---|---|
| 0:00–0:20 | Home | none | "$8,560 paid to one vendor; Reclaim flagged a $4,280.00 duplicate." Point at the card. |
| 0:20–0:35 | Audits | sidebar **Audits** | "We imported 2 payments; 5 of 8 checks ran, and it tells you which couldn't and why." |
| 0:35–0:55 | Ask *(optional)* | **Ask Reclaim** → type `Paid twice` → Enter → click **Open** | "Plain question, specific answer, linked to the record; local rules, no AI." **Open** lands on Findings → All with the finding's panel open, which saves clicks. |
| 0:55–1:35 | Finding panel | (if Ask was skipped: sidebar **Findings** → **All** tab → the Example Supply Co. row) → **Finish the checks** → tick **Vendor statement** and **GL category** → **Confirm** | Proof table: "Same vendor, same invoice SAMPLE-4280, same $4,280.00, five days apart. The ledger proves three things; a person confirms the other two." |
| 1:35–2:00 | Case / evidence | **Add evidence to start a recovery** (in the same panel) → type a name in "Still needed" → **Save evidence** | "The records are attached, including a $1,000 refund already received, so it asks for $3,280.00, not $4,280.00." **Don't scroll to the request form on this page.** |
| 2:00–2:45 | Request + approval | sidebar **Recoveries** → **SAMPLE-4280** → tick **I confirmed this supplier billing address** → **Preview request** → **No, Reclaim surfaced it** → **Approve recovery request** | Read the draft's last line: "refund of $3,280.00". "Approval locks this exact package; it doesn't send. In a team, only the owner or an admin approves." |
| 2:45–3:20 | Recovery | **Simulate sending request** → **Record money back** → type **1500** → **Record settled value** | **End here:** "Partly returned · $1,500.00 back so far · $1,780.00 outstanding." "Every step is in the activity log and on Home." |

**If you're behind:**
- Skip **Ask** first (saves 20 s, giving 3:00).
- Then skip **Audits**; mention the source from Home's footer instead (saves another 15 s).
- If the request step misbehaves, switch to **Tab 2** and narrate from "Partly returned".

**Avoid clicking these on stage:**
- the workspace switcher at the top of the sidebar (fix #7)
- the request form on the case page (fix #1)
- the **Progress** percentage (fix #5)
- **2 sources** in the Ask panel (fix #4)

---

## WHAT NEEDS A FIX

None of these is implemented. The proposed fixes are the smallest I could find; each still needs a test.

### Must fix before the pitch

**1. The request amount reads 0.00 right after "Save evidence".**
- **Observed.** On the case page (`#/case/…`), after Save evidence the request form shows "Amount to request" **0.00** with the red error "Enter the amount to request.", and an empty Vendor email. "I confirmed this supplier billing address" is disabled. The draft on the same page already says "We request a refund of $3,280.00".
- **Expected.** 3280.00 and billing@example-supply.test, as on the Recoveries page.
- **Cause.** `src/workspace/views/RecoveryPanels.tsx:108` and `:119` set `amountInput` and `recipientEmail` with `useState` once, when the panel first appears. That happens before the evidence exists, so the value is 0 and is never refreshed.
- **Smallest fix.** Give the panel a `key` that changes when the evidence is saved, so it re-mounts with the supported amount. Alternatively, re-sync both fields from props until the user edits them. Add a test: save evidence, then expect 3280.00 and the email.
- **Fallback today.** Go to sidebar **Recoveries** → **SAMPLE-4280**; it's correct there. The demo route already does this, but the broken form is on the page you'll be standing on and is easy to scroll into. That's why it's ranked "must fix".

### Use a fallback on the day

**2. Wrong empty state after Confirm from "To review".**
- **Observed.** Confirming from the To review tab or the full finding page shows Findings: "No findings to review. The next check runs after Sample syncs at Dec 5, 6:53 PM tomorrow." A sample never syncs, and "Dec 5 … tomorrow" contradicts itself.
- **Expected.** Something like "No findings left to review. Confirmed findings are under All."
- **Smallest fix.** In `src/v4/screens/Findings.tsx:136`, use the sync sentence only when the source has a scheduled sync. Otherwise, point to the All tab.
- **Fallback.** Confirm from the **All** tab's side panel. The list stays and the panel offers **Add evidence to start a recovery**. The demo route does this.

**3. Confirm looks clickable but does nothing until all five checks are ticked.**
- **Observed.** With 3 of 5 ticked, the green Confirm button doesn't react. The only cue is the small footer line "3 of 5 confirmed. Finish the checks to confirm."
- **Expected.** The button looks disabled, or clicking it scrolls to the unticked checks.
- **Smallest fix.** Make the click do what the **Finish the checks** link does: scroll to the quick check and focus the first unticked box.
- **Fallback.** Tick both manual checks before Confirm.

**4. "2 sources" in the Ask panel jumps to the full page, which looks blank briefly.**
- **Observed.** The full page shows only the question for about 2 seconds before the answer.
- **Expected.** The panel expands the sources in place.
- **Smallest fix.** Have the panel's sources button toggle its list instead of navigating.
- **Fallback.** Click **Open** instead.

**5. Progress shows "Outstanding 100%" / "54%" instead of a dollar amount.**
- **Expected.** "Outstanding $1,780.00".
- **Smallest fix.** Show the amount, with the percentage secondary.
- **Fallback.** Point at the "With the vendor" line.

**6. The Ask answer is a snapshot of the finding, not of the case.**
- **Observed.** After the return it still says "$4,280.00 flagged" and doesn't mention the $1,500.00 back or $1,780.00 outstanding. The full-page table does show "Partly returned".
- **Expected.** "In recovery: $1,500.00 back, $1,780.00 outstanding."
- **Smallest fix.** In `askEngine.ts`, describe a finding that has a recovery by its recovery status.
- **Fallback.** Ask before the recovery steps, as the route does.

**7. The workspace switcher shifts the sidebar sideways by about 49 px.**
- **Smallest fix.** Contain the popover's overflow.
- **Fallback.** Don't click it.

**8. The Recoveries list row shows $3,280.00 after a partial return.**
- **Observed.** The row shows the amount requested, not the $1,780.00 outstanding.
- **Smallest fix.** Show the outstanding amount, or "$1,500 of $3,280 back".
- **Fallback.** Don't return to the list; end on the recovery page.

**9. "Customer" wording in a vendor flow.**
- **Observed.** "get customer approval before outreach", "Customer reviewed", and "customer approved recovery outreach".
- **Smallest fix.** Copy only: "approval" and "approved recovery request".
- **Fallback.** Don't read those lines aloud.

**10. Activity grammar.**
- **Observed.** "You money received recorded", "You recovery request simulated".
- **Smallest fix.** Use verb-first copy: "You recorded money received".
- **Fallback.** Summarise the activity rather than reading it.

**11. An upsell toast covers Activity on the case page.**
- **Observed.** "The full case history is part of Growth and Flat … See plans".
- **Smallest fix.** Suppress it in the sample.
- **Fallback.** Dismiss it before going on, or ignore it.

### After the pitch

**12. Header label mismatch.** The sidebar header says "Sample payment ledger" and the source says "Sample recovery exercise". Use one name.

**13. A dimmed check makes the finding look weaker.** The peek's "3 of 4 passed" includes a dimmed "Different payment date", although that check supports a duplicate. Count it as passed or label it as supporting.

**14. A manual vendor-statement check is required before any request exists.** The vendor is normally asked in the request itself. Consider letting the request satisfy it.

**15. The evidence attachment omits the prior $1,000.00 refund.** `payment-evidence.txt` lists both $4,280.00 payments but not the refund that the $3,280.00 request depends on. Add the refund line.

**16. A refund appears in the Emails tab as an email from the vendor.** The entry reads "Refund · $1,500.00 · Return recorded on the case". Show money events in Activity only, or label them as a recorded return.

**17. Vendor names are truncated.** "With Example" and "Duplicate risk Example" cut off "Example Supply Co.".

**18. Insights copy.** "the largest with Example Supply Co..SAMPLE-4280" has a double period and glued text, and "1 vendors" should be "1 vendor".

**19. Ask panel causes horizontal scroll.** Opening the Ask panel adds a horizontal scrollbar to the main area.

**20. "Review 0 findings".** The Home button keeps this label when nothing is left. Hide it or change it to "Open findings".

**21. Guest 401 in the console.** The console shows the `401` from `/api/auth/me` for guests. It's harmless, but a quiet "no session" response would keep the console clean.

**22. The Approvals page doesn't state who can approve.** Add one line: "Owners and admins approve requests."

**23. Two different "outstanding" figures on a case.** The case shows "Amount: Outstanding $3,280.00" for the overpayment and "$1,780.00 outstanding" for this request. This is already recorded as a founder decision in HANDOFF (rename the first to "Not yet returned").
