"""Build the annotated evidence crops for component-craftsmanship.md.

Run from design-lab/:  py -3 02-design-studies/evidence/components/make_evidence.py
Every panel is shown at Mobbin scale (1.333 image px per CSS px). V2 renders (2x) and Ramp
video frames (2x) are resized by 0.667 so all panels compare at the same CSS size.
Annotation numbers are CSS px measured with tools/measure.py (see measure_components.py).
"""
import os
from PIL import Image, ImageDraw, ImageFont

LIB = '01-reference-library/'
V2 = '02-design-studies/v2-renders/'
OUT = '02-design-studies/evidence/components/'
MAG, CYA, GRN = (224, 0, 122), (0, 110, 200), (0, 128, 58)
try:
    FONT = ImageFont.truetype('arial.ttf', 15)
    FONT_B = ImageFont.truetype('arialbd.ttf', 17)
except OSError:
    FONT = FONT_B = ImageFont.load_default()


class Panel:
    """A crop with a coordinate transform so annotations use SOURCE image px."""

    def __init__(self, path, box, s=1.0, title=''):
        im = Image.open(path).convert('RGB').crop(box)
        if s != 1.0:
            im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        self.im, self.x0, self.y0, self.s, self.title = im, box[0], box[1], s, title
        self.d = ImageDraw.Draw(self.im)

    def p(self, x, y):
        return ((x - self.x0) * self.s, (y - self.y0) * self.s)

    def label(self, xy, text, c=MAG):
        x, y = xy
        w = self.d.textlength(text, font=FONT)
        x = min(max(2, x), self.im.width - w - 4)
        y = min(max(2, y), self.im.height - 20)
        self.d.rectangle([x - 2, y - 1, x + w + 2, y + 17], fill=(255, 255, 255))
        self.d.text((x, y), text, fill=c, font=FONT)

    def box(self, x0, y0, x1, y1, text='', c=MAG, where='above'):
        a, b = self.p(x0, y0), self.p(x1, y1)
        self.d.rectangle([a, b], outline=c, width=2)
        if text:
            self.label((a[0], a[1] - 19 if where == 'above' else b[1] + 3), text, c)

    def vdim(self, x, y0, y1, text, c=CYA, side='right'):
        a, b = self.p(x, y0), self.p(x, y1)
        self.d.line([a, b], fill=c, width=2)
        for yy in (a[1], b[1]):
            self.d.line([(a[0] - 6, yy), (a[0] + 6, yy)], fill=c, width=2)
        tx = a[0] + 9 if side == 'right' else a[0] - 9 - self.d.textlength(text, font=FONT)
        self.label((tx, (a[1] + b[1]) / 2 - 9), text, c)

    def vline(self, x, y0, y1, text='', c=GRN):
        a, b = self.p(x, y0), self.p(x, y1)
        for yy in range(int(a[1]), int(b[1]), 8):
            self.d.line([(a[0], yy), (a[0], yy + 4)], fill=c, width=2)
        if text:
            self.label((a[0] + 5, b[1] - 20), text, c)

    def hline(self, y, x0, x1, text='', c=GRN):
        a, b = self.p(x0, y), self.p(x1, y)
        for xx in range(int(a[0]), int(b[0]), 8):
            self.d.line([(xx, a[1]), (xx + 4, a[1])], fill=c, width=2)
        if text:
            self.label((b[0] - self.d.textlength(text, font=FONT) - 4, a[1] + 3), text, c)

    def note(self, x, y, text, c=MAG):
        self.label(self.p(x, y), text, c)

    def framed(self):
        pad, th = 10, 30
        out = Image.new('RGB', (self.im.width + 2 * pad, self.im.height + th + pad), (246, 246, 246))
        ImageDraw.Draw(out).text((pad, 6), self.title, fill=(20, 20, 20), font=FONT_B)
        out.paste(self.im, (pad, th))
        return out


