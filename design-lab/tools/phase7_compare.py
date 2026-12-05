# Phase 7 review comparisons: V2 vs V3, reference vs recreation, reference vs V3, plus index.md. Re-run after any fix pass.
# Usage: py -3 design-lab/tools/phase7_compare.py          (writes design-lab/09-phase7-review/comparisons/)
#        py -3 design-lab/tools/phase7_compare.py selftest
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from sidebyside import font, wrap  # noqa: E402  (house helpers: Segoe UI / Arial, word wrap)

LAB = Path(__file__).resolve().parent.parent
OUT = LAB / '09-phase7-review' / 'comparisons'
V2 = '02-design-studies/v2-renders/'
V3 = '07-reclaim-v3/screens/'
REF = '01-reference-library/'
WIDTH, MARGIN, GAP, HEAD, MAX_H = 1600, 24, 24, 64, 1500

# ---- Set 1: V2 vs V3 (left = V2, right = V3). Crop boxes are in source pixels.
V2V3 = [
    ('01-shell-home', 'Shell and Home', V2 + 'v2-Main.png', None, V3 + 'home.png',
     'V2 opens on a search box and four equal bold stat figures, with rows stretched across the window. V3 adds a top band '
     'with one hairline across both columns, a "Home" title and a centred column, leads with the next finding and its amount, '
     'and sets the money as separate labelled facts.'),
    ('02-findings', 'Findings table', V2 + 'v2-Findings.png', (0, 0, 2079, 1800), V3 + 'findings.png',
     'V2 (drawer cropped off at its edge) has no page title and one flat list with a dotted "Reclaim\'s read" column. V3 adds '
     'the title, D2 tabs with counts and a toolbar, groups rows into Recoverable / Risk / Prevention, anchors each row on a '
     'vendor mark, and splits the verdict ("Reclaim\'s check") from the status.'),
    ('03-drawer', 'Finding drawer', V2 + 'v2-Findings.png', None, V3 + 'findings-drawer.png',
     'V2\'s drawer is flush to the window and full height, with no decision buttons in view (they follow the content). V3\'s is an inset panel under '
     'the band with a queue header, a verdict sentence with reasons, the two-payment proof ledger, the quick check, and a '
     'pinned Confirm / Needs info / Dismiss footer.'),
    ('04-recovery', 'Recovery (Sierra Coffee Supply)', V2 + 'v2-Recovery.png', None, V3 + 'recovery-sierra.png',
     'V2 repeats the money as four equal stat figures and puts a reply box on top of the activity. V3 states the status '
     '("Partly returned"), carries each amount once on a four-step money line, shows the vendor email thread and the drafted '
     'reply as one object, and moves facts and activity to the right rail.'),
    ('05-approvals', 'Approval (Marco, phone 390x844)', V2 + 'v2-Approval.png', None, V3 + 'approve-phone.png',
     'Both are the approver\'s phone page. V2 shows no decision buttons in the 844 px screen (they follow the content). V3 pins '
     '"Approve and send" and "Reject" with the 30-second undo line, and adds the request status, raised cents and the email\'s '
     'From / To / Subject.'),
    ('06-vendors', 'Vendor profile (Sierra)', V2 + 'v2-Vendor.png', None, V3 + 'vendor-page.png',
     'V2 has no vendor header: the page starts at the chart, November is a black bar and a "Worth a look" rail sits beside it. '
     'V3 adds the header with list position, terms and tabs with counts, one figure with a written reading beside a grey-history '
     'chart (November in risk ink), a facts rail and the open findings.'),
    ('07-ask', 'Ask on the Sierra vendor page', V2 + 'v2-Vendor.png', None, V3 + 'vendor-page-ask.png',
     'V2\'s answer ("How much have we paid Sierra this year?") floats in a popover over the chart it explains. V3 '
     '("Why is Sierra\'s November so high?") docks Ask Reclaim beside the page, writes the question '
     'then the answer left-aligned with record chips, and offers a filter as a proposal a person applies.'),
]
V2_MISSING = [
    ('Payments', 'payments.png', 'no V2 payments screen exists in `02-design-studies/v2-renders/` (V2 shows payments only as a table on the vendor page)'),
    ('Insights', 'insights.png', 'no V2 insights screen exists (V2 has an Insights nav item and a "Worth a look" rail on the vendor page, but no page)'),
    ('Settings', 'settings.png', 'no V2 settings screen exists'),
    ('Approvals inbox (desktop)', 'approvals.png', 'V2 has only the phone approval page, so the approvals pair above uses the phone; the desktop inbox has no V2 match'),
]

