# #/vendors/:id vs attio/34-person-record-overview-highlights-prev-next

Evidence: `v4.png` (`#/vendors/sierra`, 1512×945 @1.2698, the reference's calibrated scale per `SCALES.md`), `side-by-side.png`. No Phase 4 recreation of Attio 34 exists. The measurements below are mine, taken from the JPEG (rules by luminance steps, type by ink width fitted against Inter in Chromium). Screenshots were taken after builder A's `shell.css` changed to Mercury 24 values.

## Measurements (M:, CSS px at 1.2698)
- Top bar 48 + 1 rule (rule at img 61.5). The left record column is 368 + 1 rule (img 356 → 824.5). Tabs bar 43 + 1 (rule at img 117.5).
- Name row centre 76 (bar + 28). Action buttons 30 high at y 104–134; their rule at 145. The wide button is 165 wide; square buttons are 30 on a 36 pitch.
- Record Details label centre 168. Field pitch 34 (img 256, 299, 342, 385, 428). The label column starts at 38 and the value column at 133.
- Highlights heading centre 127. Cards 268 × 85 in a 3 × 2 grid, 8 / 9 gaps, 20 px pane padding (img 851–1893). Card title at 17 below the card top, value at 49, sub at 67.
- Activity heading 42.5 below the cards. Item boxes have 31 px items with a 4 px inset, and 8 px between boxes. Section-to-section gap is 32–33.
- Type (Inter, fitted by width):
  - tabs 14 ("Overview" 61.4 vs Inter 14 = 62.2);
  - section headings 14/400;
  - card titles 12 ("Connection strength" 115.8 vs 12 = 114.8);
  - field labels 12 and field values 14;
  - record name 15/600 (77.2 vs 76.7);
  - "1 of 20 in …" 12 (207.1 vs 207.3).

## What was copied
- Attio's tokens and Inter (attio-27-ask-panel's `inter-latin-opsz-wght.woff2`, self-hosted), scoped under `.v4-a`.
- **Bar:** close ×, bordered ↑ ↓ squares, and "3 of 10 in Vendors, most paid first". On the right, Ask (Attio's "Ask Attio" → "Ask Reclaim", which docks Ask scoped to the vendor) and an open-as-panel button.
- **Left column:**
  - avatar and name, with an icon button where Attio has its pencil (here Open in QuickBooks);
  - the 165 px wide button (here "Ask about Sierra") and four square buttons (ledger, bills, findings, recoveries);
  - "Record Details ▾" with icon / label / value rows (name, category, terms, contact, email as an underlined blue link, vendor since, discount) and "View all values";
  - a second section in the Lists slot: "Bank account ▾", with "Open in QuickBooks" in Attio's "Add to list" slot.
- **Tabs:** icons and grey count boxes, a divider after Overview, and the active tab's 2 px dark underline.
- **Highlights:** six cards with a title, a right icon, a value and a sub-line. They are Paid this year, Last paid, Bank account (green dot, or red when changed), Average bill, Open findings and Recoveries, with the D2 figure name and green ink for returned money.
- **Activity:** Attio's two bordered boxes (the latest payment alone, in Attio's orange "soon" ink for its date, then the next three). Each item has a 16 px dark avatar, a bold subject, a grey verb, a bold object and a right-hand time. Items open the payment in the Mercury panel (`?pay=`).
- **Notes slot:** "Paid each month", the existing leak-focused `SpendChart` restyled as an Attio card (grey bars, red-tint flagged segments, the reading in a bordered box, dashed until reviewed).
- **Tasks slot:** open findings and recoveries as Attio task rows, with the status glyph in the checkbox slot and the verdict, status, amount and date on the right.

## What could not be copied, and why
- **Attio's own shell** (274 sidebar and its frame inset) is replaced by the V4 Mercury shell. The record therefore starts at x 216 / y 63 instead of x 280 / y 0.
- **Attio's Notes and Tasks "+" buttons** have no Reclaim action and are left out. Calls, Emails and Company have no vendor equivalent. The tabs are Reclaim's: Overview, Payments, Bills, Findings, Recoveries, Contacts.
- **The chart** has no Attio counterpart. It takes the Notes slot after Activity, so the Highlights → Activity sequence at the top of the page stays verbatim.

## Remaining differences (honest)
1. **The page is longer and heavier than Attio's.** The spend chart card (about 330 px with its reading) has no counterpart in the reference, so the lower half of the screen looks nothing like Attio's mostly empty Notes/Tasks area.
2. **Shell offset.** The record sits 63 px lower and 64 px further left than Attio's. Relative to its own frame, the bar, tabs, headings, cards, activity and field pitch line up within 1–2 px (side-by-side).
3. **Content density in the cards and rows.** Reclaim's values are longer: "INV-3341 · ACH", "$3,400.00 returned", and the activity sentences with amounts. So the cards and items read denser than Attio's two-word values. The left column's empty area below Bank account is shorter than Attio's, because the record has seven fields to Attio's five.

## Fix round 1 (after the second review, CLOSE)
- **Spend chart:** moved off Overview onto its own **Spend** tab (after Payments). The lower half of Overview is now Attio's Notes and Tasks sections:
  - **Notes:** the vendor's note (`v.note`, e.g. "Average bill up 18% since June") as a note row, with "Spend chart" in the action slot. A vendor without a note shows only Attio's empty "Notes 0" header.
  - **Tasks:** the open findings and recoveries as Attio task rows (status glyph in the checkbox slot; verdict, status, amount and date, or the recovery's next step, on the right). With none, only the "Tasks 0" header shows.
- **Duplicate Ask:** the record bar's Ask pill is removed (the band has one). The left column's "Ask about Sierra" stays in Compose email's slot.
- **Highlights cards:** padding-top 7, a 20 px title row, value 18/18 and sub 13/16, giving a title centre of 17, value 51 and sub 67, as in Attio. Measured on `side-by-side.png` (half-scale px from the card top): title 14 vs 14, value 43 vs 41, sub 57 vs 57.
- **Tab counts:** `font-style: normal` on `.a-tab .ct` and `.a-h .ct`.
- **Avatar:** a 24 px borderless #f1f1f2 circle with grey initials, per the review.
- **Remaining:**
  - The shell offset (63 down, 64 left).
  - Values denser than Attio's ("INV-3341 · ACH", activity rows with amounts).
  - Attio's "+" buttons on Notes and Tasks are omitted, because Reclaim has no add-note or add-task action.
  - The Spend tab itself is Reclaim's own content in Attio's card style, with no reference to compare against.
