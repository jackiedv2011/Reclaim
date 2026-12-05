# Phase 3 acquisition B: official-source gap-filling

Agent B, 2026-12-03. Sources: official help centers / docs (original-resolution uploads) and official YouTube channels (yt-dlp + ffmpeg frame extraction, videos deleted after). Every saved file was opened and checked. Full metadata rows are in each product's `index.md` (marked "Phase 3 additions").

Experience keys: shell/nav, Home, Findings table, finding drawer, recovery workspace, approval inbox, payment records, vendor profiles, spending analytics, proactive insights, contextual AI, AI investigation, settings.

## Rillet (AI is "Aura AI")

**Looked for:** AP bills list and bill detail, bank reconciliation, close checklist, Aura answer / investigation view.

**Source:** docs.rillet.com (GitBook help center). 1920 px wide full-app screenshots, E: ~1x. Rillet's docs team adds teal numbered callouts and blurs data or the sidebar in many images; kept only the legible ones.

**Found (13):**

| File | Serves |
|---|---|
| `01-reference-library/rillet/19-launchpad-home-aura-prompt-snapshot-needs-action.png` | Home; contextual AI; approval inbox (needs-action counts) |
| `01-reference-library/rillet/20-general-ledger-pending-approval-status.png` | payment records; approval inbox |
| `01-reference-library/rillet/21-cash-rec-bank-vs-rillet-split-suggestions.png` | payment records; Findings table (suggestion-confidence filters) |
| `01-reference-library/rillet/22-cash-rec-edit-match-modal-difference.png` | finding drawer; recovery workspace (amount / selected / difference) |
| `01-reference-library/rillet/23-ap-add-bill-form-line-items.png` | payment records |
| `01-reference-library/rillet/24-aura-answer-top-vendors-table.png` | AI investigation; vendor profiles; spending analytics |
| `01-reference-library/rillet/25-ai-accruals-register-kpis-needs-review.png` | Findings table; approval inbox; contextual AI |
| `01-reference-library/rillet/26-close-checklist-task-table.png` | recovery workspace (preparer / reviewer columns) |
| `01-reference-library/rillet/27-account-reconciliation-final-difference-checks.png` | Findings table; proactive insights (proven state) |
| `01-reference-library/rillet/28-aura-reasoning-step-graph.png` | AI investigation (sources per step) |
| `01-reference-library/rillet/29-aura-agent-plan-panel-execute.png` | AI investigation; approval inbox (AI prepares, person executes) |
| `01-reference-library/rillet/30-aura-input-required-form.png` | AI investigation (AI asks for missing facts as a form) |
| `01-reference-library/rillet/31-vendors-possible-duplicate-merge.png` | vendor profiles; Findings table (bulk bar) |

**Not available officially:** a legible AP Bills list or bill detail (every docs image of them is blurred; marketing images are composites); a populated close checklist (only a one-task row).

## Ramp

**Looked for:** a full Ask Ramp conversation, the Reporting agent, spend analytics dashboards, vendor management and vendor profile with spend, the bill pay approval inbox, mobile approvals, the homepage.

**Source:** official @tryramp YouTube (OnRamp 2026 keynote `b6B4ImNVz0s` 22:20–26:39 as a 1080p section; "New on Ramp" Q2 `WOUbQ7P3kMI` and Q3 `9y38ooAbWx8`) and support.ramp.com. The help articles for Ask Ramp, Reporting Agent, Homepage, Price Intelligence and the mobile app contain no screenshots.

**Found (16):**

