# Ramp core product UI/UX: benchmark research for the Reclaim redesign

Research date: 2026-11-28. Main sources: Ramp Help Center articles (support.ramp.com, including the `.md` versions linked from `support.ramp.com/llms.txt`), Ramp blog posts, and interviews with Ramp's VP of Design.

**Method and limits**
- "Verified" means the text was read on the cited page. Help-center articles describe the real product, but they rarely spell out pixel-level layout. Where an article does not say something, this document says so.
- **Mobbin:** two searches ("Ramp transactions table with detail side panel", "Ramp corporate card app bill pay screen") returned no Ramp web screens, only Mercury, Monarch, Stripe, Shopify and others. Mobbin does not appear to index Ramp's logged-in web app, so no third-party screenshot corpus was available.
- **Blocked pages:** Fast Company (403) and community.ramp.com (403) could not be read. Their content appears here only where a search-result summary reported it, and is labelled that way.
- **Not used:** no images or files were downloaded.

---

## 1. Global navigation

### Verified
- **Admin navigation update.** The updated web navigation became available to all businesses on November 5, 2026. Named left-nav sections:
  - **AI spend:** replaces the "Tokens" item that used to sit under Manage spend.
  - **Procurement:** split out of "Manage spend". Sub-items are "Requests", "Purchase orders" and "Programs".
  - **Manage spend:** keeps the card-and-funds "Requests" and "Programs".
  - Source: https://support.ramp.com/ramps-navigation-admin-view ; https://support.ramp.com/ramp-navigation-for-admins
- **Visibility depends on the user.** "Visible items depend on permissions and the products a business uses." Source: https://support.ramp.com/ramp-navigation-for-admins
- **Global search.** The admin guide tells users to use the global search bar at the top of the page first. It says this is the fastest way to find a page. Source: https://support.ramp.com/ramps-navigation-admin-view (also in the search snippet for that page)
- **Job-to-be-done grouping.** The earlier "Guide to Ramp's New Navigation (All Users)" says the left nav was redesigned: crowded first-level items are now grouped by job-to-be-done, which fits smaller screens and leaves room for new features. Source: https://support.ramp.com/hc/en-us/articles/40982263755795-Guide-to-Ramp-s-New-Navigation-All-Users (wording from the search-indexed snippet; the fetched body only listed the AI spend, Procurement and Manage spend changes)
- **Upper-right controls.** The same guide says the upper right holds:
  - "Ramp Assist (AI chat)"
  - a product "Updates" feed
  - a streamlined "Create Card / Reimbursement" button
  - Source: same URL (search snippet)
- **Employee navigation.** Labels are "Home", "Cards and funds", "Expenses", "Reimbursements", "Request", "Travel" and "My AI spend". Managers also get an "Inbox" page for reviewing and approving team items. Source: https://support.ramp.com/ramp-navigation-for-cardholders
- **Paths that appear in other articles** (these show the real hierarchy):
  - "Expenses & travel > Card transactions"
  - "Insights > Reports"
  - "Insights → Reports → Policy"
  - "Company > Audit log"
  - "Accounting > Settings > Close date"
  - "Bill Pay > Bills"
  - "Vendors > Needs review"
  - "Inbox > Vendors"
  - "Profile > Settings > Notifications"
  - "Policy > Travel & expenses > Policy agent"
  - "Policy > Vendor management"
  - Sources: https://support.ramp.com/reviewing-transactions-from-ramp-cards.md ; https://support.ramp.com/real-time-reporting.md ; https://support.ramp.com/policy-agent-overview.md ; https://support.ramp.com/overview-of-ramp-accounting.md ; https://support.ramp.com/vendor-approvals.md ; https://support.ramp.com/manage-your-communication-preferences.md
- **Ask Ramp button.** It sits at the bottom left of the dashboard and opens Ramp Assist. Source: https://support.ramp.com/policy-agent-overview.md
- **Role-based Inbox.** "Manager" is an add-on role that adds team approval on top of the base role. What appears in the inbox depends on the base role and enabled permissions. Source: https://support.ramp.com/introduction-to-homepage (search snippet) and https://support.ramp.com/ramp-navigation-for-cardholders
- **Not verified:**
  - A complete, ordered list of admin top-level sections. "Insights", "Accounting", "Vendors", "Bill Pay", "Company" and "Policy" are confirmed only through path mentions.
  - A Cmd+K command palette. No Ramp source mentions one.

### Interpretation / principle
- **Group by job, not by data object.** Ramp's sections map to what a finance person is doing: manage spend, procure, pay bills, close the books, analyse. They do not map one-to-one to database entities.
- **Split a section once it gets crowded.** Procurement and AI spend were pulled out of "Manage spend" when they grew. The nav is treated as something that changes, and the release is documented with before/after comparison images.
- **Same app, different nav per role.** Employees get a short personal nav (Home, Expenses, Reimbursements). Admins get functional sections. Visibility follows permissions.
- **Search and AI are first-class wayfinding.** Search sits at the top, and the AI assistant has a persistent button, so the nav does not have to expose everything.

## 2. Home / financial overview

### Verified
- **Home replaces the Inbox.** The Homepage "replaces the old Inbox and MyRamp" and pulls admin tasks into one landing page. The old inbox is still reachable through its module. Source: https://support.ramp.com/introduction-to-homepage
- **Homepage modules:**
  - **Task Feed:** assigned action items such as approvals, reimbursements and missing items. It also holds recommendations (for example "sync an ERP", "optimize spend") and drafts of in-progress actions.
  - **Spending Insights:** a high-level spend overview. Chart details are not documented.
  - **Navigation Links:** shortcuts to key features.
  - **Notifications (FYIs)** from Ramp Digest: budget approvals or rejections, bank balance updates, new employees, card terminations. Clicking an FYI opens its details.
  - **Banners:** urgent announcements, policy changes and required actions. They are dismissible and auto-hide after 60 days.
  - **Right-hand sidebar:** physical cards, up to five funds, and pending reimbursements, repayments and POs.
  - Source: https://support.ramp.com/introduction-to-homepage
