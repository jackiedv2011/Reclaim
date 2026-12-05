# Builds the annotated typography evidence crops for 02-design-studies/typography.md (cap line, baseline, label per measured line).
# Usage: py -3 tools/type_evidence.py   (writes into 02-design-studies/evidence/typography/)
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
import typemeasure as t

LAB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(LAB, '02-design-studies', 'evidence', 'typography')
REF = os.path.join(LAB, '01-reference-library')
V2 = os.path.join(LAB, '02-design-studies', 'v2-renders')
FONT = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 15)
FONTB = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 17)
RED, BLUE = (230, 40, 90), (20, 110, 230)


def panel(path, crop, scale, ratio, marks, title, out_scale=2.0, margin=430):
    """crop the image, rescale to out_scale px per CSS px, draw cap line/baseline for each mark and a label in a right margin."""
    im = Image.open(path).convert('RGB')
    x0, y0, x1, y1 = crop
    k = out_scale / scale
    c = im.crop(crop).resize((int((x1 - x0) * k), int((y1 - y0) * k)), Image.LANCZOS)
    W = c.width + margin
    H = c.height + 34
    can = Image.new('RGB', (W, H), 'white')
    can.paste(c, (0, 34))
    d = ImageDraw.Draw(can)
    d.rectangle([0, 0, W, 33], fill=(245, 245, 247))
    d.text((8, 7), title, font=FONTB, fill=(20, 20, 20))
    used = []
    for box, label in marks:
        ms = t.measure(path, box, scale, ratio, quiet=True)
        if not ms:
            continue
        m = ms[0]
        bl = (m['base'] + 1 - y0) * k + 34
        cl = (m['base'] + 1 - m['cap'] - y0) * k + 34
        lx, rx = (m['left'] - x0) * k, (m['right'] + 1 - x0) * k
        d.line([lx - 4, bl, rx + 4, bl], fill=RED, width=1)
        d.line([lx - 4, cl, rx + 4, cl], fill=BLUE, width=1)
        d.line([lx - 6, cl, lx - 6, bl], fill=RED, width=1)
        ty = max(36, int((cl + bl) / 2) - 8)
        while any(abs(ty - u) < 17 for u in used):
            ty += 17
        used.append(ty)
        txt = label.format(size=m['size_from_cap'], tall=m['cap_css'], ink=m['color'], dark=m['stem'], w=m['width_css'])
        d.line([rx + 6, (cl + bl) / 2, c.width + 6, ty + 8], fill=(200, 200, 205), width=1)
        d.text((c.width + 10, ty), txt, font=FONT, fill=(30, 30, 30))
    return can


def stack(panels, path, gap=14):
    W = max(p.width for p in panels)
    H = sum(p.height for p in panels) + gap * (len(panels) - 1)
    can = Image.new('RGB', (W, H), (225, 225, 230))
    y = 0
    for p in panels:
        can.paste(p, (0, y))
        y += p.height + gap
    can.save(os.path.join(OUT, path))
    print('saved', path, can.size)