def stack(panels, horizontal=False, gap=14):
    ims = [p.framed() if isinstance(p, Panel) else p for p in panels]
    if horizontal:
        W, H = sum(i.width for i in ims) + gap * (len(ims) - 1), max(i.height for i in ims)
    else:
        W, H = max(i.width for i in ims), sum(i.height for i in ims) + gap * (len(ims) - 1)
    out = Image.new('RGB', (W, H), (255, 255, 255))
    o = 0
    for i in ims:
        out.paste(i, (o, 0) if horizontal else (0, o))
        o += (i.width if horizontal else i.height) + gap
    return out


def zoom(path, box, s, k, title):
    """Icon swatch: bring to Mobbin scale (s), then enlarge k times with nearest neighbour."""
    im = Image.open(path).convert('RGB').crop(box)
    if s != 1.0:
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im = im.resize((im.width * k, im.height * k), Image.NEAREST)
    out = Image.new('RGB', (max(im.width, 150) + 10, im.height + 64), (255, 255, 255))
    out.paste(im, (5, 5))
    d = ImageDraw.Draw(out)
    for i, line in enumerate(title.split('\n')):
        d.text((5, im.height + 9 + 17 * i), line, fill=(20, 20, 20), font=FONT)
    return out


def save(img, name):
    img.save(OUT + name, optimize=True)
    print('saved', OUT + name, img.size)


M = lambda f: LIB + 'mercury/' + f
L = lambda f: LIB + 'linear/' + f
A = lambda f: LIB + 'attio/' + f
S = lambda f: LIB + 'stripe/' + f
R = lambda f: LIB + 'ramp/' + f
H = 2 / 3  # 2x captures -> Mobbin scale
HR = 1.3333 / 1.73  # Ramp video frames (ayjnY1g6XLo) are 1.73x, calibrated in evidence/corrections/ramp-scale-calibration.png


def tables():
    p = Panel(M('01-transactions-table-banking-ai-category.jpg'), (280, 225, 1920, 700), title='Mercury 01 transactions table (Mobbin scale, numbers in CSS px)')
    p.vdim(292, 379, 442, 'row 48', side='right')
    p.vdim(1440, 327, 378, 'header 39', side='left')
    p.box(592, 524, 658, 550, 'badge 50x20, text only tint', where='below')
    p.box(990, 400, 1014, 415, 'cents 73%, raised')
    p.vline(1013, 335, 700, 'amount + header right edge')
    p.box(474, 393, 510, 428, 'logo 28', c=CYA, where='below')
    p.box(304, 399, 329, 423, '', c=CYA)
    p.box(1512, 385, 1777, 435, 'inline select 38', c=CYA)
    p.note(1050, 446, 'hairline #f0f0f2 E, no zebra, no outer border, no column rules', c=GRN)
    save(p.framed(), 'table-mercury-annotated.png')

    p = Panel(L('02-issue-list-multiselect-action-bar.jpg'), (320, 115, 1910, 560), title='Linear 02 issue list: 42 px rows, no row rules, group header fill')
    p.vdim(335, 170, 226, '42')
    p.box(322, 123, 1898, 167, 'group header 33, fill #f3f3f3 on #fcfcfc canvas', c=GRN)
    p.box(1217, 182, 1337, 213, 'chip 24, dot 8', where='below')
    p.box(459, 190, 476, 206, '', c=CYA)
    p.note(395, 215, 'ID grey, status glyph 13, title 13 px 500', c=CYA)
    p.hline(226, 1000, 1180, 'no divider here', c=GRN)
    save(p.framed(), 'table-linear-annotated.png')

    p = Panel(A('02-companies-table-sorted-unsaved.jpg'), (350, 185, 1920, 880), title='Attio 02: full spreadsheet grid, 34 px rows')
    p.vdim(360, 329, 374, '34')
    for x in (666, 892, 1167, 1396, 1853):
        p.vline(x, 195, 870, '', c=CYA)
    p.note(1180, 300, 'column rules = a grid tool, not a ledger', c=CYA)
    p.box(675, 247, 738, 272, 'tag 48x19', where='below')
    p.box(909, 255, 919, 265, '', c=MAG)
    p.box(682, 205, 699, 220, 'header icon 13, 1.0 stroke', c=GRN)
    p.box(863, 205, 878, 220, '', c=GRN)
    p.vline(1838, 240, 830, 'currency right', c=MAG)
    save(p.framed(), 'table-attio-annotated.png')

    p = Panel(S('09-payments-list-status-filters.jpg'), (340, 200, 1880, 720), title='Stripe 09 payments: amount first, 42 px rows, 20 px badges')
    p.vdim(352, 326, 382, '42')
    p.box(602, 342, 702, 368, 'badge 76x20 tint+border, 12/500', where='below')
    p.box(466, 346, 563, 364, 'bold amount + code')
    p.vline(562, 290, 720, 'right edge', c=GRN)
    p.box(353, 211, 411, 263, 'selected pill 39, 2px ink ring', c=CYA)
    p.box(1696, 213, 1805, 261, 'Filter 36', c=CYA)
    save(p.framed(), 'table-stripe-annotated.png')

    p = Panel(R('29-ai-for-approval-suggested-action.png'), (300, 370, 2560, 1000), s=HR, title='Ramp 29 bills for approval (1.73x frame shown at Mobbin scale): 64 px two-line rows')
    p.vdim(320, 644, 756, '64')
    p.box(940, 680, 1139, 724, 'verdict badge 25, fill no border', where='below')
    p.box(2182, 562, 2455, 618, 'Approve 32 outlined')
    p.box(500, 562, 555, 617, 'logo 32', c=CYA, where='below')
    p.box(571, 560, 850, 622, 'name over owner . date', c=CYA)
    p.box(1238, 570, 1430, 611, '"0 of 2 approvals" count, not a meter', c=GRN, where='below')
    save(p.framed(), 'table-ramp-annotated.png')