# ---- Set 2: reference vs recreation (internal only). Captions come from the Phase 5 table.
RECREATIONS = ['mercury-24-home-shell', 'mercury-25-insights', 'mercury-01-table', 'mercury-02-drawer', 'linear-19-project',
               'linear-36-settings', 'ramp-39-approval', 'attio-27-ask-panel', 'perplexity-05-answer']

# ---- Set 3: primary reference (03-targeted-references) vs the V3 screen it informed.
REFV3 = [
    ('01-shell', 'Shell and navigation', 'mercury/24-home-new-shell.jpg', 'home.png',
     'Taken (structure): sidebar on a faint step with the workspace switcher on top, search in a top band whose hairline runs '
     'across both columns, a centred content column. Not taken: the indigo outlined button, the 205 sidebar, 38 nav pitch and '
     '60 band (V3 sets 224, 36, 48), Mercury\'s blue-violet greys.'),
    ('02-home', 'Home', 'mercury/48-home-money-movement-top-spend.jpg', 'home.png',
     'Taken (structure, type): titled sections, each led by one labelled regular-weight figure with raised cents, and short '
     'lists that end in a link instead of growing. Not taken: two matched big numbers that invite adding up (D2), the '
     'indigo/green money colours, masked balances.'),
    ('03-findings', 'Findings table', 'mercury/01-transactions-table-banking-ai-category.jpg', 'findings.png',
     'Taken (structure, density, type): title top-left over a chip toolbar on one left edge, a round mark as the row anchor, '
     'tabular amounts on one right edge. Not taken: the per-row category select, the money in/out summary strip, the AI '
     'category chip (V3 writes the suggestion as text in "Reclaim\'s check").'),
    ('04-drawer', 'Finding drawer', 'mercury/02-transactions-detail-drawer.jpg', 'findings-drawer.png',
     'Taken (structure, type): an inset floating panel over the table under the band, the selected row filled, a large amount '
     'with raised cents, facts with no rules between them. Not taken: the close-only header (V3 uses a queue header), the GL '
     'select, receipt drop zone and bottom composer (V3 pins the decision footer), the 375 width.'),
    ('05-recovery', 'Recovery workspace', 'linear/19-project-overview-update-progress.jpg', 'recovery-sierra.png',
     'Taken (structure): main column plus a right rail, a title block with a one-line description, properties and dated '
     'activity (actor, verb, date) in the rail. Not taken: the inset canvas frame, the burn-up chart (V3 shows the Requested > '
     'Agreed > Returned > Outstanding money line), coloured priority glyphs.'),
    ('06-approvals', 'Approval decision', 'ramp/39-ai-request-approver-recommendation.png', 'approve-phone.png',
     'Taken (order, AI pattern): amount and payee first, the verdict sentence directly above its reasons as bullets, the '
     'decision pinned at the bottom with Approve filled. Not taken: Ramp\'s green/red button pair (V3: one green fill, Reject '
     'outlined), the bold verdict, coloured dots, the 40 px title. V3 adds the email the approval sends.'),
    ('07-payments', 'Payment records', 'mercury/03-books-transactions-drawer.jpg', 'payments-panel.png',
     'Taken (density, panel): a dense records grid under filter chips, and a side panel with a queue header (up / down, '
     'position, close), the amount and a two-column label/value grid. Not taken: the lavender full-height sheet, the AI promo '
     'banner, the uppercase eyebrow, numeric dates, dropping the $.'),
    ('08-vendors', 'Vendor profile', 'attio/34-person-record-overview-highlights-prev-next.jpg', 'vendor-page.png',
     'Taken (structure): a header strip with list position ("1 of 10") and up / down, tabs carrying counts, a label/value '
     'facts column. Not taken: highlight cards as the main content (V3 leads with one figure, the chart and the reading), '
     'coloured object icons. Check: V3 adds an "Ask about Sierra" action in the record '
     'header, though the map kept Ask in the shell only.'),
    ('09-analytics', 'Spending analytics', 'mercury/21-books-home-charts-shortcuts.jpg', 'insights-lower.png',
     'Taken (structure, density): borderless columns, each a small section title and a ranked list with a thin inline bar and a '
     'percentage. Not taken: cash, revenue and margin lenses, the trend line, in-vs-out bars. V3 has no separate analytics page; '
     'spending analytics is the lower half of Insights.'),
    ('10-insights', 'Proactive insights', 'mercury/25-insights-cashflow-ai-trends.jpg', 'insights.png',
     'Taken (AI pattern): the reading is permanent page content, written sentences with inline record chips next to the data. '
     'Not taken: the indigo/pink series, masked values, three figures that read as in - out = net. V3 opens on a list of noticed '
     'items with actions; the chart-beside-reading part is lower on the page.'),
    ('11-contextual-ai', 'Contextual AI (docked Ask Reclaim)', 'attio/27-workflow-built-by-ask-attio.jpg', 'vendor-page-ask.png',
     'Taken (geometry, AI pattern): a full-height panel docked right with one rule and its header on the page\'s band line; the '
     'answer, then follow-up suggestions above a composer that carries the open object as a chip; the change offered for a '
     'person to apply. Not taken: the workflow canvas, the blue Publish fill.'),
    ('12-ai-workspace', 'AI investigation workspace', 'linear/38-ask-linear-worked-for-collapsed-trace.jpg', 'ask.png',
     'Taken (type, AI pattern): the work trace collapsed to one grey line, the answer as plain document type with no bubble, '
     'the composer at the bottom. Not taken: the right-aligned prompt block (V3 sets the question as the left-aligned page heading), the ~770 column, '
     'deep nested bullets. V3 adds a sources and earlier-questions rail.'),
    ('13-settings', 'Settings', 'linear/36-settings-team-ai-section-danger-zone.jpg', 'settings-ai.png',
     'Taken (structure, type): sections as a small heading with a one-line explanation, then rows of title, description and '
     'the control on the right; AI as ordinary settings groups. Not taken: settings replacing the app sidebar (V3 keeps the nav '
     'and uses tabs), bordered row groups (rules only), the inset canvas frame. Check: V3 also '
     'drops the centred column and the row icons the map took.'),
]


