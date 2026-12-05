# Ranks candidate font files against text samples in a screenshot: per style, fits one CSS size to all samples by ink width,
# then reports the width residual (rms %) and the cap/figure height the fitted size predicts vs the measured one.
# Usage: py -3 tools/fontfit.py IMAGE samples.json scale font1.ttf [font2.ttf ...]
#   samples.json: {"style name": [["exact text", x0, y0, x1, y1], ...], ...}  (boxes in image px, one text line each)
# Lower rms = the face's relative advance widths match the reference; cap error checks the size implied by the widths.
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
import typemeasure as t


def ink_width(font_path, text, px):
    f = ImageFont.truetype(font_path, px)
    im = Image.new('L', (int(f.getlength(text)) + 40, int(px * 2.2)), 255)
    ImageDraw.Draw(im).text((20, int(px * 0.4)), text, font=f, fill=0)
    a = np.asarray(im) < 128
    cols = np.where(a.any(0))[0]
    rows = np.where(a[:, :].any(1))[0]
    return cols[-1] - cols[0] + 1


def cap_ratio(font_path):
    f = ImageFont.truetype(font_path, 1000)
    return (f.getbbox('H')[3] - f.getbbox('H')[1]) / 1000


def main():
    img, spec, scale = sys.argv[1], json.load(open(sys.argv[2], encoding='utf8')), float(sys.argv[3])
    fonts = sys.argv[4:]
    refs = {}
    for style, items in spec.items():
        refs[style] = []
        for text, *box in items:
            m = t.measure(img, tuple(box), scale, 0.727, quiet=True)[0]
            refs[style].append((text, m['width_css'], m['cap_css']))
    rows = []
    for fp in fonts:
        name = os.path.basename(fp).rsplit('.', 1)[0]
        cr = cap_ratio(fp)
        line = [name]; total = 0
        for style, rr in refs.items():
            # width at 100 px gives width per px of font size (near linear); fit size per sample, take median
            sizes = [w / (ink_width(fp, tx, 400) / 400 / 1.0) for tx, w, _ in rr]
            s = float(np.median(sizes))
            res = [(ink_width(fp, tx, 400) / 400 * s - w) / w for tx, w, _ in rr]
            rms = float(np.sqrt(np.mean(np.square(res)))) * 100
            capm = float(np.median([c for *_, c in rr]))
            line.append(f"{style}: {s:5.2f}px rms {rms:4.1f}% cap {cr * s:5.2f} vs {capm:5.2f}")
            total += rms
        rows.append((total, ' | '.join(line)))
    for tot, l in sorted(rows):
        print(f"{tot:5.1f}  {l}")


if __name__ == '__main__':
    main()
