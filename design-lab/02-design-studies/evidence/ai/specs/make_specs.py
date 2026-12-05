# Writes the crop specs for evidence/ai and evidence/interaction, then builds each with tools/sidebyside.py. Run from design-lab/.
import json, os, sys
sys.path.insert(0, 'tools')
from sidebyside import build
R = '01-reference-library/'; V = '02-design-studies/v2-renders/'
AI = '02-design-studies/evidence/ai/'; IX = '02-design-studies/evidence/interaction/'
def s(x): return [round(v * 1.44) for v in x]      # V2 desktop render: displayed 2000 px -> 2880 px
def r128(x): return [round(v * 1.28) for v in x]   # Ramp 2560-wide frames shown at 2000
specs = {
 AI + 'compare-verdict-record.png': {'title': 'Verdict on the record: V2 drawer vs Ramp bill review vs Linear triage', 'height': 520, 'panels': [
   {'img': V + 'v2-Findings.png', 'box': s([1460, 80, 1980, 730]), 'title': 'V2 Findings drawer', 'marks': [{'box': s([1476, 230, 1962, 286]), 'text': '12px grey glyph + 13px line'}],
    'notes': ['Verdict is one 13px sentence under the amount, same size as a fact row', 'Confirm / Dismiss are not pinned: at the 1000 px artboard height they sit at y 938, off this 900 px frame (at 100vh: 838-876, visible; see evidence/review/v2-fold-artboard-artefact.png). Longer content would push them off. No evidence chips; "Why" is a grey link', 'Quick check sits below, unrelated to the verdict']},
   {'img': R + 'ramp/30-ai-bill-review-recommended-queue.png', 'box': r128([340, 0, 1340, 1033]), 'title': 'Ramp: Review recommended', 'marks': [{'box': r128([395, 272, 1287, 486]), 'text': 'verdict = first section'}, {'box': r128([990, 960, 1290, 1017]), 'text': 'decision'}],
    'notes': ['Verdict is a heading (cap 1.47x body), sentence with $ and vendor, reason with evidence chips, "6 checks passed"', 'No AI glyph: labelled by what it says', 'Reject / Approve in a footer bar under it (pinned: the description text runs under the bar in this frame)']},
   {'img': R + 'linear/30-triage-intelligence-duplicate-reason-dark.png', 'box': [110, 200, 1470, 1146], 'title': 'Linear: Why this looks like a duplicate', 'marks': [{'box': [328, 298, 690, 354], 'text': 'dashed = pending'}, {'box': [360, 1054, 938, 1118], 'text': 'effect-named action'}],
    'notes': ['Suggestion looks like the property it would set', 'Reasons are bullets, then one button named by its effect']}]},
 AI + 'compare-verdict-column.png': {'title': 'Verdict as a table column: V2 vs Ramp vs Rillet', 'height': 460, 'panels': [
   {'img': V + 'v2-Findings.png', 'box': s([362, 170, 1410, 790]), 'title': "V2 \"Reclaim's read\"", 'marks': [{'box': s([966, 178, 1112, 208]), 'text': '10px glyph header'}],
    'notes': ["Column is named after the AI, not the decision", 'Free-text phrases (Clear, Call to confirm, Bulk order, likely fine) in #525252: no states, not filterable', '2 of 9 rows show a dash, so the column reads as optional commentary']},
   {'img': R + 'ramp/29-ai-for-approval-suggested-action.png', 'box': r128([300, 370, 1940, 940]), 'title': 'Ramp "Suggested action"', 'marks': [{'box': r128([728, 378, 950, 940]), 'text': 'two states'}],
    'notes': ['Column named by job; two fixed states as chips (green Ready to approve / grey Review recommended)', 'Next approver + Approve button in the same row']},
   {'img': R + 'rillet/14-ai-flux-analysis-table-statuses.png', 'box': [320, 440, 1610, 960], 'title': 'Rillet flux Status', 'marks': [{'box': [1482, 445, 1610, 960], 'text': 'AI Draft = a status'}],
    'notes': ['"AI Draft" is one value of the normal Status column (lavender), next to Draft and Needs attention', 'Approving changes the status; the mark disappears']}]},
 AI + 'compare-ask-answer.png': {'title': 'Answering a question about the page: V2 vendor overlay vs Mercury inline trends vs Perplexity citations', 'height': 500, 'panels': [
   {'img': V + 'v2-Vendor.png', 'box': s([362, 0, 1960, 700]), 'title': 'V2 vendor: Cmd+K dropdown answer', 'marks': [{'box': s([364, 14, 1200, 407]), 'text': 'overlay covers the chart'}],
    'notes': ['Answer floats over the page with a 60px blurred shadow and disappears on esc', 'Covers the chart it talks about; links are underlined grey text, not records']},
   {'img': R + 'mercury/25-insights-cashflow-ai-trends.jpg', 'box': [290, 330, 1900, 1062], 'title': 'Mercury Insights: AI reading beside chart', 'marks': [{'box': [305, 474, 798, 900], 'text': 'generated, unmarked'}, {'box': [305, 1030, 692, 1058], 'text': 'one disclaimer'}],
    'notes': ['Sentences sit where a person would write the analysis; entity chips inline', 'No per-item AI label; one footer line']},
   {'img': R + 'ai-products/perplexity/05-answer-inline-citations-sources-usage.jpg', 'box': [390, 440, 1320, 1000], 'title': 'Perplexity: source pill per claim', 'marks': [{'box': [694, 552, 818, 582], 'text': 'source pill'}],
    'notes': ['Grey mono pill at the end of each claim (cap 64% of body)', 'Count "20 sources" in the action row']}]},
 AI + 'compare-draft-send.png': {'title': 'AI prepares, people send: V2 recovery vs Glean action card vs Attio draft', 'height': 420, 'panels': [
   {'img': V + 'v2-Recovery.png', 'box': s([362, 400, 1495, 815]), 'title': 'V2 recovery activity', 'marks': [{'box': s([1386, 423, 1480, 462]), 'text': 'Draft button'}, {'box': s([652, 698, 842, 724]), 'text': '10px glyph'}],
    'notes': ['"Draft" is a grey 12px button inside a reply field; the drafted follow-up itself is not on screen', 'AI shows up as "drafted by Reclaim" credits after the fact']},
   {'img': R + 'ai-products/glean/10-agent-actions-allow-send-dark.png', 'box': [370, 90, 1265, 930], 'title': 'Glean: action card with Send', 'marks': [{'box': [380, 642, 1260, 880], 'text': 'full draft + Send'}],
    'notes': ['The outgoing message is shown in full under the action, with the recipient and channel', 'Send is the only filled control; "Always allow" is a setting, stated in place']},
   {'img': R + 'attio/19-ask-attio-drafted-email.jpg', 'box': [700, 160, 1560, 420], 'title': 'Attio: draft as an object', 'marks': [{'box': [718, 255, 1550, 328], 'text': 'draft card'}],
    'notes': ['Draft is a record card; "You can review and edit it before sending"']}]},
 AI + 'compare-approval-phone.png': {'title': "Marco's approval: V2 phone page vs Ramp approver summary", 'height': 700, 'panels': [
   {'img': AI + 'v2-approval-fullpage.png', 'box': [0, 0, 780, 2000], 'title': 'V2 approval (full page, 390 CSS)', 'marks': [{'box': [40, 1690, 740, 1800], 'text': 'Approve is not pinned'}],
    'notes': ['M: Approve and send sits at 847 CSS px in an 844 viewport only because the artboard is min-height 1000; at 100vh it is at 691 and visible (evidence/review/v2-fold-artboard-artefact.png). Not sticky: a longer email or proof list would push it off', 'Verdict is one line with a grey glyph plus "Quick check done by Dana": one reason sentence, no evidence chips']},
   {'img': R + 'ramp/39-ai-request-approver-recommendation.png', 'box': [0, 0, 1478, 1650], 'title': 'Ramp approver view', 'marks': [{'box': [160, 548, 1314, 1242], 'text': 'Recommendation + Findings'}, {'box': [840, 1566, 1264, 1636], 'text': 'sticky decision'}],
    'notes': ['Bold verdict sentence, findings with green/yellow dots', 'Comment C / Ask Ramp / Reject / Approve Cmd+Enter in a sticky footer']}]},
 IX + 'toasts-undo.png': {'title': 'Toasts and undo', 'height': 130, 'panels': [
   {'img': V + 'v2-Findings.png', 'box': s([660, 815, 1105, 882]), 'title': 'V2 (green Undo)', 'notes': ['Black pill, accent-green Undo, no close, no timer']},
   {'img': R + 'linear/14-undo-toast-chat-deleted.jpg', 'box': [1395, 1100, 1895, 1180], 'title': 'Linear', 'notes': ['White card, icon, Undo as a bordered button, ×; bottom-right']},
   {'img': R + 'mercury/12-drawer-toast-merchant-blocked.jpg', 'box': [800, 1070, 1120, 1146], 'title': 'Mercury', 'notes': ['Dark pill with a green check; bottom centre']}]},
 IX + 'selected-hover-rows.png': {'title': 'Selected and hover rows', 'height': 170, 'panels': [
   {'img': V + 'v2-Findings.png', 'box': s([362, 215, 1410, 345]), 'title': 'V2 selected row', 'notes': ['Fill #f4f4f5 (source CSS), no left rule, no checkbox']},
   {'img': R + 'linear/04-issue-list-row-hover.jpg', 'box': [320, 340, 1900, 456], 'title': 'Linear hover', 'notes': ['Hover reveals a checkbox and a soft fill; nothing else moves']},
   {'img': R + 'mercury/12-drawer-toast-merchant-blocked.jpg', 'box': [280, 385, 1412, 520], 'title': 'Mercury selected + drawer', 'notes': ['Row fill while its drawer is open; drawer shows "Saved" inline']}]},
 IX + 'triage-queue.png': {'title': 'Triage: queue beside the record, decision in a sticky footer', 'height': 560, 'panels': [
   {'img': V + 'v2-Findings.png', 'box': [0, 0, 2880, 1800], 'title': 'V2 Findings + drawer', 'marks': [{'box': s([1470, 22, 1980, 60]), 'text': '1 of 9 + arrows'}],
    'notes': ['Pager and arrows; Confirm (key C) / Dismiss not pinned: off this frame only because of the 1000 px artboard (at 100vh they show; review image)']},
   {'img': R + 'ramp/28-ai-bill-higher-risk-fraud.png', 'box': [0, 0, 2560, 1322], 'title': 'Ramp bill review', 'marks': [{'box': r128([0, 80, 330, 1033]), 'text': 'grouped queue'}, {'box': r128([1105, 958, 1310, 1018]), 'text': 'Cmd+Enter'}],
    'notes': ['Queue grouped by state (Missing info / Ready for review), Prev / Next, document right, primary with Cmd+Enter']}]},
 IX + 'loading-empty.png': {'title': 'Loading, generating and empty states', 'height': 360, 'panels': [
   {'img': R + 'mercury/15-transactions-loading-skeleton.jpg', 'box': [280, 170, 1920, 820], 'title': 'Mercury skeleton', 'notes': ['Toolbar and headers real; only data is grey bars; thin progress line under toolbar']},
   {'img': R + 'rillet/16-flux-explanation-generating-loading.png', 'box': [380, 690, 900, 840], 'title': 'Rillet generating', 'notes': ['Lavender row in the slot the text will fill']},
   {'img': R + 'mercury/31-payments-inbox-empty-state.jpg', 'box': [480, 230, 1720, 900], 'title': 'Mercury empty', 'notes': ['Message over blurred ghost rows; says how to fill it']},
   {'img': R + 'linear/08-filter-applied-hidden-count.jpg', 'box': [320, 180, 1400, 430], 'title': 'Linear filtered', 'notes': ['"14 issues hidden by filters · Clear Filters"']}]},
 IX + 'keyboard-affordances.png': {'title': 'Keyboard affordances in the UI', 'height': 120, 'panels': [
   {'img': R + 'ramp/39-ai-request-approver-recommendation.png', 'box': [130, 1556, 1330, 1648], 'title': 'Ramp footer', 'notes': ['Comment C, Approve Cmd+Enter as kbd chips inside the buttons']},
   {'img': R + 'mercury/41-search-command-palette.jpg', 'box': [455, 850, 1470, 898], 'title': 'Mercury palette footer', 'notes': ['Navigate / Open page / Open in new tab']}]},
}
for out, spec in specs.items():
    json.dump(spec, open(os.path.join(os.path.dirname(out), 'specs', os.path.basename(out)[:-4] + '.json') if 'interaction' in out else os.path.join(AI, 'specs', os.path.basename(out)[:-4] + '.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    build(spec, out)