def drawers_menus():
    p = Panel(M('02-transactions-detail-drawer.jpg'), (1380, 75, 1920, 1200), title='Mercury 02 drawer: floating card, header = context + close only')
    p.box(1412, 90, 1908, 1188, 'panel 372 wide, 8 inset, shadow', c=GRN)
    p.box(1855, 137, 1873, 155, 'close 8 glyph', c=MAG, where='below')
    p.box(1440, 228, 1545, 264, 'amount 28, cents raised')
    p.box(1440, 300, 1455, 394, '', c=CYA)
    p.note(1462, 455, 'timeline: 7px dots + 1px rule', c=CYA)
    p.box(1442, 517, 1545, 532, 'label 12 grey', c=MAG)
    p.box(1442, 543, 1879, 594, 'field 39', c=CYA, where='below')
    p.box(1442, 1040, 1879, 1093, 'composer 40, pinned', c=CYA)
    save(p.framed(), 'drawer-mercury-annotated.png')

    p = Panel(L('18-document-actions-menu.jpg'), (1340, 50, 1910, 490), title='Linear 18 menu: 30 px items, 13 px icons, shortcuts right in grey')
    p.vdim(1352, 69, 110, '30.5', side='right')
    p.box(1377, 81, 1394, 97, '', c=CYA)
    p.box(1612, 81, 1644, 97, 'shortcut 11 grey', c=MAG, where='below')
    p.box(1364, 191, 1688, 232, 'hover = fill, radius 6, inset 6', c=GRN, where='below')
    p.hline(376, 1366, 1688, 'separator, +11', c=CYA)
    save(p.framed(), 'menu-linear-annotated.png')

    p = Panel(M('41-search-command-palette.jpg'), (440, 175, 1480, 905), title='Mercury 41 palette: scope chips, grouped results, keyboard footer')
    p.box(466, 258, 1420, 300, 'scope chips 32, selected = tint', c=CYA)
    p.vdim(470, 426, 482, '42')
    p.box(1320, 195, 1455, 228, 'hand-off to AI ("Command")', c=MAG, where='below')
    p.box(462, 852, 925, 892, 'keys taught in footer', c=GRN)
    save(p.framed(), 'palette-mercury-annotated.png')

    p1 = Panel(M('13-filters-menu-ai-filter.jpg'), (300, 150, 1560, 1070), title='Mercury 13 filters: chips restate filters, AI Filter is just the first row')
    p1.box(668, 166, 849, 208, 'value chip, x to remove', where='above')
    p1.box(1170, 170, 1252, 204, '+1 more', c=CYA, where='below')
    p1.box(541, 325, 782, 362, 'AI Filter: an ordinary row, own glyph', c=GRN, where='below')
    p1.vdim(530, 391, 439, '36')
    p1.box(530, 228, 990, 285, 'plain-words summary of the view', c=CYA, where='below')
    p2 = Panel(L('08-filter-applied-hidden-count.jpg'), (320, 120, 1910, 430), title='Linear 08: segmented filter chip and an honest hidden count')
    p2.box(336, 133, 593, 168, 'field | is | value | x', where='below')
    p2.box(690, 393, 1016, 418, '"14 issues hidden by filters"', c=GRN, where='above')
    p2.box(1556, 333, 1628, 356, 'counts in menu', c=CYA, where='below')
    save(stack([p1, p2]), 'filters-annotated.png')


