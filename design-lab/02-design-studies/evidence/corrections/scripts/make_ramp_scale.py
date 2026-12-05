# Builds evidence/corrections/ramp-scale-calibration.png: the same Ramp UI strings cropped at native image px from docs 06, docs 01, video frames 29/30 and docs 39, with measured widths. Run from design-lab/.
from PIL import Image, ImageDraw, ImageFont
R = '01-reference-library/ramp/'
def f(s, b=False):
    try: return ImageFont.truetype('segoeuib.ttf' if b else 'segoeui.ttf', s)
    except OSError: return ImageFont.load_default()
rows = [
 ('"Overview" tab', [('06 docs (anchor 2.00x)', '06-vendor-profile-bills-pos.png', (109, 315, 229, 337)),
                     ('01 docs', '01-bills-drafts-shell-saved-views.png', (614, 393, 722, 411)),
                     ('29 video', '29-ai-for-approval-suggested-action.png', (481, 341, 584, 359)),
                     ('30 video', '30-ai-bill-review-recommended-queue.png', (506, 226, 610, 244)),
                     ('39 docs', '39-ai-request-approver-recommendation.png', (189, 422, 285, 440))]),
 ('"Amount" column header', [('06 docs', '06-vendor-profile-bills-pos.png', (1756, 586, 1839, 603)),
                            ('01 docs', '01-bills-drafts-shell-saved-views.png', (1605, 638, 1680, 653))]),
 ('"Recurring bills" button label', [('01 docs', '01-bills-drafts-shell-saved-views.png', (2459, 272, 2618, 295)),
                                    ('29 video', '29-ai-for-approval-suggested-action.png', (2045, 216, 2198, 239))]),
 ('Bill row, rule to rule (two-line in 01 and 29; fixed one-or-two-line height in 06)', [('06 docs', '06-vendor-profile-bills-pos.png', (100, 754, 700, 883)),
                                      ('01 docs', '01-bills-drafts-shell-saved-views.png', (380, 789, 1000, 905)),
                                      ('29 video', '29-ai-for-approval-suggested-action.png', (380, 757, 1000, 869))]),
]
pad, W = 24, 1900
blocks = []
for title, items in rows:
    crops = [(lab, Image.open(R + p).convert('RGB').crop(b)) for lab, p, b in items]
    h = max(c.height for _, c in crops) + 70
    im = Image.new('RGB', (W, h + 40), (250, 250, 250)); d = ImageDraw.Draw(im)
    d.text((pad, 6), title, font=f(20, True), fill=(20, 20, 20))
    x = pad
    for lab, c in crops:
        im.paste(c, (x, 40)); d.rectangle([x - 1, 39, x + c.width, 40 + c.height], outline=(220, 20, 60))
        dim = '%d px wide' % c.width if c.height < 60 else '%d px tall' % c.height
        d.text((x, 46 + c.height), lab, font=f(15, True), fill=(20, 20, 20)); d.text((x, 66 + c.height), dim + ' (image px)', font=f(15), fill=(60, 60, 60))
        x += max(c.width, 190) + pad
    blocks.append(im)
foot = Image.new('RGB', (W, 120), (250, 250, 250)); d = ImageDraw.Draw(foot)
for i, t in enumerate(['Same strings, native pixels, no rescaling. 01 = 0.90 x 06 (Overview 108/120, Amount 75/83); video 29/30 = 0.96 x 01 (Overview 103-104/108, Recurring bills 153/159, row 111.5/116);',
                       '39 = 0.925 x video 30 (Overview 96/104, Reject 63/68). With 06 as the 2.00x anchor: 01 = 1.80x, video ayjnY1g6XLo frames = 1.73x, 39 = 1.60x.',
                       'Cross-check: the bill row is 64 CSS px in all three (06: 128/2.00, 01: 116/1.80, 29: 111.5/1.73).']):
    d.text((pad, 8 + i * 30), t, font=f(16), fill=(30, 30, 30))
blocks.append(foot)
H = sum(b.height for b in blocks) + 50
out = Image.new('RGB', (W, H), (250, 250, 250)); ImageDraw.Draw(out).text((pad, 10), 'Ramp scale calibration: one UI, five sources', font=f(24, True), fill=(10, 10, 10))
y = 50
for b in blocks: out.paste(b, (0, y)); y += b.height
out.save('02-design-studies/evidence/corrections/ramp-scale-calibration.png'); print(out.size)