| File | Serves |
|---|---|
| `01-reference-library/ramp/46-insights-token-spend-analytics-dashboard.png` | spending analytics |
| `01-reference-library/ramp/47-ai-weekly-spend-insight-card.png` | proactive insights |
| `01-reference-library/ramp/48-ai-contract-renewal-prep-card-beside-pdf.png` | vendor profiles; contextual AI |
| `01-reference-library/ramp/49-vendors-contracts-table-price-position.png` | vendor profiles; shell/nav (current 2026 sidebar); proactive insights (price-position pills) |
| `01-reference-library/ramp/50-ai-renewal-brief-document-linked-sources.png` | AI investigation (long brief with per-claim sources) |
| `01-reference-library/ramp/51-ai-renewal-brief-with-ask-ramp-panel-starters.png` | contextual AI (docked Ask Ramp with starters) |
| `01-reference-library/ramp/52-ai-ask-ramp-seat-impact-answer-card.png` | AI investigation (verdict card + metrics) |
| `01-reference-library/ramp/53-ai-ask-ramp-answer-inactive-users-table.png` | AI investigation (evidence table) |
| `01-reference-library/ramp/54-ai-ask-ramp-drafted-negotiation-email.png` | recovery workspace (AI-drafted vendor request asking for a credit) |
| `01-reference-library/ramp/55-email-draft-bill-ready-for-review-chrome-panel.png` | approval inbox (approver email) |
| `01-reference-library/ramp/56-ai-bill-review-recommended-overbilled-po.png` | finding drawer (overbilling verdict with 3 reasons inside the record) |
| `01-reference-library/ramp/57-ai-bill-line-item-exceeds-po-blocking.png` | finding drawer (field-level flag) |
| `01-reference-library/ramp/58-insights-reports-dashboard-share-menu.png` | spending analytics; shell/nav |
| `01-reference-library/ramp/59-integration-monitoring-dashboard.png` | settings (data-source health) |
| `01-reference-library/ramp/60-vendors-overview-filter-menu-365-day-spend.png` | vendor profiles; Findings table (filter menu) |
| `01-reference-library/ramp/61-email-transactions-need-review-reminder.png` | approval inbox (batch reminder email) |

**Not available officially:** mobile approval screens (the official mobile demo shows hand-held, tilted phones that are not legible); the Reporting Agent chart answer; the full current Homepage (only the chat input, Phase 1 43); a populated Price Intelligence page. The rest of the keynote (Token Spend, Glass chapters after 37:40) did not download in this session.

## Cursor

**Looked for:** desktop inline diff with accept/reject, agent review panel.

**Source:** official @cursor_ai YouTube (`WVeYLlKOWc0`). cursor.com/docs now redirects to docs.grok.com and only re-serves the review clip used in Phase 1.

**Found (4):**

| File | Serves |
|---|---|
| `01-reference-library/ai-products/cursor/18-desktop-inline-diff-hunk-undo-keep.png` | approval inbox (accept / reject one AI-prepared change); recovery workspace |
| `01-reference-library/ai-products/cursor/19-desktop-agent-summary-undo-all-keep-all.png` | approval inbox (bulk accept / reject) |
| `01-reference-library/ai-products/cursor/20-desktop-review-branch-issues-found-cited-code.png` | AI investigation (review panel, severity + quoted evidence) |
| `01-reference-library/ai-products/cursor/21-desktop-agent-thought-read-working-state.png` | AI investigation (working state) |

**Caveat:** every frame has the presenter's webcam in the bottom-left corner.

## Claude

**Looked for:** a docked side panel, artifacts side by side, a long research answer with citations, tool-use / working states, error or refusal states.

**Source:** Claude Help Center (support.claude.com) and official YouTube videos (`@claude`: C-5wF6tkQ2Q, kJA3fQnntpY, UTubvRLX2j4; `@anthropic-ai`: R-KJgjIrh24).

**Found (14):**

| File | Serves |
|---|---|
| `01-reference-library/ai-products/claude/19-settings-connector-detail-tool-permissions.png` | settings |
| `01-reference-library/ai-products/claude/20-inline-choice-question-1-of-3.png` | AI investigation (structured question) |
| `01-reference-library/ai-products/claude/21-chrome-side-panel-docked-writing.png` | contextual AI (docked panel, working state) |
| `01-reference-library/ai-products/claude/22-chrome-side-panel-beside-invoice-running-command.png` | contextual AI (tool-use state, Stop); payment records |
| `01-reference-library/ai-products/claude/23-month-end-answer-attention-list-progress-rail.png` | proactive insights; AI investigation |
| `01-reference-library/ai-products/claude/24-answer-beside-invoice-log-artifact-kpis-status.png` | payment records; AI investigation; spending analytics |
| `01-reference-library/ai-products/claude/25-research-writing-citing-report-working.png` | AI investigation (long-running state) |
| `01-reference-library/ai-products/claude/26-research-sources-gathered-side-pane.png` | AI investigation (sources pane, per-paragraph source counts) |
| `01-reference-library/ai-products/claude/27-research-plan-reasoning-side-pane.png` | AI investigation |
| `01-reference-library/ai-products/claude/28-artifact-doc-creating-beside-chat.png` | recovery workspace; AI investigation |
| `01-reference-library/ai-products/claude/29-artifact-inline-comment-send-to-claude.png` | contextual AI |
| `01-reference-library/ai-products/claude/30-artifact-tracker-assignees-progress.png` | recovery workspace |
| `01-reference-library/ai-products/claude/31-personal-finance-car-payment-insight.png` | proactive insights, Home |
| `01-reference-library/ai-products/claude/32-personal-finance-card-fees-insight.png` | proactive insights, finding drawer (evidence card with total) |