def load(rel, box=None):
    im = Image.open(LAB / rel).convert('RGB')
    if box:
        return im.crop(box)
    if rel.startswith(REF) and im.width == 1920 and im.height > 1300:
        # Mobbin captures carry a dark caption band at the bottom; cut at its first row.
        a = np.asarray(im.convert('L'))[1100:].mean(1)
        dark = np.nonzero(a < 80)[0]
        if len(dark):
            im = im.crop((0, 0, im.width, 1100 + int(dark[0])))
    return im


def pair(left, right, llabel, rlabel, lsrc, rsrc, caption, out):
    """Two images at one height, header strip naming each side, caption underneath. Returns the saved size."""
    avail = WIDTH - 2 * MARGIN - GAP
    h = min(MAX_H, int(avail / (left.width / left.height + right.width / right.height)))
    a = left.resize((round(left.width * h / left.height), h), Image.LANCZOS)
    b = right.resize((round(right.width * h / right.height), h), Image.LANCZOS)
    W = 2 * MARGIN + GAP + a.width + b.width
    cf, lf, sf = font(18), font(19, True), font(13)
    probe = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    lines = wrap(probe, caption, cf, W - 2 * MARGIN)
    H = HEAD + h + 16 + len(lines) * 26 + 18
    img = Image.new('RGB', (W, H), (250, 250, 249))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, HEAD - 10], fill=(236, 236, 233))
    xb = MARGIN + a.width + GAP
    for x, lab, src, w in ((MARGIN, llabel, lsrc, a.width), (xb, rlabel, rsrc, b.width)):
        d.text((x, 9), lab, font=lf, fill=(20, 20, 20))
        s = src if d.textlength(src, font=sf) <= w else '...' + src[-int(w / 7.5):]
        d.text((x, 34), s, font=sf, fill=(110, 110, 110))
    img.paste(a, (MARGIN, HEAD))
    img.paste(b, (xb, HEAD))
    for x, im in ((MARGIN, a), (xb, b)):
        d.rectangle([x - 1, HEAD - 1, x + im.width, HEAD + h], outline=(190, 190, 186))
    for i, line in enumerate(lines):
        d.text((MARGIN, HEAD + h + 14 + i * 26), line, font=cf, fill=(40, 40, 40))
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out)
    return img.size


def phase5_verdicts():
    rows = {}
    for line in (LAB / '05-fidelity-validation/quality-reports/README.md').read_text(encoding='utf-8').splitlines():
        cells = [c.strip().replace('**', '').replace('`', '') for c in line.strip().strip('|').split('|')]
        if len(cells) == 5 and cells[0] in RECREATIONS:
            rows[cells[0]] = cells
    return rows


