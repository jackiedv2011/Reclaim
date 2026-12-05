# Builds the annotated V2 critique images (numbered red callouts + legend) and the V2-vs-reference side-by-sides.
# Run from design-lab/:  py -3 02-design-studies/evidence/critique/make_critique.py
# Callout boxes are in CSS px (V2 desktop renders are 2x of 1440x900; the approval full page is 2x of 390 wide).
import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

OUT = '02-design-studies/evidence/critique'
R = '02-design-studies/v2-renders'
RED = (220, 20, 60)


def font(size, bold=False):
    for name in (['segoeuib.ttf', 'arialbd.ttf'] if bold else ['segoeui.ttf', 'arial.ttf']):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def wrap(d, text, f, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def annotate(src, scale, title, callouts, out, legend_w=None):
    """src rendered at `scale` image px per CSS px; output is drawn at 1 CSS px = 1 px (phone: 1.5)."""
    im = Image.open(src).convert('RGB')
    k = 1.0 if im.width / scale > 800 else 1.5  # enlarge the narrow phone page so the callouts stay legible
    W, H = round(im.width / scale * k), round(im.height / scale * k)
    im = im.resize((W, H), Image.LANCZOS)
    d = ImageDraw.Draw(im, 'RGBA')
    nf = font(15, True)
    for c in callouts:
        x0, y0, x1, y1 = [v * k for v in c['box']]
        if c.get('line'):  # horizontal marker line (e.g. the fold)
            d.line([x0, y0, x1, y0], fill=RED, width=3)
        else:
            d.rectangle([x0, y0, x1, y1], outline=RED, width=3)
        ax, ay = c.get('badge', (x0, y0))
        ax, ay = ax * k if 'badge' in c else ax, ay * k if 'badge' in c else ay
        r = 12
        cx, cy = min(max(ax, r + 2), W - r - 2), min(max(ay, r + 2), H - r - 2)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=RED)
        s = str(c['n'])
        tw = d.textlength(s, font=nf)
        d.text((cx - tw / 2, cy - 10), s, font=nf, fill='white')
    # legend below the screen
    lw = legend_w or W
    lf, tf = font(15), font(19, True)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    rows = []
    for c in callouts:
        rows.append((c['n'], wrap(probe, c['text'], lf, lw - 70)))
    lh = 46 + sum(len(r[1]) * 20 + 6 for r in rows) + 12
    canvas = Image.new('RGB', (max(W, lw) + 32, H + lh + 52), (246, 246, 246))
    cd = ImageDraw.Draw(canvas)
    cd.text((16, 12), title, font=font(21, True), fill=(20, 20, 20))
    canvas.paste(im, (16, 44))
    cd.rectangle([15, 43, 16 + W, 44 + H], outline=(190, 190, 190))
    y = 44 + H + 16
    cd.text((16, y), 'Faults, ranked by how much they hurt the feel (details in v2-critique.md)', font=tf, fill=(20, 20, 20))
    y += 32
    for n, lines in rows:
        cd.ellipse([18, y, 40, y + 22], fill=RED)
        tw = cd.textlength(str(n), font=nf)
        cd.text((29 - tw / 2, y + 1), str(n), font=nf, fill='white')
        for i, line in enumerate(lines):
            cd.text((50, y + 1 + i * 20), line, font=lf, fill=(40, 40, 40))
        y += len(lines) * 20 + 6
    canvas.save(out)
    print(out, canvas.size)