def buttons_badges_icons():
    sw = []
    specs = [
        (M('01-transactions-table-banking-ai-category.jpg'), (505, 155, 642, 218), 1, 'Mercury Filters\n31 h, r 8, 1px #e3'),
        (M('01-transactions-table-banking-ai-category.jpg'), (1695, 92, 1895, 145), 1, 'Mercury secondary\npill, grey fill'),
        (M('02-transactions-detail-drawer.jpg'), (1446, 12, 1680, 70), 1, 'Mercury Move Money\noutline pill, accent text'),
        (L('02-issue-list-multiselect-action-bar.jpg'), (312, 70, 425, 118), 1, 'Linear view tab\n30 h pill'),
        (L('02-issue-list-multiselect-action-bar.jpg'), (1726, 70, 1775, 118), 1, 'Linear icon btn\n30, 1.15 stroke'),
        (A('02-companies-table-sorted-unsaved.jpg'), (1795, 130, 1902, 182), 1, 'Attio Save\n33 split, blue'),
        (S('09-payments-list-status-filters.jpg'), (1690, 208, 1812, 266), 1, 'Stripe Filter\n36 h'),
        (S('09-payments-list-status-filters.jpg'), (1684, 96, 1874, 140), 1, 'Stripe primary-ish\n30 h, outline'),
        (R('29-ai-for-approval-suggested-action.png'), (2278, 180, 2490, 270), HR, 'Ramp New bill\n46 h, the one fill'),
        (R('29-ai-for-approval-suggested-action.png'), (2175, 555, 2462, 625), HR, 'Ramp row Approve\n32 h outline'),
        (V2 + 'v2-Main.png', (2675, 418, 2812, 497), H, 'V2 Start\n28 h #00fd74 fill'),
        (V2 + 'v2-Main.png', (2650, 520, 2812, 592), H, 'V2 Review\n28 h outline'),
        (V2 + 'v2-Findings.png', (1880, 130, 2030, 200), H, 'V2 Filter\n28 h, 12 px text'),
    ]
    for path, box, s, t in specs:
        sw.append(zoom(path, box, s, 2, t))
    save(stack(sw[:7], True), 'buttons-sheet-1.png')
    save(stack(sw[7:], True), 'buttons-sheet-2.png')

    specs = [
        (M('01-transactions-table-banking-ai-category.jpg'), (585, 518, 668, 557), 1, 'Mercury Failed\n50x20, pink text'),
        (S('09-payments-list-status-filters.jpg'), (596, 336, 708, 374), 1, 'Stripe Succeeded\n76x20'),
        (S('09-payments-list-status-filters.jpg'), (596, 838, 668, 878), 1, 'Stripe Failed'),
        (S('09-payments-list-status-filters.jpg'), (596, 505, 708, 542), 1, 'Stripe Incomplete\ngrey'),
        (L('02-issue-list-multiselect-action-bar.jpg'), (1212, 176, 1340, 220), 1, 'Linear label\n24, 8 dot'),
        (L('02-issue-list-multiselect-action-bar.jpg'), (452, 182, 484, 214), 1, 'Linear status\nglyph 13'),
        (A('02-companies-table-sorted-unsaved.jpg'), (670, 242, 745, 278), 1, 'Attio tag\n48x19 pastel'),
        (A('02-companies-table-sorted-unsaved.jpg'), (900, 246, 1030, 274), 1, 'Attio dot+text\n8 dot'),
        (R('29-ai-for-approval-suggested-action.png'), (935, 676, 1145, 728), HR, 'Ramp verdict\n25, fill only'),
        (R('29-ai-for-approval-suggested-action.png'), (1232, 565, 1436, 616), HR, 'Ramp progress\ncount as text'),
        (V2 + 'v2-Findings.png', (535, 700, 870, 735), H, 'V2 risk: red\ntriangle + text'),
        (V2 + 'v2-Findings.png', (1765, 335, 1900, 470), H, 'V2 proof\ndot-meter'),
    ]
    sw = [zoom(p, b, s, 2, t) for p, b, s, t in specs]
    save(stack(sw[:6], True), 'badges-sheet-1.png')
    save(stack(sw[6:], True), 'badges-sheet-2.png')

    specs = [
        (M('01-transactions-table-banking-ai-category.jpg'), (14, 140, 44, 172), 1, 'Mercury nav\n12.7 glyph\n1.15 stroke'),
        (M('01-transactions-table-banking-ai-category.jpg'), (14, 438, 44, 470), 1, 'Mercury cards'),
        (M('01-transactions-table-banking-ai-category.jpg'), (1518, 460, 1548, 490), 1, 'Mercury AI\nfilled cluster\n13.5, black'),
        (L('02-issue-list-multiselect-action-bar.jpg'), (24, 82, 50, 108), 1, 'Linear nav\n12 glyph\n1.25 stroke'),
        (L('18-document-actions-menu.jpg'), (1372, 76, 1400, 104), 1, 'Linear menu\n13 glyph'),
        (S('09-payments-list-status-filters.jpg'), (26, 104, 56, 134), 1, 'Stripe nav\n15 glyph\n1.35 stroke'),
        (A('02-companies-table-sorted-unsaved.jpg'), (676, 198, 704, 228), 1, 'Attio column\n13 glyph\n1.0 stroke'),
        (A('02-companies-table-sorted-unsaved.jpg'), (858, 198, 884, 226), 1, 'Attio AI\npurple'),
        (R('29-ai-for-approval-suggested-action.png'), (18, 112, 52, 146), HR, 'Ramp nav\n10 glyph\n1.0 stroke'),
        (V2 + 'v2-Findings.png', (38, 120, 84, 168), H, 'V2 home\n12.5 glyph\n1.2 stroke'),
        (V2 + 'v2-Findings.png', (38, 182, 84, 230), H, 'V2 findings'),
        (V2 + 'v2-Findings.png', (2122, 338, 2158, 372), H, 'V2 AI\nfilled star'),
        (V2 + 'v2-Findings.png', (534, 698, 568, 732), H, 'V2 risk\n1.1 stroke red'),
    ]
    sw = [zoom(p, b, s, 4, t) for p, b, s, t in specs]
    save(stack(sw[:7], True), 'icons-sheet-references.png')
    save(stack(sw[7:], True), 'icons-sheet-ramp-v2.png')


