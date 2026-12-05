# Phase 3 acquisition A: Mobbin gap-filling

Agent A, 2026-12-03. Source: Mobbin MCP (web first). Every saved file was downloaded at Mobbin's full size (1920 px wide), opened and checked. Rows with full metadata are in each product's `index.md` under "Phase 3 additions (acquisition A)".

Experience keys used below: shell/nav, Home, Findings table, finding drawer, recovery workspace, approval inbox, payment records, vendor profiles, spending analytics, proactive insights, contextual AI, AI investigation, settings.

## Linear

**Looked for:** issue peek / side preview, Cmd+K (open, typed, results), triage list, cycles view, hover and selected rows, empty states.

**Found (6):**

| File | Serves |
|---|---|
| `01-reference-library/linear/33-display-options-popover-grouped-list.jpg` | Findings table |
| `01-reference-library/linear/34-delete-team-type-to-confirm-modal.jpg` | settings |
| `01-reference-library/linear/35-settings-teams-table-success-toast.jpg` | settings |
| `01-reference-library/linear/36-settings-team-ai-section-danger-zone.jpg` | settings |
| `01-reference-library/linear/37-ask-linear-thinking-state.jpg` | AI investigation (loading) |
| `01-reference-library/linear/38-ask-linear-worked-for-collapsed-trace.jpg` | AI investigation |

**Not on Mobbin:** peek panel, Cmd+K action palette, triage list, cycles view. Mobbin's Linear web set is a single small workspace; with saved IDs excluded, these queries return only other apps. Hover (04) and selected (02) rows were already saved in Phase 1.

## Attio

**Looked for:** AI attributes / AI-filled columns, record peek panel, record page with activity timeline, list views with filters, workflow / sequence screens.

**Found (10):**

| File | Serves |
|---|---|
| `01-reference-library/attio/34-person-record-overview-highlights-prev-next.jpg` | vendor profiles; finding drawer (full-page mode with prev/next) |
| `01-reference-library/attio/35-company-record-emails-tab-filter.jpg` | vendor profiles; recovery workspace (correspondence) |
| `01-reference-library/attio/36-contacts-list-rows-selected-bulk-bar.jpg` | Findings table (selection, bulk bar) |
| `01-reference-library/attio/37-table-ai-enriched-columns-footer-avg.jpg` | Findings table; contextual AI (header sparkle only) |
| `01-reference-library/attio/38-view-no-columns-empty-state-create-column.jpg` | Findings table (empty state) |
| `01-reference-library/attio/39-sequence-editor-step-ai-content-delivery.jpg` | recovery workspace (request + follow-up cadence, business hours) |
| `01-reference-library/attio/40-sequence-two-steps-wait-business-days.jpg` | recovery workspace |
| `01-reference-library/attio/41-sequence-enrolled-toast-view-recipient.jpg` | recovery workspace (toast with action) |
| `01-reference-library/attio/42-pipeline-comments-side-panel.jpg` | finding drawer (comments) |
| `01-reference-library/attio/43-note-floating-window-over-list.jpg` | recovery workspace (floating draft window) |

**Not on Mobbin:** prompt-configured AI attributes (Research agent / Summarize / Classify setup and per-cell "AI filled" states); record peek panel opened from a table row (Attio opens records as full pages).
| `01-reference-library/attio/44-people-table-comments-side-panel.jpg` | Findings table + finding drawer (panel reflows the table) |

## Notion

**Looked for:** database row side peek, Notion AI docked panel or inline AI, AI writing/answer states.

**Found (8):**

| File | Serves |
|---|---|
| `01-reference-library/notion/15-ai-panel-docked-page-context-chips.jpg` | contextual AI (panel opened from a page with context chips) |
| `01-reference-library/notion/16-ai-panel-critique-suggested-revision.jpg` | contextual AI; recovery workspace (AI drafts, person applies) |
| `01-reference-library/notion/17-selection-toolbar-ai-skills-menu.jpg` | contextual AI |
| `01-reference-library/notion/18-inline-edit-with-ai-bar.jpg` | contextual AI |
| `01-reference-library/notion/19-ai-notes-inline-citations-popover.jpg` | contextual AI; AI investigation (numbered sources) |
| `01-reference-library/notion/20-ai-chat-searching-web-working-state.jpg` | AI investigation (loading) |
| `01-reference-library/notion/21-ai-composer-sources-permissions-menu.jpg` | AI investigation; settings (AI scope, "Can make changes") |
| `01-reference-library/notion/22-database-row-hover-open-button.jpg` | Findings table (hover state) |

**Not on Mobbin:** a database row actually opened in side peek (only the hover OPEN affordance).
| `01-reference-library/notion/23-archived-page-banner-unarchive-toast.jpg` | Findings table / finding drawer (dismiss with undo toast + persistent banner) |

