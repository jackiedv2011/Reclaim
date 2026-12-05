# Review evidence: V2 decision buttons as authored (1000 px artboard) vs with 100vh, at the viewports the studies used.
from PIL import Image, ImageDraw, ImageFont
D = "02-design-studies/evidence/review/"
try: F = ImageFont.truetype("arial.ttf", 18); FB = ImageFont.truetype("arialbd.ttf", 20)
except Exception: F = FB = ImageFont.load_default()
def panel(name, title, note, box=None):
    im = Image.open(D + name).convert("RGB")
    if box: im = im.crop(box)
    W, H = im.size
    c = Image.new("RGB", (W, H + 80), "white"); c.paste(im, (0, 40))
    d = ImageDraw.Draw(c); d.text((6, 10), title, fill="black", font=FB)
    d.rectangle([0, 40, W - 1, H + 39], outline=(200, 0, 60), width=2)
    d.text((6, H + 48), note, fill=(200, 0, 60), font=F)
    return c
ps = [panel("raw-Findings-authored.png", "Findings as authored (min-height 1000px)", "Confirm/Needs info/Dismiss at y 938: off-screen", (1000, 0, 1440, 900)),
      panel("raw-Findings-100vh.png", "Same drawer, min-height 100vh", "Buttons at y 838-876: visible (margin-top:auto)", (1000, 0, 1440, 900)),
      panel("raw-Approval-authored.png", "Approval as authored", "Approve at y 847: 3 px below 844"),
      panel("raw-Approval-100vh.png", "Approval, 100vh", "Approve at y 691: visible")]
H = max(p.size[1] for p in ps); W = sum(p.size[0] for p in ps) + 20 * 3
out = Image.new("RGB", (W, H + 50), (245, 245, 245)); x = 0
d = ImageDraw.Draw(out)
d.text((6, 8), "Review: V2 'below the fold' comes from the 1000 px artboard height, not from the drawer layout (viewports 1440x900 and 390x844)", fill="black", font=FB)
for p in ps: out.paste(p, (x, 50)); x += p.size[0] + 20
out.save(D + "v2-fold-artboard-artefact.png"); print(out.size)
