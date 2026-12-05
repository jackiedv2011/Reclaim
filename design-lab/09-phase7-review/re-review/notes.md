# Re-review working notes (save as I go)

- Server: port 5548.
- tokens.css 06 == 07 copy (diff identical). index.html: no Google Fonts link. public/fonts has geist-mono.woff2 (71212 B).
- README still says Geist Mono loads from Google Fonts (stale after orchestrator's m10 fix) -> doc minor.

## B1 (logs/b1.log, b1b.log)
- All 5 recoverable findings (pp-dup QC 2/3, nl-dup Std 3/5, pp-disc QC 2/3, sc-disc QC 2/3, sc-unusual Full 4/6) locked at load: outline, disabled, "N of M confirmed. Finish the checks to confirm." Forced mouse click: nothing. C: nothing + toast "Still to confirm: <items>". One left: still locked. All ticked: green. Untick prefilled: locks again. Mouse Confirm after tick: works, appears in Recoveries Ready to request. List-level J+C and full page C: gated.
- NEW: C right after ticking with mouse (focus on checkbox INPUT) is silently ignored — isTyping() treats any INPUT incl. checkbox as typing (store.ts). Keyboard-only Space+C also fails. Must click away first. Evidence b1-c-after-tick-ignored.png.
- NEW minor: "Still to confirm: X" toast stays after X is ticked while Confirm is green (b1-stale-toast.png).
- Full tier "Written note on what was checked and where" is a tick box, not a note (D5 says written note). minor.
- Prevention findings still labelled "Quick check" (D5 tier name) -> m11 partly.

## B2/M2/M3 approvals (logs/b2.log): 0 FAILS
- Harbor, Bayview, Pacific (confirmed in session) drafted->asked->approved on phone. During window: phone "Approved. Sending in 30 s Undo"; revisit = sentence, no buttons; recovery page "Approved · Sending 10:41 AM", activity "sending", thread 0; Recoveries Approved tab; Decided "It is sending ... at"; Home Outstanding 7,715 -> 8,175 -> 10,355, Ready 2,640 -> 2,180 -> 0. After 31 s on Home: all With vendor, sent, thread 1, Approvals Waiting 0, nav 0, With vendor 5.
- minor: Approved rows in window grouped under "Waiting on Marco" (Marco already approved). b2-recoveries-approved-window.png
- minor: Home Outstanding line "With Sierra, Harbor Dairy..." during window for Approved-not-sent.
- minor: Marco loses Undo if he leaves the phone page in the window.
- NEW (edge, logs/edge-undo-ask.log, edge3.log): "Sent to Marco for approval · Undo" toast survives the phone visit (toast remounts, 7 s timer restarts). Undo after Marco approved -> page shows Approved·Sending AND an open "Ask Marco to approve" draft (edge-undo-ask-window.png). Asking again -> after commit Bayview With vendor but stuck in Approvals Waiting 2, nav 2 forever (edge-reask-stuck-waiting.png). B2 symptom via undo path.

## M3 (logs/m3.log 0 fails; m3b.log 2 fails)
- Send Coastline follow-up: window -> status "With vendor · Follow-up sending 10:41 AM", activity "sending", thread unchanged, list row "Follow-up sending", nav unchanged. Left page to Home, 31 s later committed (thread 2, "sent by Dana", nav Recoveries 2->1). Undo at 5 s: full state identical right away and 31 s later.
- NEW MAJOR: during the window the draft stays open with live Send/Edit/Discard (m3-send-window.png). Discard in window -> email still sent, log "Dana discarded..." above "sent by Dana" (m3-discard-then-sent.png). Edit in window -> silently dropped, old text sent. Send twice -> one email but orphan "sending" line forever (m3-double-send.png).

## M1 figures at load (probe0): Flagged 3,502.00 (4) ; Payments to verify 2,703.00 (2) ; Prevention 96.80 (2); Ready 4,060.00; Outstanding 4,115.00; Returned 3,400.00. All = my recompute by track+status. No code sums figures (grep figures[ ). Ask answer text static (ask-extra.ts:75-76 "both are Outstanding, $4,115.00", "Harbor... Ready to request") -> stale after actions (minor).
## M4 (m456.log) tabs Ready 2 / Approved / With vendor 2 (With vendor + Partly returned) / Returned / Closed; count=rows=footer each.
## M5 Tab reaches all 8 rows after toolbar; ring visible; Enter opens f-nl-dup; Esc returns focus to row.
## M6 OS dark works; Appearance Dark/Light override both ways + survive reload. Dark ink-3 5.92 canvas / 6.12 sidebar / 5.49 sunken; dashed 5.92; band Search 5.49; ink-4 3.24. Shots m6-dark-*.png, m6-appearance-dark-settings.png (opened home, drawer, ask, appearance).
## m10 (m10.log) Google never requested; local /fonts/geist-mono.woff2 loaded; .txn computed "Geist Mono"; fonts.check true; rendered id 86.41 = 0.6em*12*12 (86.40) vs fallback 79.17. PASS.

## routes.log: 71 routes, 0 console/page errors. m8 PASS, m13 PASS, m17 PASS, m18 PASS, m14 PASS, phone 390 PASS (Approve 712-756, 44px, no h-scroll).
- NEW minor (missed by review 1): "would have saved $72.00/$24.80" on prevention findings (sample.ts:483, 509) — D2 bans "saved".
- m9 PARTLY: band Search 4.98 OK; "Not in QuickBooks" proof value still .ink4 2.77:1 (ProofComparison.tsx:31). m9-not-in-ink4.png
- NEW minor: drawer proof table clips "43 of 44 attached" -> "attachec" at right edge (m9-not-in-ink4.png).
- m3 weekend: no weekend dates on payments/sends in data (node scan). m4 averageBill computed net of paidExtra (sample.ts:119, assert). m5 Nov 5 + "about every two weeks". m19 unchanged (+ settings.ts:78 "Returned also needs a matched bank record" contradicts D2).
