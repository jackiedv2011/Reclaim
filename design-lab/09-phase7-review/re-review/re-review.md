# Reclaim V3 working preview: independent re-review

Reviewer: independent; I did not build V3 or fix it. Date: 2026-12-04.

**How I checked.** I ran the preview fresh on port 5548 and did not use anything in `07-reclaim-v3/screens/` or `verify/`. Both fixer scripts in `verify/` print text and assert nothing, so I wrote my own scripts. They are in `scripts/` and print PASS or FAIL with what they saw. The logs are in `logs/`.

| Script | What it covers |
|---|---|
| `b1.mjs`, `b1b.mjs` | Confirm gate, every recoverable finding, mouse and C |
| `b2.mjs` | Harbor, Bayview and a session-confirmed finding, end to end |
| `edge-undo-ask.mjs`, `edge3.mjs` | Undo of "Sent to Marco" after Marco decides |
| `m3.mjs`, `m3b.mjs` | Send window, leaving the page, Undo, actions on the draft inside the window |
| `m456.mjs` | Recoveries tabs, keyboard reach, dark mode by OS and by setting, dark contrast |
| `m10.mjs` | Geist Mono with Google Fonts route-aborted |
| `routes.mjs` | 71 routes: console errors, banned D2 words, m8/m9/m13/m14/m17/m18, phone at 390×844 |
| `regress.mjs` | J/K/I/D, auto-advance, undo, ⌘Z, drawer → page → Esc, ⌘K, `/`, Apply filter |
| `reject.mjs` | The reject path |

Other checks:
- `npx tsc --noEmit -p design-lab/07-reclaim-v3` exits 0 (`logs/tsc.log` is empty).
- There are no console or page errors on any of the 71 routes or in any flow.
- I opened every image in `evidence/` that I cite.

---

## Verdict

**Yes, V3 can go to the founder as the initial direction, after two small fixes (N1, N2 below).** Neither is a blocker, but both sit on the main path and would show in a live demo.

- **Every original blocker and major is fixed.** I verified each one myself, not from the fixer's logs.
  - **Confirm is gated:** it stays locked until the proof tier is complete, for all five recoverable findings.
  - **Approvals:** the three approval paths clear properly, and every screen agrees after each decision.
  - **Figures:** the D2 figures follow track and status, and they update live.
  - **Sends:** nothing reads as sent during the 30-second window, and the send commits after the window even if you have left the page.
  - **Recoveries tabs:** the page has D2's tabs.
  - **Keyboard:** Tab reaches the Findings rows.
  - **Dark mode:** it works from the OS setting and from Settings → Appearance.
- **The fixes caused two new majors:**
  - **N1:** C does nothing right after you tick the last proof item.
  - **N2:** the draft stays live during the send window, so a follow-up Dana discards is still sent.
- **Self-hosted Geist Mono (m10) holds offline.**

**Counts for the 28 original items:**
- 24 fixed (B1, B2, M1–M6, and 16 minors);
- 2 partly fixed (m9, m11);
- 2 not fixed (m19, m20, which are left for the founder as Q5 and Q4);
- 0 regressed.

**New problems:** 0 blockers · 2 majors · 11 minors.

---

## Original items

