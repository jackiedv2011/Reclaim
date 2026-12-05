# #/vendors vs mercury/01-transactions-table-banking-ai-category (table system)

Evidence: `v4.png` (`#/vendors`, 1512×945 @1.2698), `v4-preview.png` (`#/vendors?open=sierra`, the preview in the Mercury 03 panel; see `../payments/notes.md`), `side-by-side.png`. Screenshots were taken after builder A's `shell.css` changed to Mercury 24 values.

## What was copied
- The mercury-01-table token block and grid, unchanged where Reclaim's content allows:
  - head padding 27 / 24 / 19;
  - 25 px title (DM Sans 400) with the grey pill on the right (Mercury's "Match receipts", here "Open in QuickBooks");
  - 32 px chips with a bookmark-icon first chip and its caret, a 1 px divider, a Filters chip and toggle chips, then the three icon tools and "Export all" on the right;
  - the 75 px summary strip (label 14, figure 20, gap 47);
  - a 41 px header (12 px, header text 3 px above centre) and 50 px rows.
- **Columns:** Mercury's track list, `21 18 20 94 28 18 | 268 110 | 34 175 186 208 1fr`. The name/amount pair is 268 + 110 instead of 298 + 80, because Reclaim's figures ("$95,342.50") are wider. That keeps the **amount's right edge on Mercury's 577 px line**, and Account, Method and Category start on Mercury's x. Checked on `side-by-side.png`: amount right edge 488 vs 490, Account 517 vs 517 and Category 822 vs 822 (half-scale px, relative to the main column).
- **Rows:** the 18 px checkbox, date (here last paid), the 28 px round logo (here the vendor monogram), the name with Mercury's pink "Failed" tag (here "Bank changed Nov 18"), raised cents at .73 em, account (here category), method (here payment count), the 208 × 40 category select in its AI-filled state with the sparkle (here what is open: findings and recoveries), and the round 32 px attachment button (here an arrow that opens the profile).
- The footer is Mercury 02's count with a 28 px chevron pager.

## What could not be copied, and why
- **Strip slots carry counts, not money:** vendors paid (61), with open items (8), bank details changed (1, in risk ink). Adding up spend would break D2/D12. Mercury's green "Money in" has no Reclaim equivalent here. Mercury's strip-collapse chevron was left out, because nothing here collapses.
- **Empty category selects:** Mercury shows empty select boxes on rows with no category. Reclaim has nothing to pick on a vendor, so rows with nothing open leave the cell blank.
- The Method column's redaction bars and transfer arrows have no vendor equivalent.
- When the preview panel is open, the list keeps Mercury's left columns and hides Account, Method and Category. The icon tools also hide so the toolbar fits.

## Remaining differences (honest)
1. **The band and shell.** The V4 shell is Mercury 24 (63 px band, 216 sidebar), not Mercury 01's old shell (48 px band, 220 sidebar). Everything sits 15 px lower and 4 px left. The structure lines up relative to the main column.
2. **Only 10 rows.** The preview holds 10 vendors, so the table ends at about 730 CSS with white space below, where the reference fills the window.
3. **Glyphs.** DM Sans vs Mercury's face, as in the Phase 4 recreation: narrower figures (no `tnum`) and smaller title caps. The monogram logos are a light blue-grey on every row. Mercury mixes dark brand logos, ring marks and monograms, so its rows read darker.

## Fix round 1 (after the independent review, VERBATIM)
- **Face:** DM Sans → Inter, refitted to mercury/01's ink widths:
  - cells and chips 14 +.02em ("Origin Financial" 104.0, implied 14.46);
  - header 12 −.02em ("To/From", "Account" and "Category" imply 11.5–11.8);
  - strip label 13 +.02em;
  - figure 19 with tnum ("$1,794.44" implies 19.0);
  - title 25 −.006em ("Transactions" 148.1, implied 24.7);
  - amounts with tnum and raised .73em cents.
- **Chips:** "Open items" and "Bank changed" are now 01's chip, with ink #1e1e2a text and a trailing caret. An active toggle fills and shows ×. The strip-collapse chevron was added on the right.
- **Open column:** the AI chips carry the trailing caret. Rows with nothing open show 01's empty 208×40 select with a caret, and the caret lines up with the filled ones.
- **Rows:** the page size is now 15 (`PAGE = 15`, `?page=`). **Not visible yet:** `src/data/sample.ts` holds only 10 vendor records (61 is the QuickBooks count in `company.source.vendors`), and I may not edit the data. Showing 15 rows needs 5 more vendors in `sample.ts`. Inventing them in my own files would leave Home, Insights and the ledger without them, so I did not. The table therefore still ends at about 730 CSS. That is the largest remaining difference.
- **Remaining:** the band offset, as before; Inter's letterforms; uniform light monogram logos against 01's mix of dark logos.