Attio, added after the cross-cutting search: `attio/45-settings-members-invite-pending.jpg` (settings: Team) and `attio/46-settings-developers-empty-deleted-toast.jpg` (settings: integrations, empty state, toast). Attio total: 13.

## Mercury

**Looked for:** approver-side approvals, recipient/vendor profile with payment history, insights/analytics, Cmd+K, AI or search answers.

**Found (8):**

| File | Serves |
|---|---|
| `01-reference-library/mercury/46-insights-money-in-out-breakdown-bars.jpg` | spending analytics; vendor profiles (concentration) |
| `01-reference-library/mercury/47-insights-ai-trends-composing-filter-menu.jpg` | proactive insights (AI loading) |
| `01-reference-library/mercury/48-home-money-movement-top-spend.jpg` | Home; spending analytics |
| `01-reference-library/mercury/49-books-home-expense-ledger-bars-side-form.jpg` | spending analytics |
| `01-reference-library/mercury/50-transactions-chart-group-tooltip.jpg` | payment records (chart + hover) |
| `01-reference-library/mercury/51-ios-payment-request-sheet.jpg` | approval inbox (phone money sheet) |
| `01-reference-library/mercury/52-ai-filter-typed-suggestions.jpg` | contextual AI; Findings table |
| `01-reference-library/mercury/53-ai-filter-applied-showing-results-for.jpg` | contextual AI; Findings table |

**Not on Mobbin:** the approver's view (pending-approval inbox, approve/decline) on web or iOS; recipient profiles with real payment history (sandbox only, already in 32–33); new Cmd+K or Command answers (the one found duplicates 43).

## Stripe

**Looked for:** disputes list and detail with evidence, Radar reviews/risk, payment detail timelines, refunds.

**Found (5):**

| File | Serves |
|---|---|
| `01-reference-library/stripe/34-payment-detail-refund-timeline-success-failed.jpg` | recovery workspace (money-back timeline); payment records |
| `01-reference-library/stripe/35-payment-timeline-add-note-composer.jpg` | AI investigation / recovery workspace (notes inside the timeline) |
| `01-reference-library/stripe/36-refund-payment-modal-reason.jpg` | recovery workspace ("Record a return" form) |
| `01-reference-library/stripe/37-radar-reviews-empty-queue.jpg` | Findings table (empty review queue) |
| `01-reference-library/stripe/38-radar-overview-metric-formula-tooltip.jpg` | spending analytics; proactive insights (metric definitions) |

**Not on Mobbin:** Disputes list, dispute detail with evidence, populated Radar review queue (the captured Stripe account has none).

## Airwallex

**Looked for:** search / AI / insights, bill pay approvals; plus the cross-product approval-on-phone gap.

**Found (8):**

| File | Serves |
|---|---|
| `01-reference-library/airwallex/19-ios-home-outstanding-task-banner.jpg` | Home (approver entry); approval inbox |
| `01-reference-library/airwallex/20-ios-my-tasks-up-to-date.jpg` | approval inbox (zero state) |
| `01-reference-library/airwallex/21-ios-review-requests-pending-your-approval.jpg` | approval inbox |
| `01-reference-library/airwallex/22-ios-request-approve-reject.jpg` | approval inbox (decision pinned above the fold) |
| `01-reference-library/airwallex/23-ios-request-timeline-after-approval.jpg` | approval inbox; recovery workspace (audit trail) |
| `01-reference-library/airwallex/24-ios-spend-requests-status-list.jpg` | approval inbox |
| `01-reference-library/airwallex/25-request-drawer-resubmission-reason-modal.jpg` | approval inbox ("send back for info") |
| `01-reference-library/airwallex/26-pay-bill-document-beside-summary.jpg` | finding drawer / recovery workspace (document beside facts) |

**Not on Mobbin:** Airwallex search, AI or insights screens (only an "Airwallex AI" receipts promo card, not saved).

## Cross-cutting states

| State | Where it is now |
|---|---|
| AI loading | Linear 37 ("Thinking…"), Notion 20 ("Searching the web"), Mercury 47 ("Composing…" skeleton); Phase 1 Mercury 45 |
| AI reasoning trace | Linear 38 ("Worked for 17 seconds") |
| AI sources / citations | Notion 19 |
| AI scope and permissions | Notion 21 ("Can make changes" toggle) |
| AI failure | **Not found in the listed products.** Leads in other products: Obvious `https://mobbin.com/screens/0f5a43f5-12a4-4bab-b79a-2c90f83a7ce8` ("Something went wrong. Try again." strip with Retry above the composer), Tana `https://mobbin.com/screens/46b7ca98-7f7f-4c1a-b089-1668560b688a` ("AI response appears to have stopped · Reset"), Navan `https://mobbin.com/screens/3e1f3247-a00a-4b1c-bbf1-385792777391` (failure explained in the answer) |
| Hover | Notion 22 (row OPEN button), Mercury 50 (chart tooltip), Stripe 38 (metric tooltip); Phase 1 Linear 04 |
| Selected rows | Attio 36, 44 |
| Toast with undo | Notion 23 (Unarchive). Toasts with a follow-on action: Attio 41. Plain success toasts: Linear 35, Attio 46 |
| Empty states | Attio 38, 46; Airwallex 20; Stripe 37 |
| Settings (team, integrations, AI, destructive) | Attio 45, 46; Linear 34, 35, 36; notifications already in Phase 1 (Linear 24) |

