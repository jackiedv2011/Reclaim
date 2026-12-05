# Product decisions: master list

Plain-language record of the 12 decisions from the redesign audit. The detailed records for decided items sit next to this file. This page is the one to read first.

## Decided

| # | Decision | What we chose | What the customer notices |
|---|---|---|---|
| D1 | What Reclaim is organized around | **Your company**, not individual uploaded files. Every file you import adds to one running record of your payments | No more picking an "audit" before you can see anything. A bill paid in January and paid again in February is caught, even if they came in separate files. "Audit" disappears as a word in the product |
| D2 | One vocabulary for money | **Fixed names for every money figure and status, used everywhere.** Figures are never added together into a misleading total. Money that comes back is "Returned", and "vendor" replaces "supplier". Whether to chase unclaimed early-payment discounts is each customer's choice | The same number has the same name on every page, so figures stop contradicting each other |
| D6 | What's free | **Free shows every finding in full and lets you work one recovery at a time.** AI, automatic QuickBooks sync and extra team members who do the work are paid | A new customer immediately sees their biggest problem, such as a $6,800 duplicate, instead of three small discounts. The paywall appears when they start their second recovery |
| D10 | Who uses Reclaim | **A bookkeeper or finance person does the work; the owner approves contacting vendors,** from email or phone. People who only approve are free | The owner gets an email showing exactly what will be sent, and approves it in seconds. Someone working alone approves their own requests |
| D11 | Contacting vendors | **Requests go out from the customer's own email address the moment they're approved, and vendor replies come back into Reclaim automatically.** Sending by hand stays available. There is an undo window, and night-time approvals wait for business hours | Approving is sending. Replies appear on the recovery without retyping. Vendors see a familiar sender |
| D5 | Proof before contacting a vendor | **Tiered by risk.** Obvious cases need three quick confirmations; riskier ones need more. Anything Reclaim already knows is pre-filled. Companies can only make the rules stricter | A clear $6,800 duplicate takes about two minutes to prepare instead of twenty. Near-duplicates and unusual amounts still get a careful check |
| D8 | How much the AI may do on its own | **The AI prepares; people send.** It drafts requests and follow-ups and reads replies, but anything that contacts a vendor or changes a money figure needs a person's click. It never dismisses findings, marks money returned, changes bank details or emails new people | "Follow-up to Sierra is ready" appears on Home, and one click sends it. Nothing goes out, and no figure changes, without someone choosing it |
| D7 | Where AI shows up | **Built into the pages first, plus a docked "Ask Reclaim" for questions.** No separate AI inbox. Plain verdicts with reasons, never confidence percentages, always with sources | The AI's notes sit right on the finding or the vendor's reply. Questions like "is our Sierra spending normal?" have one place to go. All of the AI is designed together now, even though the built-in parts ship first |
| D4 | Side panel or full page | **Findings and payments open in side panels** (findings can expand to a full page). **Recoveries are full pages.** **Vendors have both** a quick-preview panel and a full profile. In triage, confirming or dismissing moves to the next finding, with Undo and optional keyboard shortcuts | Dana works through 14 new findings without leaving the list. A recovery gets a whole page for its email thread and history |
| D3 | How closely to copy Ramp | **Copy Ramp's structure and feel closely; keep Reclaim's own identity.** Reclaim keeps its own name, logo, accent, typeface and AI marker. Marketing doesn't name Ramp, and vendor emails carry no Reclaim branding | Anyone who knows Ramp knows their way around immediately. Nobody mistakes Reclaim for Ramp |
| D9 | Visual personality | **Ramp's format with Reclaim's current look** (the Reclaim green, Geist, neutral canvas, black dark mode), **used with Ramp's restraint.** One accent with no picker, quieter tags, denser tables, a short type scale | Reclaim still looks like Reclaim, but calmer: green stops appearing everywhere, and screens read like a finance tool |
| D12 | Spending analytics | **Leak-focused insights.** Company-wide views only where they point at money leaking: price creep, missed discounts, unusual amounts, new or changed vendors, concentration, duplicate risk. Every insight links to the payments behind it and states which months it covers. No budgets, departments, forecasts or company-wide categories. Vendor profiles are free; company-wide insights are paid | Marco sees "Sierra's average bill is up 18% since June" and clicks straight to the bills. Reclaim stays about money leaking, not general reporting |

All 12 decisions are settled. Each detailed record lists the defaults it set, which can be revisited.

## How they relate

```
D1 company as the root ──┬──► makes Vendors, Payments, Approvals pages possible
                         ├──► removed the "per upload" unit ──► D6 what's free
                         └──► D12 spending analytics needs the full company record

D2 vocabulary ──► used by every screen, email and AI answer

D10 bookkeeper + approving owner ──┬──► D11 who actually sends once the owner approves
                                   └──► D8 AI proposals follow the same approvals as people's work

D11 sending and replies ──┐
D5 proof required ────────┼──► D8 AI autonomy: AI can only send what is approved and proven
                          │
D8 autonomy ──► D7 where AI appears ──► D6 (AI is paid)

D5 proof required ──► D4 side panel vs full page (a short checklist fits a panel; 20 fields don't)
D3 Ramp closeness ──► D9 visual personality ──► D4 layout details
```

**Order settled:** D1 → D2 → D6 → D10 → D11 → D5 → D8 → D7 → D4 → D3 → D9 → D12.
