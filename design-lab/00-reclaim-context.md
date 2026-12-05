# Reclaim: context for designers

Read this before designing anything for Reclaim. The full records are in `docs/redesign-audit/` (audit report, research) and `docs/redesign-audit/decisions/` (one file per decision).

## What Reclaim does

Reclaim finds money a business paid that it shouldn't have (duplicate payments, overpayments, unclaimed early-payment discounts) and runs the recovery with each vendor. It also flags risks (bank details changed, unusual amounts) and patterns that waste money. Customers are small and mid-sized businesses without an audit department. Data comes from QuickBooks, Xero and CSV/XLSX imports.

## The people (D10)

- **Dana, the preparer** (bookkeeper or finance person). Works at a desk: imports payments, reviews findings, gathers proof, sends requests, logs replies, records returns.
- **Marco, the approver** (business owner). Approves contacting vendors from email or phone, in seconds. Sees a small read-only summary of the money.

## The 12 decisions (all settled November 28, 2026)

| # | Decision |
|---|---|
| D1 | The **company** is the root; imports add to one running record. The word "audit" is gone from the product. Guests see a sample company only |
| D2 | One vocabulary. Nouns: Payment, Import, Check, Finding, Recovery, Request, Return, Vendor. Tracks: Recoverable, Risk, Prevention. Statuses: Needs review, Needs info, Ready to request, Approved, With vendor, Vendor agreed, Partly returned, Returned, Closed (nothing returned), Dismissed. Eight money figures, **never added together**: Flagged for review, Payments to verify, Prevention, Ready to request, Outstanding, Vendor agreed, Returned, Matched |
| D3 | Copy Ramp's structure and feel, keep Reclaim's identity. (V3 note from the founder: take Ramp's financial workflow expertise, not its visual identity. Mercury, Linear and Attio should have substantial influence) |
| D4 | Findings and payments open in **side panels** (findings can expand to a full page). Recoveries are **full pages**. Vendors have a quick-preview panel **and** a full profile. Triage auto-advances after Confirm/Dismiss, with Undo and optional keyboard shortcuts |
| D5 | Proof before contacting a vendor is **tiered by risk**: Quick check (3 confirmations), Standard, Full. Known facts are pre-filled. Companies can only tighten |
| D6 | Free shows every finding in full and allows **one open recovery** at a time. AI, automatic QuickBooks sync and extra preparers are paid. No fake or blurred AI previews |
| D7 | AI is **built into pages first**, plus Ask Reclaim for questions across pages, designed together as one system. Plain verdicts with reasons, never confidence percentages, always with sources |
| D8 | **AI prepares, people send.** Anything that contacts a vendor or changes a money figure needs a person's click. The AI never dismisses findings, marks money returned, changes bank details or emails new people |
| D9 | Reclaim's current look (the green `#00fd74`, Geist, neutral canvas, black dark mode) used with restraint. One accent, no accent picker. Green means primary action and money proven back |
| D10 | Preparer plus approving owner. Approvers are free. Approval email and a phone-first approval page |
| D11 | Approved requests **send from the customer's own email**; replies come back automatically. Undo window; night approvals wait for business hours |
| D12 | **Leak-focused insights** only (price creep, missed discounts, unusual amounts, new or changed vendors, concentration, duplicate risk). No budgets or forecasts |

## Information architecture

Sidebar: Home, Findings, Recoveries, Approvals, Vendors, Payments, Insights; Settings (Checks, Data sources, AI & automation, Plan & billing, Team, Notifications). A company switcher at the top. Ask Reclaim reachable from anywhere.

## Design history

- **V1** (`docs/redesign-audit/mockups/v1-first-pass/`): rejected. Too much text, boxes everywhere, the AI looked bolted on (black "AI" badges, grey boxes).
- **V2** (`docs/redesign-audit/mockups/v2-quiet/`): quieter (one line per item, no boxes, AI verdicts as a table column, Ask Reclaim in the search bar). **Founder's verdict:** it feels generic, "an AI-generated dashboard assembled using conventional CSS patterns and component libraries rather than a carefully crafted product." Keep V2 intact for comparison.
- **V3** (this lab): built from studied, measured and recreated references.

## Sample data (fictional; keep figures consistent)

Copper Kettle Café, a café using QuickBooks Online. November 28, 2026.

- Sierra Coffee Supply: INV-3305 ($6,800.00) paid twice (Oct 27 ACH, Nov 3 check 1031). Request approved by Marco Nov 4, sent 9:00 AM; AI-drafted follow-up Nov 14; Priya (Sierra AR) replied Nov 18 agreeing to two credits; CM-1182 $3,400.00 matched Nov 25; second $3,400.00 expected on the December invoice. Paid to Sierra this year $95,342.50 across 44 bills and 45 payments; average bill $2,012.33, up 18% since June; discount taken on 4 of the last 10 bills. Monthly paid Jan–Nov: 6,420 · 6,180 · 6,950 · 6,700 · 7,040 · 6,880 · 7,620 · 8,010 · 8,240 · 8,512.50 · 22,790. Nov includes a $9,950.00 bill flagged as an unusual amount (Nov 21).
- Harbor Dairy Co.: HD-20931 ($3,600.00) paid Nov 3 (ACH) and Nov 10 (check 1044). Ready to request, waiting on Marco's approval for 2 days.
- Coastline Paper Goods: $715.00 overpayment, request sent Nov 17, no reply in 10 days; AI follow-up draft ready.
- Golden State Packaging: bank details changed, $2,315.00 paid to the new account Nov 20 (Risk).
- November import findings needing review (9): Duplicate payment Pacific Produce Co. $2,180.00 (INV-88213, Nov 6 and Nov 13); Possible duplicate Northwind Linen Service $1,240.00; Discount not taken Pacific Produce $43.60 and Sierra $38.40; Bank details changed Golden State $2,315.00; Unusual amount Sierra $9,950.00; Invoice number shared by two vendors Valley Fresh Eggs $388.00; Discount window missed Harbor Dairy $72.00 and Northwind $24.80. Bayview Equipment Rental $460.00 overpayment just confirmed.
- Figures: Flagged for review $3,962.00 (before Bayview was confirmed) · Ready to request $3,600.00 · Outstanding $4,115.00 · Returned this year $3,400.00 · Payments to verify $12,653.00 · Prevention $96.80.
- Data source: QuickBooks Online, synced 6:00 AM, covers Jan 1 – Nov 27, 2026, 1,284 payments, 61 vendors.

## Brand

Name "Reclaim". Accent green `#00fd74` (text-safe ink `#00803a`). Typeface Geist (Geist Mono for IDs only). There is no final logo yet; use a placeholder mark and say so.
