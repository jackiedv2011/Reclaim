"""Draws the annotated spacing/layout overlays and V2-vs-reference side-by-sides for 02-design-studies/spacing-and-layout.md.
Run from design-lab/: py -3 tools/spacing_overlays.py  (anchors were found with layout_measure.py; labels are CSS px)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from layout_measure import *
from PIL import Image, ImageDraw

OUT = "02-design-studies/evidence/spacing"
os.makedirs(OUT, exist_ok=True)
R = "01-reference-library/"
V2 = "02-design-studies/v2-renders/"
MAG, CYA, GRN, ORG = (230, 0, 90), (0, 150, 200), (0, 140, 60), (230, 120, 0)

def css(px, S):
    v = px / S
    return f"{v:.0f}" if abs(v - round(v)) < 0.26 else f"{v:.1f}"

def annotate(path, band, S, items, out, crop=None, scale_to_css=True, title=None):
    im = load(path, band, crop)
    if scale_to_css and S != 1:
        im = im.resize((round(im.width / S), round(im.height / S)), Image.LANCZOS)
        k = 1 / S
    else:
        k = 1
    ox, oy = (crop[0], crop[1]) if crop else (0, 0)
    d = ImageDraw.Draw(im)
    P = lambda x, y: ((x - ox) * k, (y - oy) * k)
    for it in items:
        kind = it[0]
        if kind == "h":  # horizontal dimension x0..x1 at y
            _, x0, x1, y, *lab = it
            (a, yy), (b, _) = P(x0, y), P(x1, y)
            hdim(d, a, b, yy, (lab[0] if lab else "") + css(x1 - x0, S))
        elif kind == "v":
            _, x, y0, y1, *lab = it
            (xx, a), (_, b) = P(x, y0), P(x, y1)
            vdim(d, xx, a, b, (lab[0] if lab else "") + css(y1 - y0, S))
        elif kind == "align":  # alignment guide
            _, x, *lab = it
            xx, _ = P(x, 0)
            d.line((xx, 0, xx, im.height), fill=CYA, width=1)
            if lab: label(d, (xx + 3, im.height - 22), lab[0], CYA, 13)
        elif kind == "hguide":
            _, y, *lab = it
            _, yy = P(0, y)
            d.line((0, yy, im.width, yy), fill=ORG, width=1)
            if lab: label(d, (4, yy + 2), lab[0], ORG, 13)
        elif kind == "box":
            _, x0, y0, x1, y1, *lab = it
            a, b = P(x0, y0), P(x1, y1)
            d.rectangle((*a, *b), outline=GRN, width=2)
            if lab: label(d, (a[0] + 4, a[1] + 4), lab[0], GRN, 14)
        elif kind == "note":
            _, x, y, text = it
            label(d, P(x, y), text, MAG, 14)
    if title:
        bar = Image.new("RGB", (im.width, 30), (24, 24, 24))
        ImageDraw.Draw(bar).text((8, 6), title, fill=(255, 255, 255), font=font(15))
        full = Image.new("RGB", (im.width, im.height + 30), (255, 255, 255))
        full.paste(bar, (0, 0)); full.paste(im, (0, 30)); im = full
    if out:
        im.save(f"{OUT}/{out}")
    return im

def side_by_side(panels, out, gap=16):
    h = max(p.height for p in panels); w = sum(p.width for p in panels) + gap * (len(panels) - 1)
    canvas = Image.new("RGB", (w, h), (200, 200, 200)); x = 0
    for p in panels:
        canvas.paste(p, (x, 0)); x += p.width + gap
    canvas.save(f"{OUT}/{out}")

M = 1.3333
# ---------- per-product overlays (whole app area, scaled to 1 CSS px = 1 image px) ----------
merc02 = R + "mercury/02-transactions-detail-drawer.jpg"
annotate(merc02, 120, M, [
    ("h", 0, 273, 30, "sidebar "), ("v", 1300, 0, 80, "top bar "), ("hguide", 80),
    ("h", 273, 305, 150, "gutter "), ("v", 340, 334, 386, "header "), ("v", 340, 386, 449, "row "), ("v", 340, 449, 513, "row "),
    ("v", 250, 213, 259, "nav pill "), ("v", 180, 279, 330, "nav pitch "),
    ("h", 1411, 1910, 1060, "drawer "), ("v", 1660, 80, 90, "inset "), ("h", 1910, 1920, 300, ""), ("h", 1411, 1444, 230, "pad "),
    ("align", 305, "page edge"), ("align", 349, "first text col"), ("align", 1444, "drawer text"),
    ("note", 560, 1060, "row hairlines run full-bleed 274 -> drawer; text sits at gutter"),
], "01-mercury-02-shell-table-drawer.png", title="Mercury 02 transactions + drawer (M: E 1.333 px/CSS px)")

annotate(R + "mercury/24-home-new-shell.jpg", 120, M, [
    ("h", 0, 273, 1000, "sidebar "), ("h", 273, 482, 820, "margin "), ("h", 482, 1712, 1170, "max-width column "),
    ("h", 1712, 1920, 820, "margin "), ("h", 1082, 1112, 640, "gap "), ("h", 482, 513, 300, "pad "),
    ("v", 1000, 258, 795, "card "), ("align", 482), ("align", 1712), ("hguide", 80, "top bar 60"),
], "02-mercury-24-home-centered-column.png", title="Mercury 24 home: centred max-width column")

annotate(R + "linear/05-project-issues-grouped.jpg", 120, M, [
    ("h", 0, 309, 760, "sidebar "), ("v", 1700, 0, 10, "inset "), ("v", 1600, 10, 66, "header "), ("hguide", 66),
    ("v", 1300, 122, 167, "group hdr "), ("v", 1300, 180, 236, "row "), ("v", 1300, 236, 292, "row "),
    ("v", 260, 85, 122, "nav "), ("h", 310, 365, 220, "indent "), ("h", 1898, 1909, 175, ""),
    ("align", 336, "header text"), ("align", 365, "row text"),
    ("note", 700, 620, "no row dividers: 42-px pitch + whitespace only"),
], "03-linear-05-list-rhythm.png", title="Linear 05 grouped list: inset canvas, 42 rows, no dividers")

annotate(R + "linear/09-issue-detail-subissues.jpg", 120, M, [
    ("h", 389, 1411, 880, "main column "), ("h", 1411, 1495, 700, "gap "), ("h", 1495, 1899, 640, "properties "),
    ("h", 310, 389, 140, "pad "), ("align", 389, "title/body/activity"), ("align", 1517, "panel text"),
    ("v", 1450, 380, 426, "sub-issue "),
], "04-linear-09-detail-columns.png", title="Linear 09 issue detail: 766 main + 303 panel")

annotate(R + "attio/01-companies-table.jpg", 120, M, [
    ("h", 0, 348, 900, "sidebar "), ("v", 1000, 0, 61, "bar "), ("v", 1100, 61, 123, "bar "), ("v", 1200, 123, 188, "bar "),
    ("v", 1400, 237, 283, "header "), ("v", 1400, 283, 329, "row "), ("hguide", 61), ("hguide", 123), ("hguide", 188),
    ("h", 348, 665, 800, "col "), ("h", 665, 1260, 800, "col "), ("h", 1260, 1488, 800, "col "), ("h", 1488, 1761, 800, "col "),
    ("align", 415, "name"), ("align", 684, "cells"),
], "05-attio-01-grid.png", title="Attio 01 companies: three 46-49 bars, 34 rows, full grid")

annotate(R + "stripe/09-payments-list-status-filters.jpg", 120, M, [
    ("h", 0, 303, 640, "sidebar "), ("h", 303, 355, 270, "gutter "), ("h", 1869, 1920, 270, "gutter "),
    ("v", 1880, 326, 382, "row "), ("v", 1880, 382, 438, "row "), ("v", 1300, 213, 262, "pills "),
    ("v", 1500, 0, 105, "to title "), ("hguide", 192, "tabs line"), ("hguide", 326, "table top"),
    ("align", 355, "page edge = checkbox"), ("note", 900, 1100, "footer '1-13 of 13 results' closes the table"),
], "06-stripe-09-list.png", title="Stripe 09 payments: symmetric 39 gutters, 42 rows, footer")

annotate(R + "stripe/10-payment-detail-timeline-details-rail.jpg", 120, M, [
    ("h", 356, 1475, 960, "main "), ("h", 1475, 1538, 800, "gap "), ("h", 1538, 1820, 1000, "rail "),
    ("align", 356), ("align", 1538, "rail labels"), ("note", 1540, 1070, "label/value pairs, no dividers"),
], "07-stripe-10-detail-rail.png", title="Stripe 10 payment detail: main + 211 rail")

annotate(R + "ramp/29-ai-for-approval-suggested-action.png", 0, 2, [
    ("h", 0, 380, 1150, "sidebar "), ("v", 2300, 0, 78, "top "), ("v", 2200, 78, 391, "title zone "),
    ("v", 2200, 391, 475, "toolbar "), ("v", 2420, 475, 531, "hdr "), ("v", 2420, 531, 645, "row "), ("v", 2420, 645, 757, "row "),
    ("h", 380, 480, 250, "gutter "), ("align", 480, "title"), ("align", 500, "row avatar"),
], "08-ramp-29-bills-approval.png", title="Ramp 29 Bill Pay for approval (E: 2x video frame)")

annotate(R + "ramp/06-vendor-profile-bills-pos.png", 0, 2, [
    ("h", 108, 2151, 1720, "table "), ("h", 2151, 2283, 470, "gap "), ("v", 2200, 627, 755, "row "),
    ("v", 2200, 561, 627, "hdr "), ("v", 3050, 586, 642, "kv "), ("v", 3050, 642, 698, "kv "),
    ("align", 2283, "labels"), ("align", 2540, "values"), ("note", 2300, 900, "kv pairs: no dividers"),
], "09-ramp-06-vendor-profile.png", title="Ramp 06 vendor profile: bordered table + kv rail (E: 2x)")

# ---------- V2 overlays ----------
v2f = V2 + "v2-Findings.png"
annotate(v2f, 0, 2, [
    ("h", 0, 440, 900, "sidebar "), ("h", 440, 522, 300, "gutter L "), ("h", 2023, 2082, 300, "R "),
    ("v", 1700, 28, 95, "search "), ("hguide", 206, "tab underline"), ("v", 1800, 246, 312, "th "), ("v", 1800, 312, 402, "row "),
    ("v", 160, 133 - 18, 196 - 18, "nav "), ("h", 2082, 2880, 1300, "drawer "), ("h", 2082, 2132, 120, "pad "),
    ("v", 2300, 502, 568, "kv "), ("align", 522, "search/tabs"), ("align", 544, "cell text"), ("align", 2132),
    ("hguide", 1122, "table ends, no footer"),
    ("note", 600, 1450, "29% of the height below the last row is empty"),
], "10-v2-findings-overlay.png", title="V2 Findings (2x render): measured")
annotate(V2 + "v2-Main.png", 0, 2, [
    ("h", 522, 2799, 1100, "content (no max-width) "), ("h", 440, 522, 300, "gutter "),
    ("h", 841, 1337, 640, "dead gap "), ("h", 1552, 1976, 700, "dead gap "), ("h", 522, 1804, 420, "KPI row "),
    ("v", 2400, 408, 506, "row "), ("hguide", 1012, "content ends at 506 of 900"),
], "11-v2-main-overlay.png", title="V2 Home (2x): 1139-px rows, KPI row ends at 870")

# ---------- side-by-sides (all normalised to 1 image px = 1 CSS px) ----------
# 1. top band shared across sidebar and main
side_by_side([
    annotate(v2f, 0, 2, [("hguide", 55, "sidebar name centre 27.8"), ("hguide", 62, "search centre 30.8"), ("h", 440, 522, 150, "")], None, crop=(0, 0, 1800, 260), title="V2: no top bar; centres miss by 3"),
    annotate(merc02, 120, M, [("hguide", 80, "one 60-px band"), ("hguide", 40, "centre")], None, crop=(0, 0, 1200, 173), title="Mercury: 60 top bar spans both"),
    annotate(R + "linear/01-issue-list-backlog-light.jpg", 120, M, [("hguide", 38, "centre 28.5 both"), ("hguide", 66, "42 header")], None, crop=(0, 0, 1200, 173), title="Linear: same centre line"),
], "sbs-1-top-band.png")

# 2. table rows
side_by_side([
    annotate(v2f, 0, 2, [("v", 1990, 246, 312, ""), ("v", 1990, 312, 402, ""), ("v", 1990, 402, 492, ""), ("align", 522), ("align", 544)], None, crop=(500, 180, 2040, 760), title="V2 32 th / 45 rows, cell pad 10"),
    annotate(R + "mercury/01-transactions-table-banking-ai-category.jpg", 120, M, [("v", 1880, 326, 378, ""), ("v", 1880, 378, 442, ""), ("v", 1880, 442, 505, ""), ("align", 310), ("align", 354)], None, crop=(278, 300, 1920, 690), title="Mercury 39 hdr / 48 rows, full-bleed lines"),
    annotate(R + "stripe/09-payments-list-status-filters.jpg", 120, M, [("v", 1860, 270, 326, ""), ("v", 1860, 326, 382, ""), ("v", 1860, 382, 438, ""), ("align", 355)], None, crop=(303, 260, 1920, 650), title="Stripe 42 rows, inset to gutters"),
], "sbs-2-table-rows.png")

# 3. drawers / side panels
side_by_side([
    annotate(v2f, 0, 2, [("h", 2082, 2880, 1400, ""), ("h", 2082, 2132, 300, ""), ("v", 2300, 502, 568, "kv "), ("v", 2300, 568, 636, "kv ")], None, crop=(1960, 0, 2880, 1800), title="V2 399 (27.7%), full height, ruled kv"),
    annotate(merc02, 120, M, [("h", 1411, 1910, 1100, ""), ("h", 1411, 1444, 300, ""), ("v", 1700, 80, 90, ""), ("hguide", 481, "section rule"), ("hguide", 688, "Notes box border, not a rule")], None, crop=(1330, 0, 1920, 1200), title="Mercury 374 card, 8 inset, 2 section rules only"),
    annotate(R + "linear/22-projects-table-health-panel.jpg", 120, M, [("h", 1406, 1898, 1000, "")], None, crop=(1330, 0, 1920, 1200), title="Linear 369 panel in canvas"),
    annotate(R + "airwallex/17-transfer-detail-drawer.jpg", 120, M, [("h", 1310, 1920, 1000, "")], None, crop=(1240, 0, 1920, 1205), title="Airwallex 458 (31.8%)"),
], "sbs-3-drawers.png")

# 4. width discipline: home
side_by_side([
    annotate(V2 + "v2-Main.png", 0, 2, [("h", 522, 2799, 1300, ""), ("h", 841, 1337, 640, "gap ")], None, crop=(440, 0, 2880, 1800), title="V2 home: rows stretch 1139"),
    annotate(R + "mercury/24-home-new-shell.jpg", 120, M, [("h", 482, 1712, 1170, ""), ("h", 273, 482, 820, ""), ("h", 1712, 1920, 820, "")], None, crop=(273, 0, 1920, 1200), title="Mercury home: 922 column centred"),
], "sbs-4-width-discipline.png")

# 5. left edges / alignment lines
def align_panel(path, band, S, box, gap, title):
    g = gray(load(path, band)); x0, y0, x1, y1 = box
    segs = segments(g, x0, x1, y0, y1, gap=gap)
    items = [("align", x, f"{css(x - x0, S)} ({n})") for x, n in alignment_lines(segs)]
    items += [("box", s[2], s[0], s[3], s[1]) for s in segs]
    return annotate(path, band, S, items, None, crop=(x0, y0, x1, y1), title=title)
side_by_side([
    align_panel(v2f, 0, 2, (442, 0, 2040, 1300), 36, "V2 Findings list: text blocks + shared left edges"),
    align_panel(merc02, 120, M, (275, 82, 1408, 1100), 24, "Mercury 02 list: same method"),
], "sbs-5-left-edges.png")

# 6. how a list ends
side_by_side([
    annotate(v2f, 0, 2, [("hguide", 1122, "last row; no count/total")], None, crop=(442, 900, 2040, 1800), title="V2: table just stops"),
    annotate(R + "mercury/02-transactions-detail-drawer.jpg", 120, M, [("hguide", 1021), ("hguide", 1110, "count + pager")], None, crop=(275, 760, 1408, 1200), title="Mercury: '10 Transactions < >'"),
    annotate(R + "ramp/29-ai-for-approval-suggested-action.png", 0, 2, [("hguide", 1270, "1-7 of 7 bills . $634,235.35 total")], None, crop=(382, 860, 2560, 1322), title="Ramp: count + money total"),
], "sbs-6-list-endings.png")
print("written:", sorted(os.listdir(OUT)))