**Not available officially:** an error or refusal state (the help article "Troubleshoot Claude error messages" has no screenshots; Phase 1's 13 remains the only one). Research frames are from a 2025 video (Opus 4.1 UI).

## Perplexity

**Looked for:** a full research workspace with sources pane, follow-up questions, source attribution.

**Source:** Perplexity help center (perplexity.ai/help-center). The official YouTube channel has a single iPhone ad; Research / Deep Research help articles have no screenshots.

**Found (4):**

| File | Serves |
|---|---|
| `01-reference-library/ai-products/perplexity/16-enterprise-analytics-overview-kpis-bars.png` | spending analytics (KPI row, period switch, stacked bars) |
| `01-reference-library/ai-products/perplexity/17-enterprise-analytics-credit-usage-leaderboard.png` | spending analytics (ranked leaderboard with inline bars) |
| `01-reference-library/ai-products/perplexity/18-settings-analytics-credit-usage-artifacts.png` | settings; spending analytics |
| `01-reference-library/ai-products/perplexity/19-thread-sources-strip-share-menu-dark.png` | AI investigation (source strip) |

**Not available officially:** a Deep Research workspace with a sources pane and follow-ups; Claude 26 covers that pattern instead.

## Glean

**Looked for:** a full research workspace with sources pane, follow-up questions, source attribution; proactive insights.

**Source:** docs.glean.com (nothing new beyond Phase 1) and the official Glean:GO 2026 keynote segment "Proactive AI in action" (YouTube 7AKmZJO9D8s). Frames are the stage screen feed; only the UI region was kept (1302×588, E: ~0.7x). The download stopped at ~5:50 of 7:14; the rest was not captured.

**Found (6):**

| File | Serves |
|---|---|
| `01-reference-library/ai-products/glean/17-home-prepared-for-you-root-cause-card.png` | Home; proactive insights |
| `01-reference-library/ai-products/glean/18-report-renewal-risk-kpis-flagged-row.png` | spending analytics; Findings table; proactive insights |
| `01-reference-library/ai-products/glean/19-flagged-account-evidence-timeline.png` | finding drawer; AI investigation |
| `01-reference-library/ai-products/glean/20-chat-beside-report-refreshed-data.png` | contextual AI; AI investigation |
| `01-reference-library/ai-products/glean/21-chat-beside-report-ai-updated-next-steps.png` | contextual AI; recovery workspace |
| `01-reference-library/ai-products/glean/22-slack-agent-triage-thread-approve-pr.png` | AI investigation; approval inbox (Slack UI hosting a Glean agent) |

**Not available officially:** a research workspace with a separate sources pane and suggested follow-up questions (other official Glean videos, PVyKbl5ClQQ and ouojhoTTxdk, did not download).

## Coverage by Reclaim experience (new screens only)

| Experience | Best new references |
|---|---|
| shell/nav | Rillet 19, Glean 17–18 |
| Home | Rillet 19, Glean 17, Claude 31 |
| Findings table | Ramp 49, Glean 18, Rillet 25 |
| finding drawer | Glean 19, Ramp 56–57, Rillet 22 |
| recovery workspace | Ramp 50, 54; Claude 28, 30; Glean 21 |
| approval inbox | Ramp 55–57, 61; Rillet 20; Glean 22 |
| payment records | Rillet 21–23 |
| vendor profiles | Ramp 49, 60; Rillet 31 |
| spending analytics | Ramp 46, 58; Perplexity 16–17; Glean 18 |
| proactive insights | Ramp 47, 48; Claude 31–32; Glean 17, 19; Rillet 19 |
| contextual AI | Ramp 51–53; Claude 21–22, 29; Glean 20–21; Cursor 18 |
| AI investigation | Claude 25–27; Rillet 28–30; Cursor 20–21; Glean 19, 22 |
| settings | Claude 19; Perplexity 18; Ramp 59 |

**Still unfilled:** Rillet AP bills list / bill detail (blurred in all docs images); Ramp mobile approvals (not legible), Reporting Agent chart answer, full Homepage; Claude error or refusal state; a Perplexity / Glean research workspace with sources pane and follow-ups (Claude 26 is the stand-in).