## Leads outside the listed products (not saved; orchestrator to decide)

The approver gap is best served by products outside the brief's list. Saving them would need a new folder:

- Revolut Business iOS approval with an approvals timeline and Approve/Reject at the top: `https://mobbin.com/screens/9a34e3c2-65fa-49e0-9a6f-5833c749d333`
- Muse iOS, "Kit wants to place an order… Needs approval", Deny / Allow. An AI agent asking a person to approve a money action, which is D8 exactly: `https://mobbin.com/screens/73534772-4db4-4a93-9264-5c6b248ed0b1`
- Aboard web expense panel with an "Approval flow" (Requested by → Awaiting approval) and a sticky Reject/Approve footer, plus a comment-on-approve modal: `https://mobbin.com/screens/473a91f7-3b9f-4e2b-9c22-ff199209aa7f`
- Remote web "Decline invoice" with a required reason select and an approval timeline: `https://mobbin.com/screens/7522d8b5-f0c5-4db8-a559-a56df740ae6e`
- Instacart iOS "pending approval" with a countdown to auto-cancel and Approve/Reject: `https://mobbin.com/screens/d4e4f075-e8d2-4292-be15-b0bf2031b0db`

## Coverage by Reclaim experience (new screens only)

| Experience | New screens |
|---|---|
| shell/nav | none new; Attio 45/46 show a settings-shell nav |
| Home | Mercury 48, 49; Airwallex 19; Attio 34 |
| Findings table | Linear 33; Attio 36, 37, 38, 44; Notion 22, 23; Mercury 52, 53; Stripe 37 |
| finding drawer | Attio 34, 42, 43, 44; Airwallex 26; Notion 15 |
| recovery workspace | Attio 35, 39, 40, 41, 43; Stripe 34, 35, 36; Notion 16; Airwallex 23, 26 |
| approval inbox | Airwallex 19–25; Mercury 51 |
| payment records | Mercury 50; Stripe 34, 35 |
| vendor profiles | Attio 34, 35; Mercury 46, 48 |
| spending analytics | Mercury 46, 48, 49; Stripe 38 |
| proactive insights | Mercury 47; Stripe 38 |
| contextual AI | Notion 15–19; Mercury 52, 53; Attio 37, 39 |
| AI investigation | Linear 37, 38; Notion 19, 20, 21; Stripe 35 |
| settings | Linear 34, 35, 36; Attio 45, 46; Notion 21 |

## Totals

49 new screens: Linear 6, Attio 13, Notion 9, Mercury 8, Stripe 5, Airwallex 8 (6 iOS, 2 web). All verified by eye on contact sheets at 720 px per tile. Mobbin short image links expire about 30 days after 2026-12-03; the files are on disk.

## Supplementary set (coordinator request, 2026-12-03)

The coordinator approved a set capped at 15 screens, from products outside the brief, for gaps the 12 brief products cannot fill. They are saved in `01-reference-library/supplementary/` with their own `index.md`, which adds a "Why outside the brief" column. **These are secondary references: take patterns only, never visual identity.** This set supersedes the "Leads outside the listed products" list above.

| Gap | Files | Serves |
|---|---|---|
| (a) AI agent asks a person to approve a money action | `supplementary/01`–`05` (Muse: in-chat card, bounded "this amount or less" approval, interrupt banner with Stop/Take control, sheet, post-action receipt) | approval inbox; contextual AI; AI investigation |
| (c) approver steps not covered by Mercury, Airwallex or Ramp | `supplementary/06`–`08` (Revolut Business: approvals "1 of 1" step, reject with reason, duplicate warning + Revert decision), `09` (Aboard approval chain + approve-with-comment), `10` (Remote decline reason shared with the other party), `11` (Instacart approval time limit) | approval inbox |
| (b) AI failure / stalled / "couldn't find" | `supplementary/12` (Obvious retry strip), `13` (Tana "response appears to have stopped"), `14` (Navan failed money action explained), `15` (Midday "no matching transaction" with what was searched) | AI investigation; contextual AI |

Not saved: TravelPerk "no data" (weaker than 15), Zoho red error box (anti-pattern), Perplexity low-information answer (a brief product; it belongs in `ai-products/perplexity/` if wanted).