| Item | Status | Evidence |
|---|---|---|
| **B1** Confirm ignores the proof tier | **Fixed** | See below. `logs/b1.log`: 34 PASS on the gate itself. `evidence/b1-locked-pacific.png` |
| **B2** Second approval loops | **Fixed** | `logs/b2.log`: 0 fails. `evidence/b2-bayview-phone-after.png`. An undo edge case can still strand a request in Waiting (new minor n1) |
| **M1** Figures by finding type | **Fixed** | At load: Flagged for review $3,502.00 (4), Payments to verify $2,703.00 (2), Prevention $96.80 (2), Ready to request $4,060.00, Outstanding $4,115.00, Returned $3,400.00. All match my recomputation by track and status. No screen adds figures together (see below) |
| **M2** Screens disagree after actions | **Fixed** | `logs/b2.log`; `evidence/m2-home-after-all.png` |
| **M3** Send commits before the window ends | **Fixed** (but see N2) | `logs/m3.log`: 0 fails. `evidence/m3-send-window.png` |
| **M4** No D2 Recoveries tabs | **Fixed** | Ready to request · Approved · With vendor (With vendor + Partly returned) · Returned · Closed. Each tab's count equals its rows and its footer (`logs/m456.log`) |
| **M5** Findings rows not reachable by keyboard | **Fixed** | All 8 rows are reached after the toolbar and show a visible ring. Enter opens the drawer, and Esc returns focus to the row (`logs/m456.log`) |
| **M6** Dark mode unreachable | **Fixed** | See below. `evidence/m6-dark-home.png`, `m6-dark-drawer.png`, `m6-dark-ask.png`, `m6-appearance-dark-settings.png` |
| m1 "supplier" | Fixed | Zero hits in the rendered text of 71 routes (`logs/routes.log`) |
| m2 Attachments shown as chips, wrong body | Fixed | "Attached: ACH payment Nov 3, check 1044, invoice HD-20931" in plain text, and the body says "Both payments and the invoice are attached" (`evidence/phone-harbor-390.png`) |
| m3 Weekend dates | Fixed | A scan of every date in `data/*.ts` finds no weekend payment or send. The Sierra follow-up is now Mon Nov 16 |
| m4 Average bill | Fixed | Now computed net of the finding (`sample.ts:119`), with an assert |
| m5 Northwind date and wording | Fixed | Nov 5; "about every two weeks" |
| m6 "Starts with the largest" | Fixed | Now "Starts with recoverable findings" |
| m7 Home description | Fixed | Generated from the counted findings ("1 possible duplicate · 2 discounts not taken") |
| m8 Chart label | Fixed | "Paid each month"; the average bill moved into the reading |
| m9 `--ink-4` used as text | **Partly** | The band Search label is now 4.98:1. "Not in QuickBooks" in the proof table is still `.ink4` at 2.77:1 (`ProofComparison.tsx:31`; `evidence/m9-not-in-ink4.png`) |
| m10 Geist Mono only from Google | Fixed | See below |
| m11 D5 tier names on Risk findings | **Partly** | Risk now says "Before paying again". Prevention findings still say "Quick check", a D5 tier name (`FindingDetail.tsx` falls back to `quickCheck.tier`) |
| m12 Two "of 3" counts | Fixed | "What Reclaim checked: 3 of 3" beside "Quick check 2 of 3 confirmed" |
| m13 Direct link to a Needs info finding | Fixed | `#/findings/f-sc-unusual` shows "1 of 1 · Needs info" |
| m14 "check Check 1044" | Fixed | |
| m15 Inert chevrons | Fixed | `GroupHeader` has no chevron |
| m16 ⌘Z undoes silently | Fixed | After a "Run checks" toast replaced the decision toast, ⌘Z shows "Undid: Pacific Produce Co. dismissed" |
| m17 Sierra $6,800 listed under Findings | Fixed | ⌘K lists it only under Recoveries |
| m18 Repeated status in To review | Fixed | The To review header has no Status column |
| m19 "matched" | Not fixed (founder, Q5) | Unchanged. `settings.ts:78` adds "Returned also needs a matched bank record", which contradicts D2: Returned is recorded by the customer |
| m20 Home stage line | Not fixed (founder, Q4) | Unchanged |

### B1 in detail

I tested Pacific Produce duplicate (Quick check, 2 of 3), Northwind (Standard, 3 of 5), both discounts (Quick check, 2 of 3) and the Sierra unusual amount (Full, 4 of 6, in Needs info). For each one:

- **At load:**
  - Confirm is an outline button and disabled.
  - The bar says "2 of 3 confirmed. Finish the checks to confirm."
- **While locked:**
  - A forced mouse click on Confirm changes nothing.
  - C changes nothing and shows a toast naming exactly what is left, for example "Still to confirm: No refund arrived outside QuickBooks".
  - With one item left, it stays locked.
- **Once every box is ticked:** Confirm turns green.
- **Unticking a pre-filled item** locks it again.
- **After confirming,** the finding appears in Recoveries as Ready to request.
- **J then C** on the list (no drawer open) is gated, and so is C on the full page.

The locked state is understandable. One weakness: the unticked item is often below the drawer's fold and the bar does not name it. Only the C toast does.

### B2 and M2 in detail

The flow:
1. Confirm Pacific Produce in the session.
2. Draft and "Ask Marco" for Bayview and Pacific.
3. Approvals shows Waiting 3 and the nav shows 3.
4. Approve Harbor, Bayview and Pacific on the phone page.

| After approving | Home Ready to request | Home Outstanding |
|---|---|---|
| Harbor | $2,640.00 | $7,715.00 |
| Bayview | $2,180.00 | $8,175.00 |
| Pacific | $0.00 | $10,355.00 (= 4,115 + 3,600 + 460 + 2,180) |

After each approval:
- The request leaves Waiting.
- Revisiting the phone page shows one sentence and no buttons, both inside the window and after it.
- Recoveries shows the request under Approved, then under With vendor (5) after the window.
- Approvals ends at Waiting 0 with no nav count.
- Each recovery page ends at "With vendor · Request sent today", with one email in its thread.
- ⌘K lists the confirmed Pacific duplicate under Recoveries.