def charts_timelines_empty():
    p = Panel(M('21-books-home-charts-shortcuts.jpg'), (300, 210, 1360, 840), title='Mercury 21: number first, comparison in grey, chart as quiet evidence')
    p.box(308, 318, 416, 360, 'figure 28, light weight')
    p.box(308, 365, 500, 385, 'vs prior period, grey', c=CYA, where='below')
    p.box(856, 600, 1344, 612, 'rank bar 3-4 px, no axis', c=GRN, where='below')
    p.note(312, 800, 'x labels 11 grey, 5 faint gridlines, no y axis labels', c=CYA)
    p.box(1260, 570, 1345, 595, 'value + share', c=MAG)
    p2 = Panel(S('01-home-today-chart-tooltip.jpg'), (340, 190, 1370, 500), title='Stripe 01: tooltip compares two periods, % pill, no gridlines')
    p2.box(947, 313, 1234, 417, 'tooltip 216x79, swatch + value right', c=MAG, where='below')
    p2.note(360, 440, '2 px accent line, baseline only', c=CYA)
    save(stack([p, p2]), 'charts-annotated.png')

    p = Panel(S('10-payment-detail-timeline-details-rail.jpg'), (340, 230, 1500, 630), title='Stripe 10 timeline: hollow 11 px dots, 1px rule, date right')
    p.box(354, 297, 371, 315, 'current = filled accent', c=MAG, where='below')
    p.box(354, 396, 371, 418, 'past = hollow grey', c=CYA)
    p.vline(1476, 290, 620, 'dates right-aligned, underlined links', c=GRN)
    p2 = Panel(A('11-company-record-activity-changes.jpg'), (380, 360, 1300, 1090), title='Attio 11 activity: grouped by period, old -> new value diffs')
    p2.box(386, 366, 474, 388, 'period chip', c=CYA)
    p2.box(446, 455, 830, 772, 'attribute diffs, indented', c=MAG, where='below')
    p2.box(440, 780, 608, 816, 'collapse control', c=GRN)
    save(stack([p, p2]), 'timelines-annotated.png')

    p = Panel(M('31-payments-inbox-empty-state.jpg'), (480, 160, 1720, 900), title='Mercury 31 empty: blurred real rows behind two lines and one copyable address')
    p.box(940, 425, 1260, 520, 'title 16 + one instruction', c=MAG, where='below')
    p.box(490, 245, 1710, 280, 'real header stays', c=CYA)
    save(p.framed(), 'empty-mercury-annotated.png')


