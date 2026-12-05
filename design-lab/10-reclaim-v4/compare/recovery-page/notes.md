# #/recoveries/:id vs linear/19

Files: `v4.png` (r-coastline), `v4-draft.png` (scrolled to the draft), `v4-scrolled.png` (rail scrolled to Activity), `v4-harbor.png` (waiting on Marco), `v4-sierra.png` (partly returned: chart shows the returned step), `side-by-side.png`. 1512×945 @1.2698, shot after the shell change.

## Round 2 (after the independent review)
- **Progress card rebuilt in Linear 19's form** from the money steps: three legend counters (Requested amount, Returned amount in green or "—", Outstanding as a share of the request so no figure repeats), a step chart (grey scope step at the request date, indigo returned step with a gradient fill at the "matched" event, grid lines and diamonds at event dates, axis dates), and the People / Emails segmented toggle (Dana prepares, Marco approves, vendor contact pays back, with Linear's ring and "Next" on whoever's turn it is; Emails = sent count per sender).
- Each figure appears once: the description is now only the verdict sentence (the proof sentence repeated the amount) and the amount chip left the Properties row.
- **Activity** is Linear's list with 16 px icons (pulse for the latest, mail, comment, doc, person, alert).
- **Details card** at 12/17 with grey labels and 28 px rows.
- **Thread rows**: the snippet follows the sender's name directly, grey, time on the right.
- **Draft action bar** moved to the top of the draft card and sticks to the top, so it never covers the From line (measured: bar bottom above From top).
- Same inset canvas as the list (8 px frame, radius 12, ring).

## Copied
- Header crumbs, view-tab pills, doc column (tile, 23/28 title, 15/24 prose, Properties and Resources), the Latest update card with the health pill and the diamond milestone diff, the 389 px rail with white 10 px cards.

## Reclaim content in Linear's language
- Latest update = newest event; health pill = who acts next. Money steps = the milestone diff. Vendor thread = 40 px message rows. Draft = From/To/Subject rows, prose body, attachment chips, Linear buttons (indigo Send). Send keeps the 30 s undo; Edit, Discard, Nudge and Redraft work (Playwright flow).

## Remaining differences
- The scope line is a single step (a recovery has one requested amount), not Linear's gradual burn-up; with nothing returned (Coastline) the chart is just that step.
- Thread and draft continue below the update card; Linear 19 has nothing there, so their styling is a translation.
- The page sits under Mercury's band and sidebar.