- **Home prioritises tasks.** The page "prioritizes key tasks". An "All" / "My Expenses" filter switches scope, and any section can be collapsed (the collapsed state persists). Source: https://support.ramp.com/introduction-to-homepage
- **Policy Agent sections on Home:** "Transactions ready to approve", "Transactions to review" and "Transactions ready to reject" (and the reimbursement versions). Source: https://support.ramp.com/policy-agent-overview.md
- **Vendor approvals on Home.** Vendor bank-detail change approvals appear in a "Requires your approval" section. Source: https://support.ramp.com/vendor-approvals.md
- **Contract renewals on Home.** Renewal reminders show on the homepage and can be snoozed. Source: https://support.ramp.com/contracts-renewals.md
- **Employee homepage.** The Oct 2024 redesign "streamlines all an employee's tasks and notifications in one place". Clearing the list unlocks an easter egg framed as "inbox zero". Source: https://ramp.com/blog/simpler-more-efficient-expenses

### Interpretation / principle
- **Home is a to-do list first and a dashboard second.** Action items lead. Analytics are a summary module, and FYIs are kept apart from tasks.
- **Group by recommended decision, not by object type.** "Ready to approve / to review / ready to reject" pre-sorts work by what the reviewer should do. For Reclaim, the equivalent is: "Ready to recover", "Needs evidence" and "Likely false positive".
- **Separate what needs action from what is just information.** Tasks, FYIs and banners each have their own module and lifespan, for example the 60-day banner expiry.
- **Reward an empty queue.** The "inbox zero" easter egg shows that clearing the queue is the success state.

## 3. Spending analytics / Insights / Reporting

### Verified
- **Reports location.** Left panel > Insights > Reports. Reports are saved to dashboards, including custom ones. "Save as new" copies a report.
- **Dashboard menu.** Rename, "Copy dashboard" and "Delete dashboard". "Shared with me" dashboards are read-only.
- **Chart types.** Bar, line, pie, area and sankey, plus a "Data" table.
- **Sharing.** The "Share" button offers "Share what I can see" vs "Their normal data permissions".
- **Export.** "Send export" emails on a schedule, as "Aggregated data" or "Raw data".
- **Scope.** Reports cover Cards, Reimbursements and Bills.
- Source for the six items above: https://support.ramp.com/real-time-reporting.md
- **Reporting Agent.** Reports > open a dashboard > "Add report" > "Ask Ramp" takes a plain-English question.
  - Comparisons are asked for in words ("last quarter vs this quarter", "MoM deltas as a table").
  - Clicking a chart and choosing "Ask Ramp" lets you drill in without leaving the page.
  - Results are saved with "Save to dashboard".
  - An empty dashboard's "Add report" opens templates.
  - Source: https://support.ramp.com/reporting-agent.md
- **Price benchmarks: "Price insights".** A "Price insights" action at the top of a vendor profile opens Ask Ramp to benchmark a contract (Beta). Source: https://support.ramp.com/price-intelligence-on-ramp.md
- **Contract line-item benchmarks.** The contract detail page has a line-items table comparing monthly pricing to **P25, median and P75**. Its "Market position" column reads "Below market", "Typical" or "Above market". Source: https://support.ramp.com/ai-contract-summary-vendor-intelligence.md
- **Savings Insights.** These are cards with a title and a potential-savings amount, for example duplicate subscriptions such as Slack or Twilio. They are sent periodically to admins and managers. Source: https://support.ramp.com/ramp-savings-insights.md
- **Policy dashboard** at Insights → Reports → Policy. Source: https://support.ramp.com/policy-agent-overview.md
- **Not verified:**
  - Standard period-picker presets on Insights charts. Date presets were confirmed only on tables; see section 10.
  - Built-in "vs last period" deltas on charts.
  - Click-through from a chart to the underlying transactions table. Only the Ask Ramp drill-in is documented.

### Interpretation / principle
- **Reports are building blocks, not fixed pages.** A small set of chart types is composed into dashboards. Saving, copying and sharing work the same everywhere.
- **Sharing makes permissions explicit.** "Share what I can see" vs "their normal permissions" is a pattern worth copying for audit evidence packs.
- **Show benchmarks as plain words.** "Below / Typical / Above market" is easier to read than raw percentiles. For Reclaim, findings could carry "Paid above contract", "Paid above typical" and similar labels.
- **Let users ask for comparisons in words.** Ramp is moving period comparison and drill-down into natural language. A simple, reliable, deterministic period toggle is still table stakes.

## 4. Transactions and data-heavy tables

### Verified
- **Card transactions (Expenses) tabs.**
  - Built-in tabs: "All", "Needs review", "Flagged", "Fully approved", "Declined". These cannot be edited.
  - Saved views appear as extra tabs beside them. A view stores filters, column order, visibility and size, sorting, and group-by.
  - "Options" offers "Save changes to view", Rename, "Save as new view" (creates a "(copy)") and Delete.
  - Source: https://support.ramp.com/expenses-transactions-and-reimbursements-filters.md
- **Bill Pay tabs.** "Overview" (default), "Drafts", "For approval", "Payment required", "In-flight", "History". Source: https://support.ramp.com/managing-bills-and-payments-on-bill-pay.md
- **Bill Pay sortable columns.** Vendor/Owner, Status, Amount, Payment/Invoice/Due dates, Invoice #, Entity. Columns can be added, removed and reordered. Source: same
- **Bill Pay bulk actions.**
  - "Remind reviewers"
  - Edit bills: amount, due date, invoice date, description, accounting fields, payment method
  - "Retry Sync"
  - "Approve"
  - "Mark bills as paid", "Mark as unpaid"
  - "Edit payment date", "Retry payments"
  - "Unschedule", "Cancel"
  - "Delete" (drafts only)
  - Source: same
