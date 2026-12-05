# Builds the evidence for the two Phase 2 correction sections: Payments list (components) and docked AI panel (ai-layer), with tools/sidebyside.py. Run from design-lab/.
import sys; sys.path.insert(0, 'tools')
from sidebyside import build
M = '01-reference-library/mercury/'; S = '01-reference-library/stripe/'; A = '01-reference-library/attio/'; N = '01-reference-library/notion/'
C = '02-design-studies/evidence/components/'; AI = '02-design-studies/evidence/ai/'
build({'title': 'Payments list 1: Mercury ledgers (Mobbin, 1.333 img px per CSS px)', 'height': 600, 'panels': [
  {'img': M + '01-transactions-table-banking-ai-category.jpg', 'box': [280, 160, 1919, 1199], 'title': 'Mercury Banking transactions',
   'marks': [{'box': [1600, 170, 1880, 212], 'text': 'group / sort / columns / export'}, {'box': [290, 236, 870, 310], 'text': 'summary strip'}, {'box': [290, 379, 1919, 442], 'text': 'row 47.6 (63.5 img)'}],
   'notes': ['M: header 39, rows 47.6 CSS (rules every 63.5 img over 12 rows); 13 rows visible at 900', 'Amount right-aligned beside To/From, raised cents, failed = struck through + Failed tag', 'Net change / Money in / Money out above the table: one figure each, labelled']},
  {'img': M + '03-books-transactions-drawer.jpg', 'box': [300, 570, 1160, 1199], 'title': 'Mercury Books grid (accountant mode)',
   'marks': [{'box': [312, 643, 360, 1190], 'text': 'row numbers'}, {'box': [960, 645, 1105, 685], 'text': 'sortable'}],
   'notes': ['M: rows 34.1-34.5 CSS (45.5-46 img over 10 rows), selected row tinted', 'Numbered rows, ISO dates, amounts without $, sort arrows in every header, row chevron opens the panel']}]},
  C + 'payments-1-mercury.png')
build({'title': 'Payments list 2: Stripe ledger and column settings (Mobbin, 1.333)', 'height': 560, 'panels': [
  {'img': S + '12-all-activity-ledger-table.jpg', 'box': [340, 140, 1880, 1030], 'title': 'Stripe All activity (balance ledger)',
   'marks': [{'box': [355, 215, 960, 248], 'text': 'add-filter chips'}, {'box': [355, 310, 1880, 357], 'text': 'one line 34.1'}, {'box': [355, 357, 1880, 427], 'text': 'wrapped 53.4'}, {'box': [350, 995, 440, 1025], 'text': 'count footer'}],
   'notes': ['M: header 34.1, one-line rows 33.8-34.5 CSS, rows that wrap 53.2-53.6 (row height follows content)', 'Amount / Fees / Total first, right-aligned; machine IDs in mono at the right; footer is a bare count "12 items"']},
  {'img': S + '32-payments-edit-columns-menu.jpg', 'box': [1100, 260, 1880, 700], 'title': 'Stripe Payments: Edit columns',
   'marks': [{'box': [1552, 318, 1866, 380], 'text': 'fixed column'}, {'box': [1552, 400, 1866, 690], 'text': 'active columns, drag to order'}],
   'notes': ['M: rows 34.5-34.9 CSS on this payments table (Stripe 09, the same Payments list in another capture, uses 42)', 'Menu ~238 CSS wide; Amount is fixed, others toggle with a checkbox and reorder by a drag handle']}]},
  C + 'payments-2-stripe.png')
build({'title': 'Payments list 3: grouping and the pager line', 'height': 300, 'panels': [
  {'img': M + '05-transactions-grouped-by-merchant.jpg', 'box': [280, 230, 1919, 600], 'title': 'Mercury transactions grouped by merchant',
   'marks': [{'box': [295, 340, 1919, 400], 'text': 'group row 48'}, {'box': [295, 545, 645, 585], 'text': 'count + pager'}],
   'notes': ['M: group rows 46.5-48 CSS: same pitch as transaction rows; count, money in, money out per group', 'Footer "1-8 of 8 Groups · 4 Transactions ‹ ›": count and pager on one line, left-aligned under the table']}]},
  C + 'payments-3-grouping.png')
build({'title': 'Docked AI panels at 1440: Attio, Notion, Stripe (docked) vs Mercury (floating)', 'height': 640, 'panels': [
  {'img': A + '27-workflow-built-by-ask-attio.jpg', 'box': [900, 0, 1920, 1199], 'title': 'Attio: Ask Attio beside a workflow',
   'marks': [{'box': [1463, 0, 1919, 62], 'text': 'header 46'}, {'box': [1477, 1045, 1906, 1192], 'text': 'composer 110'}, {'box': [955, 148, 1122, 190], 'text': 'normal publish control'}],
   'notes': ['M: panel 343 CSS (23.8%), full height, 1 px rule; text inset 19; composer 322 x 110 with a context chip', 'Output lands in the object: "This workflow has unpublished changes · Publish changes"']},
  {'img': N + '16-ai-panel-critique-suggested-revision.jpg', 'box': [1100, 0, 1920, 1199], 'title': 'Notion AI panel beside the page',
   'marks': [{'box': [1482, 1056, 1900, 1180], 'text': 'composer 93'}],
   'notes': ['M: panel 343 CSS (23.8%); text inset 19.5; composer 314 x 93', 'Proposal shown as a left-ruled block; the page is untouched until the person applies it']},
  {'img': S + '25-stripe-assistant-panel-payments-analytics.jpg', 'box': [1100, 0, 1920, 1199], 'title': 'Stripe Assistant (counter-example)',
   'marks': [{'box': [1495, 150, 1905, 940], 'text': 'answer in a grey bubble'}],
   'notes': ['M: panel 328.5 CSS (22.8%); header 47; composer 299 x 85.5; disclaimer under the input', 'Answer boxed in grey reads as a support widget']},
  {'img': M + '18-home-ai-assistant-conversation.jpg', 'box': [1100, 0, 1920, 1199], 'title': 'Mercury: floating chat',
   'marks': [{'box': [1345, 552, 1885, 1170], 'text': 'floating 405 x 464'}],
   'notes': ['M: 405 x 464 CSS card, 26 from the right edge; covers the Accounts card it sits on', 'Composer one row, 46 high']}]},
  AI + 'docked-panels.png')