The reject path (`logs/reject.log`) also clears Waiting and the nav count, and lists the request as "Rejected by Marco".

### M3 in detail

- **During the window** of the Coastline follow-up:
  - The status reads "Follow-up sending 10:41 AM".
  - The activity line says "sending".
  - The thread is unchanged.
  - The list row reads "Follow-up sending".
  - Home is unchanged.
- **After the window:** I navigated to Home and waited 31 s. The thread went to 2 messages, the activity says "sent by Dana", and the nav count went from 2 to 1.
- **Undo at 5 s:** the full state is identical to before Send, both immediately and 31 s later.
- **Approvals:** during the window the recovery shows "Approved · Sending", and Approvals says "It is sending … at 10:41 AM", not "went out".

### M1: no figures added together

- No code adds D2 figures together. The only reads of `figures[...]` are single figures on Home and in Settings.
- The rendered text has no totals.

### M6 in detail

- **Settings:** the OS dark setting applies with nothing chosen. Appearance → Dark on a light OS, and Light on a dark OS, both apply and survive a reload.
- **Dark contrast:**

| Element | Contrast |
|---|---|
| `--ink-3` on the canvas | 5.92:1 |
| `--ink-3` on the sidebar | 6.12:1 |
| `--ink-3` on sunken fills | 5.49:1 |
| Dashed mark (`#8a918c` on `#0e100f`) | 5.92:1 |
| Band Search label | 5.49:1 |
| Returned green | 9.46:1 |
| Risk ink on its fill | 8.67:1 |

- **Focus ring:** the dark ring has a canvas-coloured gap, not a white one.

### m10 in detail

Requests to fonts.googleapis.com and fonts.gstatic.com were route-aborted. The page never requested either host; it loaded `/fonts/geist-mono.woff2` locally.

- The `.txn` column computes to `"Geist Mono", ui-monospace, monospace`.
- `document.fonts.check('12px "Geist Mono"')` is `true`.
- **Glyph advance:** "18-4410-2291" renders 86.41 px wide. That matches Geist Mono's 0.6 em × 12 characters × 12 px = 86.40 px. The fallback stack would render it 79.17 px wide.
- Evidence: `evidence/m10-mono-offline.png`.
- The README still says Geist Mono loads from Google Fonts (new minor n11).

---

## New problems

### Majors

**N1. C does nothing right after you tick the last proof item.**
- **What happens:**
  1. Tick the last box with the mouse or with Space.
  2. Focus stays on the checkbox.
  3. Press C: nothing happens and no message appears.
- **Cause:** `isTyping()` in `store.ts` treats every `INPUT`, checkboxes included, as text entry, so it swallows J/K/C/I/D.
- **Why it matters:** this is the natural path the B1 gate creates ("tick, then C"). The keyboard-only path (Space, then C) fails the same way, in the drawer and on the full page.
- **Evidence:** `logs/b1b.log`, `logs/regress.log` (last check), `evidence/b1-c-after-tick-ignored.png`: the green Confirm is live, the focus ring is on the box, and the status is unchanged.
- **Fix:** exclude `type=checkbox|radio` in `isTyping`. This is a one-line change.

**N2. The draft stays live during the 30-second send window.**
- **What happens:** while "Sending … in 29 s" counts down, the draft still shows a green Send, Edit and Discard (`evidence/m3-send-window.png`).
  - **Discard inside the window:** the follow-up is still sent. The activity log reads "Dana discarded the follow-up" directly above "sent by Dana" (`evidence/m3-discard-then-sent.png`).
  - **Edit inside the window:** the edit is silently dropped, and the original text is sent.
  - **Send twice:** one email goes out, but an orphan "sending 10:41 AM" line stays in the activity log for good.
- **Evidence:** `logs/m3b.log`.
- **Why it matters:** an email the user discarded reaches the vendor. That breaks D8 and D11's promise that nothing goes out without the person's intent.
- **Fix:** hide or lock the draft while `pending[id]` exists, showing only the toast's Undo. Alternatively, have Discard and Edit cancel the pending send. Files: `screens/RecoveryPage.tsx` (`NextAction`) and `screens/recoveryStore.ts`.

### Minors