- **Bulk-action bar.** On the Accounting tab, selecting rows shows a bar at the bottom of the screen with the bulk edit options. Source: https://support.ramp.com/accounting-filters-and-custom-views.md
- **Selection footer menu.** Selected bills get a three-dot menu in the selection footer, for example "Place N bills on hold". Source: https://support.ramp.com/hold-payment-for-bills-and-vendors.md
- **Export.** A download icon at the top right offers:
  - "Export (CSV)", which follows current filters and columns
  - "Download invoices (ZIP)", delivered by emailed link
  - "Download AP aging report"
  - "Advanced Export", with extra fields such as Bill URL, Trace ID, Check number, Approvers
  - Source: https://support.ramp.com/managing-bills-and-payments-on-bill-pay.md
- **Grouping in review.** Rows are grouped by the first matching key: Trip, then Spend limit, then cardholder.
  - Header formats: "[Name] Trip to [Location and date]", "[Name] · [Card name]", "[Name]".
  - Filtering or sorting removes the grouping.
  - A whole group can be approved in bulk.
  - Source: https://support.ramp.com/reviewing-transactions-from-ramp-cards.md
- **Payment run tiles.** Payment runs show as tiles above the Payments table. Clicking a tile filters the table to that run. Statuses are Upcoming, Active and Historical. Source: https://support.ramp.com/payments-runs-on-ramp-bill-pay.md
- **How a row opens.** Several surfaces use a drawer:
  - "bill detail drawer" (hold article)
  - vendor-profile "Cards & funds" rows open an "item detail drawer"
  - "Match contract" opens a drawer
  - "Remind" opens a "reminder drawer"
  - Sources: https://support.ramp.com/hold-payment-for-bills-and-vendors.md ; https://support.ramp.com/cards-on-vendor-profiles.md ; https://support.ramp.com/track-contract-utilization.md ; https://support.ramp.com/reviewing-transactions-from-ramp-cards.md
  - Card transactions also have a "transaction detail page". Source: https://support.ramp.com/submitting-receipts-memos-and-accounting-for-your-ramp-transactions
- **Keyboard use.** The only documented shortcuts are in AI search: press **Y** to apply suggested filters and **N** to dismiss. Source: https://support.ramp.com/advanced-filtering-on-reporting-tables.md
  - A community post reportedly mentions Ctrl-A to approve card transactions. This comes from a search snippet only; the page returned 403. https://community.ramp.com/t/bill-pay-shortcuts/1463
- **Not verified:**
  - Row height or density values.
  - A totals row.
  - The full default column list for card transactions.

### Interpretation / principle
- **Fixed workflow tabs, plus user tabs.** Workflow-state tabs cannot be edited, so everyone shares the same mental model. Saved views sit next to them as personal tabs and keep the full table setup.
- **Tabs are the lifecycle.** The Bill Pay tabs are the bill lifecycle: Drafts → For approval → Payment required → In-flight → History. Reclaim findings and cases should do the same, for example Detected → Triage → Confirmed → In recovery → Recovered/Closed.
- **Bulk actions follow the tab.** Each tab offers the actions that are valid for its state. Actions live in a bottom bar or footer menu, not hidden in a toolbar.
- **Show summary tiles above the table.** Payment-run tiles act as clickable filters. A Reclaim equivalent: recovery-case tiles that filter the findings table.
- **Detail opens in a drawer; deep records get a page.** Drawers keep list context. Bills and transactions also have full pages for complex work.

## 5. Vendor management

### Verified
- **Vendors table.**
  - Columns: "Vendor owner", "Department", "Total spend", "Tax details", plus name "and more".
  - "New vendor" button at the top right.
  - Filters: name, category, owner, payment type, tax status, custom fields.
  - Selecting rows reveals a bottom ⋯ menu with "Edit owners" and "Delete vendors".
  - Page ⋯ menu: "Custom fields", "Upload data".
  - Source: https://support.ramp.com/vendor-management-on-ramp.md
- **Visibility.** Admin, AP and Accounting roles see all vendors. Owners see only the vendors they own. Source: same
- **Vendor profile.**
  - Shows cards and funds, recent bills and transactions, POs, and vendor details.
  - Edit sections: "Line item accounting", "Vendor contacts", "Payment & tax details", "Ramp category", "Documents", "Custom fields", "Net payment terms".
  - "Delete vendor" sits in a "Danger zone".
  - Source: same
- **Owner suggestions.** Each suggested owner shows a reason: "Top spender", "Bill approver", "PO approver", "Department head", "Similar vendor owner", "Current owner's manager". Source: same
- **Lifecycle statuses.**
  - Active ("Approved for payments"), Inactive, On hold (Bill Pay only), Pending, Unmanaged.
  - The Vendors table shows Active, Pending and On hold by default; the filter adds the rest.
  - Bulk status change works only across vendors that share the same current status.
  - Source: https://support.ramp.com/vendor-lifecycle-statuses.md
- **Status pill.** The vendor profile header has a status pill for setting "On hold". The Vendors table shows an orange "On hold" badge. Source: https://support.ramp.com/hold-payment-for-bills-and-vendors.md
- **Cards & funds table** on the vendor Overview. It is ordered by relevance (card on file first). Rows open a drawer with spend, limits and policies. Source: https://support.ramp.com/cards-on-vendor-profiles.md
- **Contracts.**
  - Contracts page (`/vendors/v2/contracts/all`, "Contracts and renewals"). The detail page has "Request renewal" and, under "More actions", "Request expansion".
  - Renewal actions: Mark as renewed, Mark as won't renew, Reopen, Snooze.
  - Reminders go out 30, 60 or 90 days before the end date or the "Last date to action".
  - Source: https://support.ramp.com/contracts-renewals.md
- **Contract utilization.**
  - Shows "Total paid" vs "Contract total", broken down into "Paid by bill", "Paid by card" and "Pending bill".
  - A nested Spend table lists contract → POs → bills and card transactions.
  - "Match card transactions" groups candidates under "Suggested" and "Other relevant transactions".
  - Source: https://support.ramp.com/track-contract-utilization.md
