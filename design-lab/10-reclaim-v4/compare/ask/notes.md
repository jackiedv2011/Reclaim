# #/ask vs ai-products/perplexity/05 (builder E)

Evidence: `v4.png` (`#/ask?t=q-sierra-november`, 1512×949 at 1.2698), `side-by-side.png`. Taken after builder A's `shell.css` change.

## Copied
- The token block from `04-coded-recreations/perplexity-05-answer` (Geist 380/470 standing in for FK Grotesk, body 16/26, UI 14/20, IBM Plex Mono 10/20 citations, warm canvas `#f9f9f7`, rules `#e9e9e7` / `#e1dfdb`, inverse `#29251f`). It is scoped under `.v4-ask`.
- The 56 header: back arrow, a 14/470 title, the tan topic badge (Reclaim: the verdict word, or the stage, such as "Answered" or "Needs your input"), a 36×32 bordered square button (copy answer) and the dark button (Perplexity's "Share" slot carries "New question").
- The answer column is 710 wide, centred on the thread axis. Paragraphs are spaced 16 between topics and 8 inside one. Each record chip (EvidenceChip) is a mono citation pill (`#ebe9e3`, r4, 20 high, vertical-align 2).
- The action row has the task icon at the left, and at the right the favicon stack with "N sources", then thumbs up and down. It is outdented so the icon edges meet the text edges.
- The composer is 720 wide, raised `#fdfbf9`, r14, with the measured shadow. The mode chip (bordered) carries the data source and the grey model chip carries "Reads only. You send." The round send button darkens when there is text.
- The rail is 334 wide and starts 32 below the header, with 46 px cards (label, value, chevron 9 from the value). Reclaim's cards are "Sources N" and "Questions N", and each one opens its list.
- Reclaim states kept: plan, running (steps tick at 700 ms), failed with Try again, needs input (radio choices), done, and the email draft with Send / Edit / Discard plus send-with-undo. Objects use a rail-style card. Primary actions use the dark button and secondary ones the bordered button.

## Not copied, and why
- Perplexity's own sidebar, because the V4 shell (Mercury) stands there and the 63 px Mercury band sits above the Perplexity header. The page therefore starts 63 px lower, and its left edge is the shell's 216 sidebar instead of 200.
- The branch, ⋯ and "+" attach controls, because Reclaim has no such features.
- The "Related" list under the answer is Perplexity's related-questions pattern from its other screens, not visible in 05.
- The guarantee sentence under the composer (12 px, centred) is Reclaim's, not Perplexity's.

## Remaining differences (honest)
- The thread starts at its top (meta line, 24 px question, work line), while the reference is scrolled mid-answer. The reference's h3 sub-headings and bullet lists have no counterpart in Reclaim's answers, so the prose looks plainer.
- The guarantee line under the composer adds about 40 px, and the composer sits higher than the reference's 16 px dock.
- The rail cards are collapsed, as in the reference. Before this change the sources were listed openly, so they now take one click.

## Fix round 2 (review/others-review.md)
- The composer docks 16 px from the bottom. Perplexity's fade (28 px, canvas #f9f9f7 to transparent) sits above it, and the thread has 32 px bottom padding, so Related no longer meets a hard edge.
- The guarantee line under the composer is gone. Its text is in the "Reads only. You send." chip's tooltip and in the empty state (#/ask?t=new).
- The answer is laid out as Perplexity's is: the lead as the first paragraph, then a 15/600 sub-heading for each topic ("The unusual bill", "The repeat payment", "November without them"), then bullets that each end in their record pill. This happens in render code only (`HEADS` in Ask.tsx, facts split on "; "). src/data/ask-extra.ts is unchanged.
- This supersedes remaining differences 1 and 2 above.

### Remaining differences after round 2
- The thread opens at its top, while the reference is scrolled mid-answer, so no line aligns one to one.
- The favicon stack is still neutral greys (vendor colours were optional and not done).
- The Mercury band (63) stays above the Perplexity header, so the page starts lower than the reference.
