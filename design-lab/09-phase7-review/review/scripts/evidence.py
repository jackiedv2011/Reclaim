# Phase 7 review: crop and annotate evidence PNGs. Coordinates are CSS px; `s` is the source's device scale.
from PIL import Image, ImageDraw, ImageFont
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = os.path.join(R, 'evidence'); os.makedirs(E, exist_ok=True)
try: F = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 22)
except Exception: F = ImageFont.load_default()
RED = (214, 32, 32)
def crop(src, box, s, marks=(), out_scale=1.0):
    im = Image.open(os.path.join(R, src)).convert('RGB')
    x0, y0, x1, y1 = box
    im = im.crop((int(x0*s), int(y0*s), int(x1*s), int(y1*s)))
    d = ImageDraw.Draw(im)
    for (a, b, c, e, label) in marks:
        r = [(a-x0)*s, (b-y0)*s, (c-x0)*s, (e-y0)*s]
        d.rectangle(r, outline=RED, width=max(2, int(1.5*s)))
        if label:
            tx, ty = r[0], r[3] + 4 if r[3] + 30 < im.height else r[1] - 28
            w = d.textlength(label, font=F)
            d.rectangle([tx, ty, tx + w + 8, ty + 26], fill=(255, 255, 255))
            d.text((tx + 4, ty + 1), label, fill=RED, font=F)
    if out_scale != 1.0: im = im.resize((int(im.width*out_scale), int(im.height*out_scale)), Image.LANCZOS)
    return im
def save(im, name): im.save(os.path.join(E, name)); print(name, im.size)
def stack(ims, horiz=True, gap=16):
    W = sum(i.width for i in ims) + gap*(len(ims)-1) if horiz else max(i.width for i in ims)
    H = max(i.height for i in ims) if horiz else sum(i.height for i in ims) + gap*(len(ims)-1)
    o = Image.new('RGB', (W, H), (200, 200, 200)); x = y = 0
    for i in ims:
        o.paste(i, (x, y)); x, y = (x + i.width + gap, y) if horiz else (x, y + i.height + gap)
    return o

save(stack([crop('shots/finding-page.png', (224, 100, 990, 900), 2, [(244, 608, 384, 634, 'Full tier: 4 of 6 confirmed'), (244, 852, 356, 893, 'green Confirm still live')], .5),
            crop('shots/findings-drawer.png', (1034, 380, 1432, 900), 2, [(1052, 744, 1250, 770, 'Quick check 2 of 3'), (1052, 845, 1164, 884, 'Confirm -> Ready to request')], .5)]),
     'ev01-confirm-with-incomplete-proof.png')
save(crop('logs/home-full-2x.png', (224, 820, 1224, 920), 2, [(244, 900, 1212, 942, 'Unusual amount (Recoverable) counted in Payments to verify')], .5) if False else
     crop('logs/home-full-2x.png', (224, 826, 1224, 990), 2, [(244, 902, 1212, 942, 'Unusual amount (Recoverable track) counted as a Risk figure')], .5),
     'ev02-payments-to-verify-includes-recoverable.png')
save(stack([crop('logs/flow-phone-bayview-revisit.png', (0, 0, 390, 844), 2, [(20, 72, 140, 100, 'already With vendor'), (20, 710, 370, 762, 'Approve again')], .5),
            crop('logs/flow-approvals-after-bayview-approval.png', (224, 60, 1000, 320), 2, [(244, 134, 330, 162, 'still 2'), (226, 236, 622, 300, 'approved, still Waiting')], .5)]),
     'ev03-bayview-approval-loop.png')
save(stack([crop('logs/state-home-after-approval.png', (224, 600, 1224, 790), 2, [(244, 718, 474, 784, 'still counts Harbor'), (484, 718, 650, 784, 'Harbor missing')], .5),
            crop('logs/state-harbor-after-approval.png', (224, 110, 990, 360), 2, [(244, 196, 560, 222, 'Harbor: With vendor'), (420, 290, 600, 340, 'Outstanding $3,600')], .5)], horiz=False),
     'ev04-figures-stale-after-approval.png')
save(stack([crop('logs/state-home-after-confirm.png', (224, 600, 1224, 790), 2, [(244, 718, 474, 784, 'includes Pacific $2,180')], .5),
            crop('logs/state-recoveries-after-confirm.png', (224, 60, 1440, 460), 2, [(226, 160, 1438, 450, 'no Pacific Produce recovery')], .5)], horiz=False),
     'ev05-confirmed-finding-missing-from-recoveries.png')
save(crop('shots/recovery-harbor.png', (248, 520, 968, 770), 2, [(330, 728, 568, 756, 'three chips on one line (amendment 8)'), (268, 596, 860, 646, '"Both payment records" but 3 attached')], .5), 'ev06-attached-three-chips.png')
save(stack([crop('shots/vendors-preview.png', (1040, 100, 1430, 160), 2, [(1098, 133, 1284, 153, 'D2 bans "supplier"')], .5),
            crop('shots/vendor-page.png', (224, 100, 900, 190), 2, [(292, 164, 480, 184, '')], .5)], horiz=False), 'ev07-supplier-word.png')
save(stack([crop('shots/recovery-sierra.png', (248, 400, 968, 580), 2, [(866, 490, 970, 516, 'Sat Nov 14, 9:00 AM')], .5),
            crop('shots/recovery-sierra.png', (1010, 520, 1310, 580), 2, [(1044, 532, 1300, 575, 'sent on a Saturday')], .5)]), 'ev08-weekend-send.png')
save(crop('shots/recoveries.png', (224, 60, 1440, 460), 2, [(226, 166, 520, 198, 'groups by whose turn'), (226, 290, 520, 322, ''), (226, 370, 520, 402, ''), (244, 84, 450, 120, 'no D2 tabs (Ready to request, Approved, With vendor, Returned, Closed)')], .5), 'ev09-recoveries-no-d2-tabs.png')
save(crop('shots/approve-phone-approved.png', (0, 60, 390, 844), 3, [(20, 82, 140, 110, 'status already With vendor'), (20, 742, 260, 778, 'undo window still open')], .4), 'ev10-phone-send-commits-early.png')
save(stack([crop('logs/dark-os-home.png', (0, 0, 1440, 900), 1, [(0, 0, 1440, 900, 'OS set to dark: page stays light')], .5),
            crop('logs/dark-forced-findings-drawer.png', (0, 0, 1440, 900), 1, [], .5)]), 'ev11-dark-mode.png')
save(crop('shots/vendors.png', (224, 180, 1440, 660), 2, [(244, 268, 1416, 298, 'avg $935.01 vs (52,680-2,180)/52 = $971.15'), (244, 312, 1416, 342, 'avg $1,700.65 vs $1,652.17'), (244, 532, 1416, 562, 'avg $1,642.27 vs $1,250.00')], .5), 'ev12-vendor-average-bill.png')
save(crop('shots/home.png', (240, 4, 740, 44), 2, [(290, 12, 350, 36, '2.51:1')], .7), 'ev13-search-label-contrast.png')
save(stack([Image.open(os.path.join(R, '../../02-design-studies/v2-renders/v2-Findings.png')).convert('RGB').resize((720, 450), Image.LANCZOS),
            crop('shots/findings-drawer.png', (0, 0, 1440, 900), 2, [], .25)]), 'ev14-v2-v3-findings.png')
save(crop('shots/home.png', (224, 600, 1224, 790), 2, [(244, 690, 980, 784, 'D2 figures laid out as a stage line')], .5), 'ev15-home-stage-line.png')