- **Overbilling alerts (Alpha).** When linked spend exceeds the contract total, the spend bar shows "Overspent" in place of "Remaining", with the overage amount. Bills and transaction review boxes show the overage too. Source: https://support.ramp.com/contract-auto-matching-and-overbilling-alerts.md
- **Vendor Intelligence (alpha).**
  - Renewal card: "Before you renew" / "Prepare for your renewal".
  - Key-terms extraction with citations back to the source document.
  - Chat prompts such as "What else can I negotiate?" and "Draft me a negotiation email".
  - Source: https://support.ramp.com/ai-contract-summary-vendor-intelligence.md
- **Not verified:** a "spend over time" chart on the vendor profile, or the full list of profile tabs.

### Interpretation / principle
- **The vendor is where money, contract and risk meet.** The profile links cards, bills, POs, contracts, owners and payment details. Reclaim's vendor page should be where all findings and recovery cases for a vendor come together.
- **Every vendor has an owner.** Suggested owners come with a stated reason, which makes routing to a person easy. Reclaim recovery cases need the same kind of named owner.
- **Show utilization as paid vs agreed.** A bar of paid against agreed, flipping to "Overspent" with an amount, makes overbilling obvious at a glance. Reclaim's "overpayment vs contract" finding is the same thing.
- **AI output cites its source.** Extracted terms carry document citations, which matters for audit defensibility.

## 6. Bill Pay

### Verified
- **Bill lifecycle and statuses.** Draft → For approval → Rejected / Approved → Scheduled → In-flight → Paid, plus Payment required, Payment failed and Archived (Archived is permanent). Bills "cannot be returned to Drafts, recalled, or unapproved once submitted". Source: https://support.ramp.com/bill-lifecycle.md
- **Status filter values:** Missing info, Ready, Awaiting approvals, Scheduled, Initiated, Swipe card, Ready for payment, Waiting for vendor, Unscheduled, Payment failed, Paid, Archived, Rejected. Source: https://support.ramp.com/managing-bills-and-payments-on-bill-pay.md
- **Payment types:** ACH, International wire, Check by mail, Card, Paid off Ramp. Source: same
- **Sync status.** Filter values are Sync successfully, Sync in progress, Sync failed. Icons are a grey cloud (unsynced), green cloud (synced) and red cloud (failed). Sources: same ; https://support.ramp.com/sync-bills-on-approval.md
- **Intake.**
  - Email forwarding to `<company>@ap.ramp.com` ("New bill" > "Forward invoices to pre-fill drafts"), or drag-and-drop.
  - OCR takes about 30–60 seconds and runs once, on the file set as "Invoice".
  - Smart OCR extracts line items (description, amount, qty, unit price, type, tax rate). An auto-coding agent fills GL, location and department.
  - Sources: https://support.ramp.com/hc/en-us/articles/35659701397395-Bill-Pay-AP-Email-Forwarding ; https://support.ramp.com/ramp-bill-pay-ocr.md
- **Duplicate bill detection.**
  - Exact duplicate files are filtered out "by checking the file hash".
  - Bill Pay "can still flag a potential duplicate invoice" when the vendor name and invoice number match an existing bill.
  - Potential duplicates block automatic bill creation, and the AP intake log lists "duplicates".
  - **The exact flag label and its placement on the bill are not documented.**
  - Sources: https://support.ramp.com/hc/en-us/articles/35659701397395-Bill-Pay-AP-Email-Forwarding ; https://support.ramp.com/hc/en-us/articles/47024360747027-AP-Agents-available-in-Ramp-Bill-Pay
- **Fraud alerts on the bill.**
  - Alerts name the specific concern: new or changed bank details, unusual amount, or vendor not verified on Ramp's network.
  - They are colour-coded **yellow (medium) and red (high)**.
  - Continuing past a red alert **requires a typed dismissal reason**, saved to the bill's Activity tab. Ramp logs the trigger and the dismissing user for both colours.
  - Source: https://support.ramp.com/bill-pay-fraud.md
- **AP policy review.**
  - Appears at the top of the bill: findings that need review, feedback buttons, automation recommendations and an "Ask Ramp" button.
  - Ramp will not auto-create a bill if it is a potential duplicate or has undismissed elevated fraud risk.
  - Source: https://support.ramp.com/hc/en-us/articles/47024360747027-AP-Agents-available-in-Ramp-Bill-Pay
- **Bank-detail change control.**
  - "Vendor edit approvals" can use a "Bank details" edited-field condition.
  - Pending changes are "tentative and don't appear on the profile"; the live details stay in force.
  - The editor sees a "pending review" banner, and the approver sees a yellow banner on the profile.
  - Requests also land in "Inbox > Vendors", "Vendors > Needs review" and the homepage "Requires your approval".
  - Separation of duties can remove the editor from their own chain.
  - Source: https://support.ramp.com/vendor-approvals.md
- **Ownership verification.** "Ask vendor to confirm they own this account." When review is needed, the vendor profile shows an "Ownership verification needs review" notice with accept/reject. Source: https://support.ramp.com/vendor-verification.md
- **Holds.**
  - "Place on hold" takes an optional reason, for a single bill or in bulk.
  - Held bills show an orange "On hold" badge with a pause icon.
  - A notice banner shows who placed the hold, when and why.
  - A held vendor shows the message "This vendor is on hold. Bills cannot be paid to this vendor until the hold is removed."
  - Hold events are written to the activity feed.
  - Source: https://support.ramp.com/hold-payment-for-bills-and-vendors.md
- **Payments tab (Plus).**
  - Views: Overview, Needs Review, Pending, History.
  - Bulk actions: Release, Cancel, Edit payment date, Mark as paid, Retry.
  - Payment runs flow through "Review payment run", which shows a summary with total and fees, then "Create payment run". "Release" and "Selectively release" are the release actions.
  - Sources: https://support.ramp.com/managing-bills-and-payments-on-bill-pay.md ; https://support.ramp.com/payments-runs-on-ramp-bill-pay.md
- **AP aging export.**
  - Bill Pay ⋯ > "Download AP aging report" produces summary and detailed CSVs.
  - Buckets listed in the article: Current, <30, 30–60, 90+. The article's list omits 60–90, which looks like a doc error.
  - Source: https://support.ramp.com/where-to-view-ap-aging-report-and-whats-included.md