SCREENS = {
    'main': (f'{R}/v2-Main.png', 2, 'V2 Main (Home), 1440x900: annotated faults', [
        dict(n=1, box=(258, 80, 908, 140), text='Four D2 figures as identical 26 px / 500 stat cards with full-size cents: the default dashboard strip, and it makes figures that must never be added look like a sum.'),
        dict(n=2, box=(427, 314, 667, 338), badge=(547, 314), text='No max-width: rows stretch 1139 px, a 248 px dead gap between "Confirm bank change" and its vendor; KPI row and list end on different right edges.'),
        dict(n=3, box=(258, 10, 805, 52), badge=(805, 12), text='No top band and no page title: the sidebar company row (centre 27.8) and the search (centre 30.8) miss by 3 px; the first thing on the page is a search box with an AI sparkle.'),
        dict(n=4, box=(294, 212, 436, 342), badge=(436, 214), text='Weight 500 on every row title and Tailwind stock greys (#171717 / #525252 / #737373): an even, slightly heavy grey with no brand temperature.'),
        dict(n=5, box=(259, 314, 280, 338), badge=(259, 350), text='Row icons from three vocabularies: a magnifier for "findings", a red warning triangle for risk, an AI sparkle on "Draft ready".'),
        dict(n=6, box=(1060, 268, 1150, 288), badge=(1150, 268), text='The AI sparkle labels the feature ("Draft ready"), not a machine output waiting for confirmation.'),
        dict(n=7, box=(213, 380, 227, 860), badge=(220, 380), text='Sidebar is #ffffff like the canvas; one 1.18 hairline does all the separating (references: a 1.5-3.5% step plus a 1.10 line).'),
        dict(n=8, box=(261, 520, 1400, 880), badge=(830, 520), text='The page has no floor: content stops at 54% of the height with nothing anchoring the bottom.'),
    ]),
    'findings': ('02-design-studies/evidence/review/raw-Findings-100vh.png', 1, 'V2 Findings + drawer, 1440x900 at 100vh (review render): annotated faults', [
        dict(n=1, box=(697, 128, 874, 556), badge=(785, 128), text="\"Reclaim's read\" names the speaker, not the decision: free-text phrases in #525252, 2 of 9 rows \"—\", not sortable or filterable, glyph in the header."),
        dict(n=2, box=(1062, 165, 1418, 206), badge=(1418, 168), text='Drawer verdict is one 13 px line with a 12 px glyph, the same size as the fact rows: no heading, no reasons with record chips; the Quick check sits between it and the decision.'),
        dict(n=3, box=(258, 155, 1014, 202), badge=(246, 190), text='Rows have no anchor (no monogram, no glyph column); every column 13 px near-black; the selected row turns 500 so its text reflows.'),
        dict(n=4, box=(255, 70, 290, 190), badge=(255, 70), text='No page title, and three left edges: search and tabs at 40, table text at 51 (an 11 px near-miss); gutters 40 left vs 28 right.'),
        dict(n=5, box=(1062, 246, 1418, 386), badge=(1418, 250), text='The drawer is a full-height third column from y 0 with a ~35 px black shadow, and every fact row is ruled (33 pitch): it reads as a form.'),
        dict(n=6, box=(1062, 834, 1420, 880), badge=(1062, 834), text='Decision buttons are not pinned: they follow the content (margin-top:auto), so they show here (838-876) only because the content is short; a longer Quick check or verdict pushes them off.'),
        dict(n=7, box=(884, 165, 938, 326), badge=(938, 168), text='Proof as an unlabelled dot-meter (●●○): 6 px dots, rows 26 vs 45 px wide; reads as a rating, not "2 of 3 confirmations".'),
        dict(n=8, box=(268, 347, 286, 458), badge=(268, 470), text='Risk as 12 px red warning triangles in Material red #b3261e: the only icons in cells, louder than the money; bank-details-changed gets no structure.'),
        dict(n=9, box=(485, 592, 787, 630), badge=(787, 594), text='Library toast: dark pill, Undo as #00fd74 text (the brightest pixel on the page, and not a button), in document flow with no close or timer.'),
        dict(n=10, box=(261, 645, 1012, 800), badge=(640, 645), text='The list does not end: no count or footer; the table stops at y 561 below 9 rows.'),
    ]),
    'recovery': (f'{R}/v2-Recovery.png', 2, 'V2 Recovery (Sierra Coffee Supply), 1440x900: annotated faults', [
        dict(n=1, box=(997, 304, 1066, 333), badge=(1066, 306), text='The AI\'s main recovery job is a sparkle "Draft" button inside a reply field; the drafted follow-up is never on screen before sending (D8).'),
        dict(n=2, box=(258, 182, 1082, 232), badge=(258, 186), text='Four D2 figures plus a "Next" sentence as one row of identical 22 px / 500 stat cards: they read as columns to add up.'),
        dict(n=3, box=(334, 430, 895, 452), badge=(895, 432), text='Running text with no max-width: the activity column is 773 px and the quote line runs 770 px (~115 characters).'),
        dict(n=4, box=(472, 502, 604, 523), badge=(604, 504), text='AI appears after the fact as credits (sparkle + "drafted by Reclaim", sparkle + "Vendor agreed..."), the same glyph as the button, never as a state.'),
        dict(n=5, box=(258, 357, 1073, 586), badge=(258, 362), text='Activity reads as a table of events (every entry ruled, no connecting line or period grouping), not as a history.'),
        dict(n=6, box=(1278, 117, 1402, 153), badge=(1402, 120), text='Title "Sierra Coffee Supply" is 20 / 500, smaller than the 22 / 500 figures below it, so the page has no clear top; "Record a return" is bottom-aligned to the header block (centre y 135 vs title 115).'),
        dict(n=7, box=(1117, 292, 1402, 375), badge=(1402, 296), text='Returns: each line ruled with the same hairline as the activity and Home rows, so no rule marks a real boundary; Details beside it uses no rules (two grouping systems in one rail).'),
        dict(n=8, box=(261, 600, 1400, 885), badge=(830, 600), text='No floor: content stops at 63% of the height.'),
    ]),
    'vendor': (f'{R}/v2-Vendor.png', 2, 'V2 Vendor (Sierra Coffee Supply) with the Ask answer open, 1440x900: annotated faults', [
        dict(n=1, box=(259, 9, 865, 296), badge=(865, 12), text='The Cmd+K answer floats over the chart it explains and the vendor header, with a pure-black shadow reaching ≥70 px at 15-18%; it leaves nothing on the page after esc.'),
        dict(n=2, box=(986, 303, 1054, 460), badge=(1054, 306), text='Chart: three greys plus a black November bar with no legend; the black bar is the heaviest object on the page, heavier than any figure.'),
        dict(n=3, box=(1097, 264, 1402, 420), badge=(1402, 268), text='The same intelligence twice in two styles: the overlay answer and the "Worth a look" list.'),
        dict(n=4, box=(275, 178, 506, 198), badge=(275, 202), text='Sources as underlined grey words ("44 bills", "45 payments"), not records you can preview.'),
        dict(n=5, box=(1069, 624, 1172, 645), badge=(1172, 626), text='Status as coloured words in borrowed hues (Material red #b3261e); passive and actionable states look alike.'),
        dict(n=6, box=(261, 545, 1400, 780), badge=(261, 548), text='Payments table: no monogram, no footer or count, amounts at the far right of a fluid row with a ~290 px gap after Method.'),
    ]),
    'approval': ('02-design-studies/evidence/review/raw-Approval-100vh.png', 1, 'V2 Approval (Marco), 390x844 at 100vh (review render): annotated faults', [
        dict(n=1, box=(18, 175, 372, 214), badge=(372, 178), text='The verdict is one reason sentence behind a grey glyph: no record chips to check, no "what we checked" beyond "Quick check done by Dana".'),
        dict(n=2, box=(18, 278, 372, 562), badge=(372, 282), text='The email is set as page copy, not as the exact draft that will leave (no From/To/Subject frame).'),
        dict(n=3, box=(18, 60, 212, 158), badge=(212, 64), text='Three emphasised sizes stacked (13 grey, 20 / 500 vendor, 34 / 500 amount); the figure has no D2 label ("Ready to request").'),
        dict(n=4, box=(20, 690, 370, 742), badge=(370, 692), text='The decision is not pinned: it follows the content (margin-top:auto). At 100vh it sits at 691 in 844, but a longer email, or a real phone with ~660-750 px usable, pushes it off.'),
        dict(n=5, box=(20, 750, 370, 798), badge=(20, 800), text='Reject and Comment have equal weight and no reason menu; no key hint on Approve.'),
    ]),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, (src, scale, title, cs) in SCREENS.items():
        annotate(src, scale, title, cs, f'{OUT}/{name}-annotated.png', legend_w=900 if name == 'approval' else None)
    for spec in sorted(f for f in os.listdir(OUT) if f.startswith('sbs-') and f.endswith('.json')):
        subprocess.run([sys.executable, 'tools/sidebyside.py', f'{OUT}/{spec}', f'{OUT}/{spec[:-5]}.png'], check=True)


if __name__ == '__main__':
    main()