def run():
    index = {'v2-v3': [], 'ref-recreation': [], 'ref-v3': []}
    missing = []

    def make(group, name, lrel, lbox, rrel, llabel, rlabel, caption):
        for rel in (lrel, rrel):
            if not (LAB / rel).exists():
                missing.append(f'{group}/{name}.png: source missing, {rel}')
                return
        out = OUT / group / f'{name}.png'
        size = pair(load(lrel, lbox), load(rrel), llabel, rlabel,
                    lrel + (f' (crop {lbox})' if lbox else ''), rrel, caption, out)
        index[group].append((f'{group}/{name}.png', llabel, rlabel, caption))
        print(out.relative_to(LAB), size)

    for name, exp, l, lbox, r, cap in V2V3:
        make('v2-v3', f'v2v3-{name}', l, lbox, r, f'V2 · {exp}', f'Reclaim V3 · {exp}', cap)

    verdicts = phase5_verdicts()
    for rid in RECREATIONS:
        v = verdicts.get(rid)
        cap = (f'Phase 5 verdict: {v[3]}; round 1: {v[2]}; scale {v[1]}.' + (f' {v[4]}.' if v[4] else '')) if v \
            else 'Phase 5 verdict: not found in 05-fidelity-validation/quality-reports/README.md.'
        base = f'04-coded-recreations/{rid}/'
        make('ref-recreation', f'rec-{rid}', base + 'ref.png', None, base + 'render.png',
             f'Reference · {rid}', f'Recreation (internal) · {rid}', cap)

    for name, exp, ref, v3, cap in REFV3:
        make('ref-v3', f'refv3-{name}', REF + ref, None, V3 + v3, f'Reference · {ref.split("/")[0]} {ref.split("/")[1][:2]}',
             f'Reclaim V3 · {exp}', cap)

    write_index(index, missing)
    if missing:
        print('MISSING:', *missing, sep='\n  ')


def write_index(index, missing):
    sets = [
        ('v2-v3', '1. V2 vs Reclaim V3',
         'One image per experience where both a V2 render (`02-design-studies/v2-renders/`) and a V3 screen '
         '(`07-reclaim-v3/screens/`) exist. Left is V2, right is V3.'),
        ('ref-recreation', '2. Reference vs coded recreation (internal only)',
         'The 9 Phase 4 recreations, `ref.png` beside `render.png`, with the Phase 5 verdict from '
         '`05-fidelity-validation/quality-reports/README.md`. **Recreations are internal: never publish these or put them in an Artifact.**'),
        ('ref-v3', '3. Reference vs Reclaim V3',
         'For each of the 13 experiences, the primary reference from `03-targeted-references/` beside the V3 screen it informed. '
         'Captions name what was taken and what was deliberately not taken (from the experience file, checked against the V3 screen). '
         '**These contain third-party screenshots: keep them inside design-lab.**'),
    ]
    md = ['# Phase 7 comparison images', '',
          'Generated by `py -3 design-lab/tools/phase7_compare.py` (run from the repo root, or anywhere). '
          'Re-run it after any fix pass: every image is rebuilt from the source files. Each image has a header strip naming both '
          'sides and their source files, both sides at one height, and the caption below it.', '']
    for key, title, intro in sets:
        md += [f'## {title}', '', intro, '']
        for path, l, r, cap in index[key]:
            md += [f'- [`{path}`]({path}): **{l}** vs **{r}**. {cap}']
        if key == 'v2-v3':
            md += ['', 'Experiences with no V2 match (not built, nothing invented):', '']
            md += [f'- **{exp}** (V3 `{v3}`): {why}.' for exp, v3, why in V2_MISSING]
            md += ['', 'The V2 findings render has the drawer open, so the Findings pair crops V2 at the drawer edge and the '
                   'drawer pair uses the full render. The V2 vendor render has the Ask answer open, so it serves both the vendors '
                   'and the Ask pairs.']
        md.append('')
    if missing:
        md += ['## Missing sources at last run', ''] + [f'- {m}' for m in missing] + ['']
    (OUT / 'index.md').write_text('\n'.join(md), encoding='utf-8')
    print((OUT / 'index.md').relative_to(LAB))


def selftest():
    import tempfile
    t = Path(tempfile.mkdtemp())
    size = pair(Image.new('RGB', (2880, 1800), 'white'), Image.new('RGB', (1170, 2532), 'white'),
                'L', 'R', 'a.png', 'b.png', 'caption ' * 60, t / 'o.png')
    assert size[0] <= WIDTH, size
    a, b = Image.new('RGB', (2880, 1800)), Image.new('RGB', (2880, 1800))
    assert pair(a, b, 'L', 'R', 'a', 'b', 'c', t / 'p.png')[0] in range(WIDTH - 2, WIDTH + 1)
    assert phase5_verdicts(), 'Phase 5 table not parsed'
    print('ok')


if __name__ == '__main__':
    selftest() if sys.argv[1:] == ['selftest'] else run()