- **Invoice viewer.** Has zoom (toolbar, Cmd/Ctrl+scroll, pinch) and rotate. There is no print button. Source: https://support.ramp.com/managing-bills-and-payments-on-bill-pay.md

### Interpretation / principle
- **Make the risky action slow and the normal action fast.** Normal flow is bulk and one-click. Overriding a high-severity alert costs a typed reason that becomes part of the audit record.
- **Use two severity levels, not five.** Yellow and red, each naming its specific signal. This maps directly to Reclaim finding severity.
- **Changed payment details never take effect quietly.** They stay pending, shown in a banner, until approved by someone other than the editor. Reclaim's "bank account changed" finding should show the same states: pending, approved by whom, and when.
- **Holds are a first-class, reversible state.** A hold has an owner, a reason, a banner and an activity entry. It is the right model for "pause payment to this vendor while recovery is open".
- **Ramp documents duplicates weakly; Reclaim can do better.** Ramp's duplicate flag has no documented UI. A dedicated duplicate-comparison view (bill A vs bill B, with the matching fields highlighted) would be a clear advantage for Reclaim.

## 7. Approvals

### Verified
- **Workflow builder.** Found at Bill Pay settings > Approvals > Edit.
  - Blocks: "Condition", "Approval", "Notify", "Approve bill" (terminal).
  - Multi-approver modes: "Require all", "Require any", "Require multiple (Beta)", "Randomly assign (Beta)".
  - Approver types include Vendor Owner and Department Owner.
  - Workflows can be tested, with version history and revert.
  - Source: https://support.ramp.com/bill-pay-approvals.md
- **Where approvers act.**
  - The "For approval" tab with a "Next approver" filter.
  - The Inbox Bills tab, also on mobile.
  - Email (includes the accounting coding).
  - Slack (business alerts channel, plus DMs on rejection).
  - Bulk approve uses checkboxes.
  - Source: same
- **Reminders.** Weekdays only: 1 day after the request, then 2 days later, then 3 days after that. Source: same
- **Rejection.** Requires a reason. Changing vendor, amount, payment details or schedule always restarts the chain. Source: same
- **Approvers can edit** most fields (line items, splits, accounting) but not the total, payment details or vendor. Source: same
- **Payment release.**
  - An optional separate approval step: "Require additional approval to release payment".
  - The Payments table shows "how many release approvals are complete out of the total" and the "Current payment approver".
  - Policy changes can themselves require approval; the submitter cannot approve their own change.
  - Source: https://support.ramp.com/bill-pay-payment-release.md
- **Expense review.**
  - Actions: "Approve", "Request changes", "Request repay".
  - Policy violations and missing items appear at the top of each transaction.
  - Each transaction shows its status across the approval chain and who acts next.
  - "Revert to previous approver" is available on the detail page.
  - Sources: https://support.ramp.com/reviewing-transactions-from-ramp-cards.md ; https://ramp.com/blog/simpler-more-efficient-expenses
- **Audit trail.** Every bill has an approval history on its "Activity" tab. Source: https://support.ramp.com/bill-pay-approvals.md