M01 = os.path.join(REF, 'mercury', '01-transactions-table-banking-ai-category.jpg')
M24 = os.path.join(REF, 'mercury', '24-home-new-shell.jpg')
M03 = os.path.join(REF, 'mercury', '03-books-transactions-drawer.jpg')
L02 = os.path.join(REF, 'linear', '02-issue-list-multiselect-action-bar.jpg')
L09 = os.path.join(REF, 'linear', '09-issue-detail-subissues.jpg')
A02 = os.path.join(REF, 'attio', '02-companies-table-sorted-unsaved.jpg')
S09 = os.path.join(REF, 'stripe', '09-payments-list-status-filters.jpg')
S10 = os.path.join(REF, 'stripe', '10-payment-detail-timeline-details-rail.jpg')
R06 = os.path.join(REF, 'ramp', '06-vendor-profile-bills-pos.png')
R30 = os.path.join(REF, 'ramp', '30-ai-bill-review-recommended-queue.png')
VF = os.path.join(V2, 'v2-Findings.png')
VM = os.path.join(V2, 'v2-Main.png')
CAP = 'cap {tall}css -> ~{size}px · ink {ink}'

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    # 01 calibration on V2 (known CSS)
    stack([panel(VF, (1220, 240, 2420, 470), 2, 0.71, [((2125, 240, 2410, 305), 'CSS 30px/500 · figs {tall}css = 0.75em'),
           ((1228, 425, 1366, 470), 'CSS 13px · figs {tall}css'), ((535, 430, 770, 465), 'CSS 13px/400 · letters {tall}css · dark {dark:.3f}'),
           ((1260, 262, 1366, 296), 'CSS 12px #737373 · {tall}css')], 'V2 Findings (2x render, CSS known) - method calibration', 1.0, 420)],
          '01-method-calibration-v2.png')
    # 02 Mercury table
    stack([panel(M01, (290, 90, 1210, 690), 1.333, 0.72, [((303, 95, 510, 145), 'title ' + CAP), ((303, 248, 497, 274), 'summary label ' + CAP),
           ((545, 276, 670, 307), 'summary figure ' + CAP), ((952, 340, 1018, 362), 'col header ' + CAP), ((526, 396, 670, 426), 'cell ' + CAP),
           ((1050, 398, 1197, 424), 'secondary cell ' + CAP), ((945, 526, 1018, 552), 'amount, cents raised'), ((598, 526, 655, 550), 'badge ' + CAP)],
           'Mercury Transactions (Mobbin 1.333x) - shown at 1.5x CSS', 1.5)], '02-mercury-table.png')
    # 03 Mercury superscript cents and big figures
    stack([panel(M24, (470, 100, 1090, 410), 1.333, 0.72, [((478, 112, 636, 162), 'Welcome, ' + CAP + ' · dark {dark:.3f}'),
           ((508, 318, 625, 365), 'dollars ' + CAP), ((622, 318, 665, 365), 'cents: top-aligned, {tall}css'), ((508, 286, 662, 314), 'label ' + CAP),
           ((960, 380, 1055, 405), 'delta, cents raised')], 'Mercury Home - balance with superscript cents', 2.0),
           panel(M01, (900, 500, 1030, 1010), 1.333, 0.72, [((940, 524, 990, 552), 'dollars {tall}css'), ((990, 524, 1018, 552), 'cents {tall}css, top-aligned'),
           ((912, 905, 990, 933), 'dollars {tall}css'), ((990, 905, 1018, 933), 'cents {tall}css')], 'Mercury table amounts: cents at ~70% size, struck-through when failed', 2.0)],
          '03-mercury-cents.png')
    # 04 Linear list
    stack([panel(L02, (320, 70, 1900, 220), 1.333, 0.727, [((331, 83, 406, 106), 'tab (selected) ' + CAP), ((393, 133, 490, 158), 'group header ' + CAP),
           ((390, 186, 450, 210), 'ID ' + CAP), ((484, 184, 785, 214), 'title Inter 13 · ' + CAP), ((1824, 186, 1880, 210), 'date ' + CAP)],
           'Linear issue list (1.333x), shown at 1.5x CSS', 1.5)], '04-linear-list.png')
    # 05 Linear detail hierarchy
    stack([panel(L09, (370, 100, 1420, 700), 1.333, 0.727, [((386, 115, 905, 158), 'title ' + CAP + ' · dark {dark:.3f}'), ((386, 188, 1368, 216), 'description ' + CAP),
           ((409, 340, 496, 362), 'label ' + CAP), ((458, 390, 776, 414), 'sub-issue ' + CAP), ((386, 613, 462, 641), 'section ' + CAP), ((431, 668, 735, 692), 'activity ' + CAP)],
           'Linear issue detail - one jump in size (title), then 15/13 px', 1.2)], '05-linear-detail.png')
    # 06 Attio table
    stack([panel(A02, (360, 10, 1860, 400), 1.333, 0.727, [((371, 16, 485, 44), 'page title ' + CAP), ((704, 200, 847, 227), 'header (black, 500) ' + CAP),
           ((440, 248, 519, 274), 'name ' + CAP), ((926, 248, 1087, 274), 'cell ' + CAP), ((1408, 248, 1509, 274), 'empty value ' + CAP),
           ((1681, 248, 1840, 274), 'currency, right aligned')], 'Attio Companies (1.333x), shown at 1.2x CSS', 1.2)], '06-attio-table.png')
    # 07 Stripe table + tabular figures
    stack([panel(S09, (340, 90, 1250, 790), 1.333, 0.72, [((353, 98, 574, 142), 'title ' + CAP + ' dark {dark:.3f}'), ((353, 156, 444, 182), 'tab ' + CAP),
           ((500, 294, 565, 316), 'header ' + CAP), ((462, 343, 519, 369), '$0.75 width {w}css'), ((519, 343, 565, 369), 'currency grey ' + CAP),
           ((462, 399, 519, 425), '$0.75 width {w}css'), ((462, 735, 519, 761), '$1.00 width {w}css = tabular'), ((609, 345, 695, 367), 'badge ' + CAP),
           ((951, 623, 1247, 649), 'mono ID ' + CAP)], 'Stripe Payments (1.333x), shown at 1.2x CSS', 1.2)], '07-stripe-table-tabular.png')
    # 08 Stripe detail headings
    stack([panel(S10, (340, 95, 1900, 820), 1.333, 0.72, [((353, 138, 522, 182), 'amount ' + CAP), ((524, 138, 602, 182), 'unit grey ' + CAP),
           ((353, 240, 537, 274), 'section ' + CAP + ' dark {dark:.3f}'), ((1533, 243, 1622, 275), 'rail heading ' + CAP), ((1533, 299, 1640, 323), 'rail label (bold) ' + CAP),
           ((1535, 587, 1620, 609), 'rail value ' + CAP), ((358, 776, 525, 802), 'breakdown label ' + CAP), ((1324, 776, 1473, 802), 'breakdown value ' + CAP)],
           'Stripe payment detail - bold headings, labels bolder than values', 1.0, 380)], '08-stripe-detail.png')
    # 09 Ramp profile + bill review
    stack([panel(R06, (40, 100, 2700, 880), 2.0, 0.72, [((262, 120, 640, 210), 'title ' + CAP), ((102, 485, 180, 534), 'section ' + CAP), ((568, 579, 706, 610), 'header ' + CAP),
           ((569, 675, 741, 713), 'cell ' + CAP), ((1663, 675, 1841, 713), 'amount ' + CAP), ((1009, 829, 1109, 861), 'Overdue ' + CAP), ((2278, 579, 2460, 613), 'kv label ' + CAP),
           ((2542, 635, 2632, 669), 'kv value ' + CAP)], 'Ramp vendor profile (2x help-centre PNG), shown at 0.8x CSS', 0.8, 380),
           panel(R30, (490, 40, 1660, 1110), 2.0, 0.72, [((506, 45, 730, 115), 'title {tall}'), ((503, 930, 712, 985), 'section {tall}'), ((503, 1018, 617, 1049), 'label {tall}'),
           ((503, 1055, 776, 1100), 'value {tall}'), ((532, 449, 1596, 483), 'AI body {tall}'), ((530, 395, 875, 435), 'verdict heading {tall}')],
           'Ramp bill review (video frame; scale unreliable: read as ratios)', 0.8, 300)], '09-ramp.png')

    # ---- V2 versus references (same CSS scale per pair) ----
    stack([panel(VM, (500, 150, 1860, 285), 2, 0.75, [((519, 210, 765, 270), 'V2: CSS 26px/500 -0.02em #171717, cents full size'), ((519, 170, 730, 198), 'V2: CSS 12px/400 #737373')],
                 'V2 Home money strip (2x render) at 1.5x CSS', 1.5),
           panel(M24, (470, 270, 1090, 410), 1.333, 0.72, [((508, 318, 625, 365), 'Mercury: ' + CAP + ', regular'), ((622, 318, 665, 365), 'cents ~73%, top-aligned'),
                 ((508, 286, 662, 314), 'Mercury label ' + CAP)], 'Mercury balance at 1.5x CSS', 1.5),
           panel(M01, (290, 240, 900, 315), 1.333, 0.72, [((545, 276, 670, 307), 'Mercury strip figure ' + CAP + ', regular'), ((303, 248, 497, 274), 'label ' + CAP)],
                 'Mercury summary strip at 1.5x CSS', 1.5)], '10-v2-vs-mercury-money.png')
    stack([panel(VF, (520, 250, 2030, 540), 2, 0.71, [((535, 340, 780, 375), 'V2: 13px/500 (selected row)'), ((1228, 425, 1366, 470), 'V2 amount 13px/400'),
                 ((1260, 262, 1366, 296), 'V2 header 12px #737373')], 'V2 Findings table at 1.2x CSS', 1.2),
           panel(L02, (320, 120, 1900, 330), 1.333, 0.727, [((484, 184, 785, 214), 'Linear title ' + CAP), ((393, 133, 490, 158), 'Linear group ' + CAP)], 'Linear issue rows at 1.2x CSS', 1.2),
           panel(M01, (290, 330, 1210, 560), 1.333, 0.72, [((526, 396, 670, 426), 'Mercury cell ' + CAP), ((952, 340, 1018, 362), 'Mercury header ' + CAP)], 'Mercury rows at 1.2x CSS', 1.2)],
          '11-v2-vs-linear-mercury-table.png')
    stack([panel(VF, (2110, 120, 2860, 420), 2, 0.71, [((2125, 135, 2340, 162), 'V2 12px/400 #737373'), ((2125, 178, 2460, 225), 'V2 18px/500'), ((2125, 240, 2410, 305), 'V2 30px/500 -0.02em')],
                 'V2 finding drawer header at 1.5x CSS', 1.5),
           panel(M03, (1240, 130, 1860, 420), 1.333, 0.72, [((1286, 145, 1417, 167), 'eyebrow ' + CAP), ((1250, 195, 1342, 235), 'amount ' + CAP + ', regular'),
                 ((1250, 343, 1332, 368), 'label ' + CAP), ((1286, 376, 1520, 404), 'value ' + CAP)], 'Mercury transaction panel at 1.5x CSS', 1.5),
           panel(S10, (340, 100, 1000, 225), 1.333, 0.72, [((353, 138, 522, 182), 'Stripe amount ' + CAP + ', bold'), ((524, 138, 602, 182), 'unit grey, regular, same size')],
                 'Stripe payment header at 1.5x CSS', 1.5)], '12-v2-vs-mercury-stripe-detail-header.png')
    stack([panel(VF, (500, 0, 2040, 230), 2, 0.71, [((520, 152, 710, 185), 'V2: first text = 13px tab, no page title')], 'V2 Findings top at 1x CSS', 1.0),
           panel(S09, (340, 80, 1250, 275), 1.333, 0.72, [((353, 98, 574, 142), 'Stripe title ' + CAP), ((353, 156, 444, 182), 'tab ' + CAP)], 'Stripe Payments top at 1x CSS', 1.0),
           panel(M01, (290, 90, 1210, 215), 1.333, 0.72, [((303, 95, 510, 145), 'Mercury title ' + CAP + ' regular')], 'Mercury Transactions top at 1x CSS', 1.0),
           panel(R06, (40, 40, 1400, 360), 2.0, 0.72, [((262, 120, 640, 210), 'Ramp title ' + CAP)], 'Ramp vendor top at 1x CSS', 1.0)], '13-v2-vs-refs-page-title.png')

    # colour tiers (approximate; JPEG/anti-alias samples, see typography.md section 6)
    tiers = [('V2 (CSS)', ['#171717', '#525252', '#737373', '#d4d4d8']),
             ('Mercury', ['#131419', '#515055', '#727177', '#99999c']),
             ('Linear', ['#0c0c0c', '#474747', '#565656', '']),
             ('Attio', ['#030406', '#656467', '#8f8f95', '']),
             ('Stripe', ['#0a111d', '#2b3642', '#3f444d', '']),
             ('Ramp', ['#1a1919', '#6d6a68', '#a74925', ''])]
    can = Image.new('RGB', (1100, 60 + 70 * len(tiers)), 'white')
    d = ImageDraw.Draw(can)
    d.text((10, 10), 'Text colour tiers: primary / secondary / tertiary / placeholder (M: sampled, approximate)', font=FONTB, fill=(20, 20, 20))
    for i, (name, cols) in enumerate(tiers):
        y = 50 + 70 * i
        d.text((10, y + 18), name, font=FONTB, fill=(20, 20, 20))
        for j, h in enumerate(cols):
            if not h:
                continue
            x = 150 + 235 * j
            rgb = tuple(int(h[k:k + 2], 16) for k in (1, 3, 5))
            d.rectangle([x, y, x + 40, y + 40], fill=rgb)
            d.text((x + 50, y), 'Sierra Coffee $6,800.00', font=FONT, fill=rgb)
            d.text((x + 50, y + 22), h, font=FONT, fill=(90, 90, 90))
    can.save(os.path.join(OUT, '14-text-colour-tiers.png'))
    print('saved 14-text-colour-tiers.png')