def v2_side_by_side():
    v = Panel(V2 + 'v2-Findings.png', (521, 245, 2023, 1130), s=H, title='V2 Findings table (2x render shown at Mobbin scale)')
    v.vdim(530, 492, 582, '45')
    v.box(1770, 345, 1870, 460, 'dot-meter: 3 vs 5 dots, 26-45 wide', c=MAG, where='below')
    v.box(1395, 265, 1600, 292, 'filled sparkle in header', c=MAG)
    v.box(535, 700, 572, 735, '', c=MAG)
    v.note(540, 1060, 'risk = red triangle, the only icon in cells', c=MAG)
    v.note(1380, 540, 'AI column = same 13 px grey as data', c=CYA)
    m = Panel(M('01-transactions-table-banking-ai-category.jpg'), (280, 325, 1920, 700), title='Mercury 01 at the same scale: 48 rows, logos, raised cents, status inline after name')
    m.vdim(292, 379, 442, '48')
    m.box(592, 524, 658, 550, 'status rides with the name', c=GRN, where='below')
    l = Panel(L('02-issue-list-multiselect-action-bar.jpg'), (320, 160, 1910, 440), title='Linear 02 at the same scale: 42 rows, no rules, glyph columns fixed width')
    save(stack([v, m, l]), 'v2-vs-table.png')

    a = Panel(V2 + 'v2-Findings.png', (0, 100, 440, 540), s=H, title='V2 nav')
    a.note(10, 510, 'icon 12.5, gap 10, #525252', c=MAG)
    b = Panel(M('01-transactions-table-banking-ai-category.jpg'), (0, 135, 280, 620), title='Mercury nav')
    b.note(10, 600, 'icon 12.7, gap 12, #6a6b6f', c=CYA)
    c = Panel(L('02-issue-list-multiselect-action-bar.jpg'), (0, 75, 300, 530), title='Linear nav')
    c.note(10, 500, 'icon 12, gap 7.5, #454545', c=CYA)
    d = Panel(S('09-payments-list-status-filters.jpg'), (0, 95, 300, 590), title='Stripe nav')
    d.note(10, 560, 'icon 15, gap 13.5, #3b3f48', c=CYA)
    save(stack([a, b, c, d], True), 'v2-vs-nav-icons.png')

    a = Panel(V2 + 'v2-Findings.png', (515, 20, 1610, 104), s=H, title='V2 search well: 34 h, #f4f4f5 fill, filled sparkle, mono kbd')
    b = Panel(M('02-transactions-detail-drawer.jpg'), (296, 8, 1134, 74), title='Mercury: 38 h, white, 1px border, magnifier, keycaps')
    c = Panel(S('09-payments-list-status-filters.jpg'), (346, 8, 822, 66), title='Stripe: 34 h grey fill, magnifier, no AI glyph')
    d = Panel(R('29-ai-for-approval-suggested-action.png'), (470, 6, 2260, 70), s=HR, title='Ramp: grey fill, keycaps first, "Search for anything"')
    save(stack([a, b, c, d]), 'v2-vs-search.png')

    a = Panel(V2 + 'v2-Findings.png', (2100, 330, 2840, 400), s=H, title='V2 AI verdict: filled 4-point star, 9 px, grey')
    b = Panel(M('01-transactions-table-banking-ai-category.jpg'), (1505, 445, 1785, 505), title='Mercury: sparkle cluster only inside the value chip the AI filled')
    c = Panel(M('13-filters-menu-ai-filter.jpg'), (541, 322, 785, 364), title='Mercury: AI Filter as an ordinary menu row')
    d = Panel(A('02-companies-table-sorted-unsaved.jpg'), (690, 195, 1160, 232), title='Attio: tiny purple sparkle marks AI-fillable columns')
    save(stack([a, b, c, d]), 'v2-vs-ai-glyph.png')

    a = Panel(V2 + 'v2-Findings.png', (1765, 255, 1900, 1130), s=H, title='V2 proof dots')
    b = Panel(R('29-ai-for-approval-suggested-action.png'), (1232, 420, 1440, 1180), s=HR, title='Ramp approvals count')
    c = Panel(R('30-ai-bill-review-recommended-queue.png'), (495, 690, 1660, 870), s=HR, title='Ramp 30: labelled 3-step bar')
    d = Panel(L('02-issue-list-multiselect-action-bar.jpg'), (790, 562, 885, 606), title='Linear 0/4')
    save(stack([stack([a, b], True), c, d]), 'v2-vs-proof.png')

    a = Panel(V2 + 'v2-Findings.png', (950, 1175, 1590, 1270), s=H, title='V2 toast: 34 h dark pill, green Undo text, centred in page')
    b = Panel(L('14-undo-toast-chat-deleted.jpg'), (1392, 1098, 1898, 1178), title='Linear: 45 h white card, icon, bordered Undo button, close, bottom-right')
    c = Panel(M('12-drawer-toast-merchant-blocked.jpg'), (790, 1065, 1130, 1150), title='Mercury: dark, 1 line, bottom centre, no action')
    save(stack([a, b, c]), 'v2-vs-toast.png')

    a = Panel(V2 + 'v2-Findings.png', (2050, 0, 2880, 1800), s=H, title='V2 drawer, 1440x900 frame of a 1000 px artboard: actions not pinned')
    a.note(2100, 1700, 'Actions at y 938 on the artboard, 838-876 at 100vh: not sticky', c=MAG)
    a.box(2125, 340, 2840, 410, 'verdict line', c=CYA)
    b = Panel(M('02-transactions-detail-drawer.jpg'), (1380, 75, 1920, 1200), title='Mercury drawer at the same scale')
    save(stack([a, b], True), 'v2-vs-drawer.png')

    a = Panel(V2 + 'v2-Vendor.png', (515, 560, 2110, 975), s=H, title='V2 vendor bars: 3 greys + black, $k axis, no values')
    b = Panel(M('21-books-home-charts-shortcuts.jpg'), (300, 560, 800, 840), title='Mercury: one accent line, faint grid, labels 11 grey')
    save(stack([a, b]), 'v2-vs-chart.png')


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    tables()
    drawers_menus()
    buttons_badges_icons()
    charts_timelines_empty()
    v2_side_by_side()