| # | Problem | Evidence |
|---|---|---|
| n1 | **Undo of "Sent to Marco" still works after Marco has decided.** The toast survives a visit to Marco's page, because the toast remounts and its 7 s timer restarts. Undo after approval leaves "Approved · Sending" next to an open "Ask Marco to approve" draft. Asking again strands Bayview in Approvals Waiting (nav 2) for good, although the request was sent: B2's symptom through another path. Fix: refuse the ask's undo once the approval is no longer `waiting` | `logs/edge-undo-ask.log`, `logs/edge3.log`, `evidence/edge-undo-ask-window.png`, `evidence/edge-reask-stuck-waiting.png` |
| n2 | The "Still to confirm: X" toast stays up after X is ticked and Confirm is green | `evidence/b1-stale-toast.png` |
| n3 | During the send window, Approved rows are grouped under "Waiting on Marco", although he has already approved. Home's Outstanding line says "With … Harbor Dairy", which reads as with the vendor | `evidence/b2-recoveries-approved-window.png`, `logs/b2.log` |
| n4 | If Marco leaves his phone page inside the window, he loses Undo. The revisit shows "It is sending at 10:41 AM" with no buttons | `logs/b2.log` |
| n5 | "would have saved $72.00" and "would have saved $24.80" on the two Prevention findings. D2 bans "saved". This was missed in the first review | `sample.ts:483, 509`; `logs/routes.log` |
| n6 | The drawer's proof table clips "43 of 44 attached" to "attachec" at the right edge (Sierra unusual amount) | `evidence/m9-not-in-ink4.png` |
| n7 | **Reject leads nowhere.** Harbor counts as "Your turn" (sidebar Recoveries 3), but its page offers no action: no redraft, no close. It also reads "Harbor Dairy Co.." with two periods | `logs/reject.log`, `evidence/reject-harbor-dead-end.png` |
| n8 | **The Full tier's "Written note on what was checked and where" is a tick box, not a note** (D5: "a written note") | `sample.ts:394, 428` |
| n9 | **Ask's answers are pre-written,** so "What is waiting on someone else?" still says Harbor and Bayview are Ready to request after they are approved | `ask-extra.ts:75–76` |
| n10 | **Home's "Waiting" list hard-codes Coastline.** A recovery that is Dana's turn (Bayview, or one confirmed in the session) never appears there, although the sidebar counts it | `Home.tsx` |
| n11 | **The README's m10 note is stale:** it says Geist Mono still loads from Google Fonts | `07-reclaim-v3/README.md` |

---

## Regression sweep

| Check | Result |
|---|---|
| J/K, I (advance, stays in queue), D → 1–4, rows stay put, toast Undo, ⌘Z | Pass (`logs/regress.log`) |
| Drawer → full page keeps "2 of 8 · To review"; Esc → drawer; Esc → closed | Pass |
| ⌘K and `/` open with focus in the input; Esc closes each | Pass |
| Ask Apply filter → `#/payments?vendor=sierra&min=5000`, two chips, 3 rows | Pass (`evidence/regress-apply-filter-payments.png`) |
| Phone at 390×844: no horizontal scroll, Approve pinned at y 712–756, 44 px | Pass (`evidence/phone-harbor-390.png`) |
| Console errors on 71 routes and every flow | None |
| `tsc --noEmit` | Clean |

## The 13 experiences

| # | Experience | First review | Now | Why |
|---|---|---|---|---|
| 1 | Shell and navigation | Pass with fixes | **Pass** | Dark mode is reachable; Search is 4.98:1 |
| 2 | Home | Pass with fixes | **Pass** | Figures are right and live (n3, n10 minor) |
| 3 | Findings table | Pass with fixes | **Pass** | Rows are reachable by keyboard; tabs and counts agree |
| 4 | Finding drawer and full page | Fail | **Pass with fixes** | B1 is fixed; N1 must be fixed |
| 5 | Recovery workspace | Pass with fixes | **Pass with fixes** | M3 is fixed; N2 must be fixed |
| 6 | Approval inbox and phone approval | Fail | **Pass** | All three paths and the reject path are clean (n1, n4, n7 minor) |
| 7 | Payment records | Pass | **Pass** | Geist Mono now works offline |
| 8 | Vendor list, preview and profile | Pass with fixes | **Pass** | m1, m4 and m8 fixed |
| 9 | Spending analytics | Pass with fixes | **Pass** | m8 fixed |
| 10 | Proactive insights | Pass with fixes | **Pass** | "largest vendor" |
| 11 | Docked Ask panel | Pass | **Pass** | Pre-written answers (n9) |
| 12 | Full Ask workspace | Pass | **Pass** | |
| 13 | Settings | Pass | **Pass** | Appearance added. The "matched bank record" line belongs with m19 |

**11 of 13 pass outright. The other 2 pass once N1 and N2 are fixed.**

## Still for the founder

These are unchanged and recorded in the README:
- **Q2:** whether a Needs info finding counts in Flagged for review.
- **Q4 / m20:** the stage line on Home.
- **Q5 / m19:** "matched".
- **Q7:** recording a finding before its proof is complete.
- **Q8:** true-black dark mode.

The first review's identity verdict also stands, and I did not re-judge it here: V3 reads as Mercury plus Linear, not yet as Reclaim.
