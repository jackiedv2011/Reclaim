# Amendments after the independent critique (2026-12-03)

These override `principles.md`, `tokens.md` and `components.md` wherever they conflict. The orchestrator checked each one against the settled decisions in `docs/redesign-audit/decisions/`. Builders apply them; tokens change in `tokens.css` (with the reason in `tokens.md`) and are re-copied.

## Corrections to the settled decisions (not founder questions)

1. **D9 says green means "primary action and money proven back".** Returned money (the Returned step, its figure and its dot, and "Returned" totals) uses the ink green `#00803a` as text or a mark, never as a fill. Status words stay non-green. Founder question 3 is withdrawn.
2. **D2 tracks** (D1-D2 decision doc, line 121 on):
   - **Recoverable:** duplicate payment, possible duplicate, overpayment, unusual amount, and discount not taken (the company setting "Request unclaimed discounts" is on by default).
   - **Risk:** bank details changed, invoice number shared.
   - **Prevention:** discount window missed.
   - The sample's 9 findings therefore group **Recoverable 5 · Risk 2 · Prevention 2**. The critique's 4/3/2 was wrong: unusual amount is Recoverable.
3. **D2 Findings tabs:** To review · Needs info · Risk · Prevention · Dismissed · All. There is no "Confirmed" tab. A recoverable finding moves to Recoveries once it reaches Ready to request. Risk and Prevention use Needs review → Investigating → Resolved, or Dismissed.
4. **Status counts must agree with the rows.** A row showing Needs info is not counted in To review.
5. **Recovery status is always shown,** using D2's words. The Sierra recovery is **Partly returned**.
6. **D5:** if duplicate payments are set to Standard, no screen may show Quick check on a duplicate. Either make the sample company's setting allow Quick check for duplicates under $10,000 (the D5 default) or change the screens. Use the D5 default.
7. **Record numbering:** each vendor has one invoice-number pattern (Sierra INV-33xx). A recovery's draft goes to that recovery's vendor. A draft that says "attached" lists its attachments.

## Design changes adopted

8. **Record chips name one real record only:** an invoice, payment, check or bill. At most one per sentence, never alone on a line. Labels like "Nov payments", "Unusual amount", "Net 10 terms" or "44 bills" are plain text or links, not chips.
9. **No smuggled boxes or repeated figures:**
   - On the vendor page, the three-figure row becomes one sentence, or a single figure plus the reading.
   - On the recovery page, show each money figure once: the step line carries the amounts, and the headline says only what's returned and the status.
   - Drop the "Risk" tag on rows inside the Risk group.
   - Key hints are plain grey text after the label, not boxed.
   - Settings groups lose their outer border: rows separated by rules, with the group title above.
   - The email draft is one object with a dashed border until edited or sent, and no extra rules inside.
10. **Dashed "not yet confirmed" mark:**
    - Use the next darker grey, which must reach at least 3:1 (the critique measured 5.47:1).
    - Show it only where confirmed and unconfirmed items appear together (the drawer, a vendor reading, Ask proposals). On a list where every row is unconfirmed, use no mark; the list header says "Reclaim's check".
11. **Ask Reclaim:** the user's question is left-aligned like the answer: the question in ink, then the answer below it. No chat bubbles, no right alignment.
12. **Rewrite Ask's Sierra November answer.** It must count both the $9,950 bill (an unusual-amount finding) and the $6,800 duplicate payment (the open recovery). Without both, November is a normal month. Check the arithmetic against `sample.ts`.

## Identity: carried to Phase 7 as a known weakness and a founder question

13. The critique says V3's structure beats V2, but its identity does not yet: without the green and the mark, Findings reads as Mercury plus Attio. Mitigations in the preview:
    - green for money proven back (item 1);
    - the two-payment proof ledger as a signature object;
    - a small custom icon set for the seven nav items, drawn to the token stroke and replacing stock arrows like Recoveries' refresh glyph.

    A real brand mark and illustration are founder and brand work, flagged in Phase 7.

## Token-source fixes

14. Re-source or re-justify the values the critique traced badly:
    - 28 title (cited to a drawer amount);
    - 48 band;
    - the sidebar grey (an average of two references, which the lab forbids);
    - the 40, 16/24 and 56 values (taken from Ramp, which contributes ratios only).

    Where no reference supports a value, keep it as a stated Reclaim choice with its reason rather than a false citation.