### Interpretation / principle
- **Put the problem above the details.** Violations and missing items sit at the top of the item, before the fields.
- **Always show who acts next.** "Next approver" or "current payment approver" with an N-of-M count. Reclaim recovery cases need the same: whose move it is (ours or the vendor's), and which step out of how many.
- **Approve everywhere, audit in one place.** Approvals can happen in the app, on mobile, by email or in Slack, but every action ends up in one Activity history.
- **Re-approval triggers are explicit.** Changing money or payee restarts the chain. For Reclaim: changing a recovery amount or the settlement method should re-trigger sign-off.

## 8. Contextual side panels / detail views

### Verified
- **Activity tab.** Present on bills, vendors, POs, reimbursements, transactions, programs and requests.
  - Holds comments together with the item's history.
  - @mentions subscribe the tagged user and email them.
  - "Subscribe / Unsubscribe" controls notifications.
  - Up to 5 attachments per comment.
  - Source: https://support.ramp.com/communicating-with-other-users-on-ramp
- **Comment access warning.** Tagging someone without bill access shows a warning that requires "Confirm & comment". Source: https://support.ramp.com/bill-pay-approvals.md
- **Transaction detail.**
  - Suggested memos (up to 3).
  - Memo scope dropdown: this transaction only, or future transactions for this merchant and/or fund. A "Forget memo" action removes a rule.
  - Suggested accounting codes.
  - Prefilled fields carry a visual marker.
  - Required fields show a red "(required)" label.
  - "I don't have a receipt" lives in the Options menu.
  - Clicking the receipt opens a full viewer.
  - Source: https://support.ramp.com/submitting-receipts-memos-and-accounting-for-your-ramp-transactions
- **Transaction actions.** A "Flag" button at the bottom left (note plus optional repayment request). A ⋯ menu at the bottom right for disputes. Source: https://support.ramp.com/spend-guidelines-alerts-and-flags.md
- **Contract row in Details.** A "Match contract" link opens a drawer. Once matched, the row shows "View matched contract". Source: https://support.ramp.com/track-contract-utilization.md
- **Policy Agent activity feed.** Shows the recommendation, rationale, cited policy text, policy version, overrides and thumbs up/down feedback. Hovering the (i) on a badge shows the rule. Source: https://support.ramp.com/policy-agent-overview.md
- **Not verified:** drawer width, tab order inside the drawer, or whether the bill drawer and the bill page share a layout.

### Interpretation / principle
- **One activity stream per object.** System events (approvals, holds, alert dismissals, AI assessments) and human comments live in the same timeline. That timeline is the audit trail.
- **Mark suggested values as suggestions.** AI- or rule-filled values carry a marker and stay editable. For Reclaim, detected values (expected amount, matched PO, discount terms) should be visibly marked as "detected".
- **An edit can become a rule.** The memo scope ("this one / all future for this merchant") turns a one-off fix into automation at the moment of editing. For Reclaim: "Ignore this pattern for this vendor going forward".

## 9. Financial insights and proactive alerts

### Verified
- **Flags vs alerts.**
  - Flags are policy enforcement. They email the cardholder and their manager or admin, and flagged transactions land in "Flagged" / "Out of Policy".
  - Alerts are for visibility and go to a designated person.
  - Manual flags cover out-of-policy spend and fraud.
  - Source: https://support.ramp.com/spend-guidelines-alerts-and-flags.md
- **Policy assessment column** with filters "In policy", "Policy uncertain", "Out of policy". Badges: "Approval recommended", "Review recommended" / "Requires review", "Rejection recommended". Source: https://support.ramp.com/policy-agent-overview.md
- **Missing items.**
  - A homepage "Missing items" section lists transactions missing a receipt, memo or accounting field, with bulk receipt upload.
  - Managers have a "Remind" button that opens a reminder drawer, with "Remind all".
  - Sources: https://support.ramp.com/submitting-receipts-memos-and-accounting-for-your-ramp-transactions ; https://support.ramp.com/reviewing-transactions-from-ramp-cards.md
- **Notification categories.** Personal activity, Approvals & Bill Pay, Company activity (monthly spend reports, savings insights), Banking. Channels are SMS, email, push, Slack and RCS. Path: Profile > Settings > Notifications. Source: https://support.ramp.com/manage-your-communication-preferences.md
- **Digest.** Weekly Ramp digest includes approval tasks and outcomes. Source: https://support.ramp.com/vendor-approvals.md
- **Savings Insights cards** for duplicate or redundant subscriptions. Ramp has retired its "monthly spend increase alerts". Source: https://support.ramp.com/ramp-savings-insights.md
- **Overbilling alerts** are shown inline on the bill or transaction. Overbilling alone does not create a review box. Source: https://support.ramp.com/contract-auto-matching-and-overbilling-alerts.md

### Interpretation / principle
- **Separate "must act" from "should know".** Flags feed queues and tabs; alerts and FYIs go to feeds and digests.
- **Ramp prunes alerts that don't earn attention.** It retired the spend-increase alerts. Reclaim should resist alerting on every anomaly.
- **Quantify each insight in money.** A Savings Insight card shows its potential savings amount. Every Reclaim finding card should lead with recoverable dollars.
- **Show alerts where the decision happens.** An overage appears on the bill being approved, not only in a separate report.

## 10. Search and filtering

### Verified
- **Unified "Search or filter…" control** above tables. Applied filters show as **badges** ("badges", not "chips"). Some filters have "Apply", "Reset" and an "Exclude" toggle that inverts the selection. Source: https://support.ramp.com/advanced-filtering-on-reporting-tables.md
- **Date filters.**
  - A primary date filter sits near search and is labelled by context ("Invoice date" on Bill Pay, "Card transaction date" on Card Transactions).
  - Secondary date filters are added as badges.
  - Presets: Today, Yesterday, This month, Last month, custom.
  - Source: same
- **AI search.**
  - Typing a query and choosing "Ask: [query]" shows an animated badge while it runs, then a "Suggested filter(s)" popup: Y or "Apply all" to accept, N or X to dismiss.
  - Typing "clear" removes user filters; "reset" restores the default filters, sort and grouping.
  - Source: same
- **Bill Pay filters.** Vendor, Vendor owner, Status, Amount min/max, Payment type, Next approver, ERP accounting fields ("MULTIPLE" when line items differ), Sync status, Entity, and Bill dates (top-right of the table). Source: https://support.ramp.com/managing-bills-and-payments-on-bill-pay.md
- **Accounting filters.** Accounting Fields ("Completed" / "Missing required"), Amount, Receipt Status, Submission Policy Status, Accounting Status ("Needs review" / "Ready to sync/export"), Card Type, Program. Source: https://support.ramp.com/accounting-filters-and-custom-views.md
- **Saved views.**
  - Bill Pay saved views persist across logins. Ramp's own team keeps "urgent bills", "international wires" and "payment failures" views. Source: https://ramp.com/blog/how-ramp-uses-ramp-bill-pay
  - Created with "+ Save as new view". Source: https://support.ramp.com/accounting-filters-and-custom-views.md
- **Not verified:** a Cmd+K palette; what global search covers beyond pages; whether saved views can be shared.

### Interpretation / principle
- **One input for search, structured filters and natural language.** AI turns a sentence into ordinary, editable filter badges. It never returns an opaque result.
- **Labels change with context.** The primary date filter is named for the table ("Invoice date"), which removes guesswork.
- **Recovery shortcuts.** "clear" and "reset" are cheap escape hatches. "Reset to default view" should always exist.
- **Ship useful views out of the box.** For Reclaim: "High-value duplicates", "Bank changes in last 30 days", "Awaiting vendor response > 14 days".

## 11. Complex multi-step workflows

### Verified
- **Bill to payment to sync.**
  - Upload or forward, then OCR and auto-code.
  - Draft, then "Continue", then For approval (chain with conditions).
  - Optional payment release approval, then payment run ("Review payment run" → "Create payment run" → "Release").
  - In-flight, then Paid.
  - Sync happens either on creation or after full approval (Accounting > Settings > Sync Setting > Bills Pay > Sync Timing), shown with cloud status icons.
  - Payment status and sync status are tracked separately.
  - Sources: https://support.ramp.com/bill-lifecycle.md ; https://support.ramp.com/payments-runs-on-ramp-bill-pay.md ; https://support.ramp.com/sync-bills-on-approval.md
- **Accounting coding and sync review.**
  - Stages: "Waiting for Cardholder" → "Needs Review" → "Ready to sync or export"; the action is "Sync all" or "Export all".
  - "Mark not ready" reverses a ready status.
  - Automation: Auto-coding, "Auto-mark ready (Plus)", overnight auto-sync, and Coding rules.
  - Sources: https://support.ramp.com/overview-of-ramp-accounting.md ; https://support.ramp.com/accounting-filters-and-custom-views.md
- **Month-end close (Beta).**
  - Set at Accounting > Settings > Close date: either a manual date or "Set a recurring date" ("Repeats on the" N "Business day").
  - The later of the two cutoffs applies.
  - Closed-period sync errors are covered in a separate article.
  - Source: https://support.ramp.com/overview-of-ramp-accounting.md
- **Contract renewal.** Reminder (30/60/90 days) → renewal task → "Request renewal" / "Continue draft" in the Request drawer → Mark as renewed or won't renew. Source: https://support.ramp.com/contracts-renewals.md
- **Recurring bills.** The first bill always goes through approval. Later ones follow the "Require approvals for each recurring bill" toggle. Source: https://support.ramp.com/bill-pay-approvals.md

### Interpretation / principle
- **Each stage is a named queue and the transitions are explicit.** "Ready" is a deliberate mark that can be undone ("Mark not ready"), not something inferred.
- **Track each dimension separately.** Ramp keeps payment status apart from sync status. Reclaim should keep finding status (valid or not), recovery status (where the money is) and accounting status (credit memo or adjustment posted) as separate fields.
- **Batch, then review a summary.** A payment run selects items, shows the total and fees, confirms, then releases. Reclaim's "send recovery requests to 12 vendors" should follow the same select → summary → confirm pattern.
- **Respect period locks.** Recoveries that hit closed periods need visible accounting-date handling.

## 12. Design system consistency

### Verified
- **Official design statements.** Ramp has not published a public design system. Job posts describe an internal cross-platform design system and a "Design Systems Lead" who turns design principles into "reusable patterns, reference experiences, composition rules". Source: https://jobs.generalcatalyst.com/companies/ramp-2/jobs/95422533-principal-product-designer-design-systems-lead (via search summary)
- **Brand typefaces.** TWK Lausanne and Burgess; the wordmark is "based on Lausanne, with some customizations". The identity is applied to card, website and application. Source: https://fontsinuse.com/uses/38468/ramp-identity
- **Marketing-site tokens (Refero; marketing site, not the app).**
  - "Highlighter Yellow" #e4f222 for primary actions and active states.
  - Ink #0c0a08, Bone #f4f2f0 canvas, Ash #6d6c6b secondary text, Hairline #e5e7eb borders.
  - Lausanne at weight 400; 4px spacing base; radii of 6px (buttons), 10px (inputs), 12–16px (cards); no content shadows.
  - Source: https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825
  - Brandfetch also lists #E4F222 (via search summary).
  - A third-party "Ramp UI skills" file (not official) prescribes Inter, a 4px grid, light mode, and a yellow accent reserved for primary actions and focus. Source: https://skills.sh/ihlamury/design-skills/ramp-ui-skills
- **Semantic colour in the product (documented by Ramp):**
  - Fraud alerts are yellow (medium) and red (high).
  - "On hold" is an orange badge with a pause icon.
  - Sync status uses grey, green and red cloud icons.
  - Required fields use a red "(required)" label.
  - The approver banner for vendor changes is yellow.
  - Sources: https://support.ramp.com/bill-pay-fraud.md ; https://support.ramp.com/hold-payment-for-bills-and-vendors.md ; https://support.ramp.com/sync-bills-on-approval.md ; https://support.ramp.com/submitting-receipts-memos-and-accounting-for-your-ramp-transactions ; https://support.ramp.com/vendor-approvals.md
- **Design leadership philosophy (Diego Zaks, VP Design).**
  - Automate verification, keep humans in the loop for exceptions. He cites "less than 0.07% of transactions needed review". Source: https://ramp.com/blog/designing-for-better-finance-partnerships
  - Speed to decision and shipping; designers get business problems, not UI requests. Source: https://jam.dev/blog/diego-zaks-design-leader-at-ramp-on-how-building-trust-can-make-you-a-better-designer
  - Ramp measures engagement time and wants it to go down. Source: Fast Company, via search summary only (page returned 403): https://www.fastcompany.com/91381134/ramp-fintech-startup-interface-of-the-future
- **User sentiment (G2/Capterra, via search summary only):** generally "easy to use". A minority of 2023-era complaints call navigation "a little clunky". One reviewer disliked a Bill Pay update that moved the invoice image. Source: https://g2.com/products/ramp-financial-ramp/reviews?page=5 ; https://capterra.com/p/207081/Ramp/reviews/?page=2
- **Not verified:**
  - In-app type scale and row heights.
  - Icon set.
  - Empty-state and loading-state patterns. The only related evidence is the AI search "animated badge" loading state and the "inbox zero" easter egg.

### Interpretation / principle
- **Restrained base palette.** Near-black ink, warm off-white canvas, hairline borders, almost no shadows. A single loud accent is reserved for primary action and focus.
- **Status colour is consistent and small.** Yellow/red for risk severity, orange for paused/held, green/grey/red for sync. Colour is always paired with an icon or word (pause icon, cloud icon, "(required)"), never used alone.
- **The same vocabulary everywhere.** Each surface reuses the same pieces: "Options" menu, "Save as new view", bottom selection bar, Activity tab, notice banners, ⋯ row menus, drawers. Consistent control names matter as much as consistent visuals.
- **Less time in the app is the goal.** Optimise for clearing queues, not for time spent. Good empty states mean the work is done.

---

## Top 15 transferable principles for an AP audit + recovery product (Reclaim)

1. **Home is a task feed that ranks work by recommended decision.** For example "Ready to recover / Needs evidence / Likely false positive", each with a dollar total. Charts come second.
2. **Fixed lifecycle tabs, plus user-saved views as tabs.**
   - Findings: Detected → Triage → Confirmed → Dismissed.
   - Cases: Draft → Sent to vendor → Awaiting vendor → Credit/refund pending → Recovered → Closed.
   - Saved views store filters, columns, sort and group-by.
3. **Bulk actions are scoped to the tab** and live in a bottom selection bar: confirm, dismiss with reason, assign owner, place vendor on hold, send recovery request.
4. **Detail opens in a drawer from tables, with a full page for deep work.** Every object has one Activity timeline that mixes system events, AI assessments, overrides and comments. That timeline is the audit trail.
5. **Two severity levels with named signals.** Yellow/red, and each finding states why ("same vendor + invoice # as BILL-1042", "bank account changed 6 days before payment"). Never a bare score.
6. **Make overrides cost a reason.** Dismissing a high-severity finding requires a typed reason, logged with user and time.
7. **Changed payment details never apply quietly.** Show pending vs live values, require approval by someone other than the editor, and banner it on the vendor until resolved.
8. **"On hold" is a first-class reversible state for bills and vendors.** Orange badge, pause icon, a banner with who/when/why, and logged in the activity feed. Use it while a recovery case is open.
9. **Always show who acts next and progress as N of M.** For recovery: whose turn it is (us or the vendor), days waiting, and automatic weekday reminders on a fixed schedule.
10. **Show money against a reference.** Paid vs contract, paid vs PO, paid vs early-pay discount. Use a progress bar that flips to "Overpaid by $X", and plain-language market position ("Above typical").
11. **Lead every insight with recoverable dollars**, and retire alert types that don't earn attention.
12. **One "Search or filter…" input.** Context-named date filter, removable badges, "Exclude" inversion, "reset" to default. Optional natural-language input that produces ordinary, editable filters.
13. **Track finding validity, recovery progress and accounting posting separately**, each with its own status and icon, the way Ramp separates payment status from sync status.
14. **Batch actions go select → summary (count, total) → confirm.** This covers sending recovery requests or exporting evidence packs, modelled on Ramp's payment runs.
15. **Restrained visual system.** Warm neutral canvas, ink text, hairline borders, one accent reserved for the primary action, and semantic colour always paired with an icon or label. Same control vocabulary on every surface: Options, ⋯, Save as new view, Activity, notice banner.

---

## References

### Ramp Help Center (support.ramp.com)
- https://support.ramp.com/llms.txt
- https://support.ramp.com/ramps-navigation-admin-view
- https://support.ramp.com/ramp-navigation-for-admins
- https://support.ramp.com/ramp-navigation-for-cardholders
- https://support.ramp.com/hc/en-us/articles/40982263755795-Guide-to-Ramp-s-New-Navigation-All-Users
- https://support.ramp.com/introduction-to-homepage
- https://support.ramp.com/bill-lifecycle.md
- https://support.ramp.com/bill-pay-fraud.md
- https://support.ramp.com/hc/en-us/articles/47024360747027-AP-Agents-available-in-Ramp-Bill-Pay
- https://support.ramp.com/bill-pay-approvals.md
- https://support.ramp.com/bill-pay-payment-release.md
- https://support.ramp.com/payments-runs-on-ramp-bill-pay.md
- https://support.ramp.com/managing-bills-and-payments-on-bill-pay.md
- https://support.ramp.com/ramp-bill-pay-ocr.md
- https://support.ramp.com/hc/en-us/articles/35659701397395-Bill-Pay-AP-Email-Forwarding
- https://support.ramp.com/hold-payment-for-bills-and-vendors.md
- https://support.ramp.com/sync-bills-on-approval.md
- https://support.ramp.com/where-to-view-ap-aging-report-and-whats-included.md
- https://support.ramp.com/accounting-filters-and-custom-views.md
- https://support.ramp.com/overview-of-ramp-accounting.md
- https://support.ramp.com/audit-history.md
- https://support.ramp.com/expenses-transactions-and-reimbursements-filters.md
- https://support.ramp.com/advanced-filtering-on-reporting-tables.md
- https://support.ramp.com/reviewing-transactions-from-ramp-cards.md
- https://support.ramp.com/submitting-receipts-memos-and-accounting-for-your-ramp-transactions
- https://support.ramp.com/communicating-with-other-users-on-ramp
- https://support.ramp.com/spend-guidelines-alerts-and-flags.md
- https://support.ramp.com/policy-agent-overview.md
- https://support.ramp.com/manage-your-communication-preferences.md
- https://support.ramp.com/real-time-reporting.md
- https://support.ramp.com/reporting-agent.md
- https://support.ramp.com/ramp-savings-insights.md
- https://support.ramp.com/price-intelligence-on-ramp.md
- https://support.ramp.com/vendor-management/llms.txt
- https://support.ramp.com/vendor-management-on-ramp.md
- https://support.ramp.com/vendor-lifecycle-statuses.md
- https://support.ramp.com/vendor-approvals.md
- https://support.ramp.com/vendor-verification.md
- https://support.ramp.com/cards-on-vendor-profiles.md
- https://support.ramp.com/contracts-renewals.md
- https://support.ramp.com/track-contract-utilization.md
- https://support.ramp.com/contract-auto-matching-and-overbilling-alerts.md
- https://support.ramp.com/ai-contract-summary-vendor-intelligence.md

### Ramp blog / product pages
- https://ramp.com/blog/simpler-more-efficient-expenses
- https://ramp.com/blog/whats-new-in-ramp-october-2024
- https://ramp.com/blog/how-ramp-uses-ramp-bill-pay
- https://ramp.com/blog/accounts-payable/how-to-prevent-duplicate-payments (marketing claims only)
- https://ramp.com/blog/designing-for-better-finance-partnerships
- https://ramp.com/blog/how-we-build-product-at-ramp
- https://ramp.com/demos/bill-pay-explained

### Interviews, press, third-party
- https://jam.dev/blog/diego-zaks-design-leader-at-ramp-on-how-building-trust-can-make-you-a-better-designer
- https://www.fastcompany.com/91381134/ramp-fintech-startup-interface-of-the-future (403; search summary only)
- https://fontsinuse.com/uses/38468/ramp-identity
- https://styles.refero.design/style/b38702a0-75ab-474c-9106-00b624535825 (marketing-site tokens)
- https://skills.sh/ihlamury/design-skills/ramp-ui-skills (unofficial)
- https://jobs.generalcatalyst.com/companies/ramp-2/jobs/95422533-principal-product-designer-design-systems-lead (search summary)
- https://community.ramp.com/t/bill-pay-shortcuts/1463 (403; search snippet only)
- https://g2.com/products/ramp-financial-ramp/reviews?page=5 and https://capterra.com/p/207081/Ramp/reviews/?page=2 (search summary only)
- Mobbin (MCP search): no Ramp web screens indexed
