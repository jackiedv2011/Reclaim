# Fits Inter (free) to a measured text sample: renders the same string at candidate sizes/weights at the screenshot's scale,
# then reports ink width, implied letter-spacing and darkness so size, weight and tracking can be inferred.
# Usage: py -3 tools/interfit.py IMAGE x0 y0 x1 y1 scale "exact text" [sizes=12,13,14] [weights=400,500,600] [opsz=0|1]
# Needs Inter variable woff2 (fontsource) from the Dryrun project; no kerning (Pillow basic layout), so expect +/-1.5% width.
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
import typemeasure as t

FILES = {0: 'C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
         1: 'C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2'}


def render(text, px, wght, opsz=0, size_css=None):
    f = ImageFont.truetype(FILES[opsz], px)
    axes = f.get_variation_axes()
    vals = []
    for a in axes:
        n = a['name'] if isinstance(a['name'], str) else a['name'].decode()
        if n.lower().startswith('weight'):
            vals.append(wght)
        elif 'optical' in n.lower() or n.lower() == 'opsz':
            vals.append(max(a['minimum'], min(a['maximum'], size_css or px)))
        else:
            vals.append(a['default'])
    f.set_variation_by_axes(vals)
    w = int(f.getlength(text)) + 40
    im = Image.new('RGB', (w, int(px * 2.2)), 'white')
    ImageDraw.Draw(im).text((20, int(px * 0.4)), text, font=f, fill='black')
    return im


def fit(path, box, scale, text, sizes, weights, opsz=0):
    ref = t.measure(path, box, scale, 0.727, quiet=True)[0]
    n = len(text)
    print(f"REF '{text}': width {ref['width_css']}css tall {ref['cap_css']} x {ref['x_css']} dark {ref['stem']:.3f}")
    tmp = os.path.join(os.environ.get('TEMP', '.'), '_interfit.png')
    for s in sizes:
        for w in weights:
            im = render(text, round(s * scale * 4) / 4, w, opsz, s)
            im.save(tmp)
            m = t.measure(tmp, (0, 0, im.width, im.height), scale, 0.727, quiet=True)[0]
            ls = (ref['width_css'] - m['width_css']) / (n - 1)
            print(f"  Inter{' Display(opsz)' if opsz else ''} {s}px w{w}: width {m['width_css']:6.1f} tall {m['cap_css']:5.2f} x {m['x_css']:5.2f} "
                  f"dark {m['stem']:.3f} -> implied tracking {ls:+.2f}px ({ls / s:+.3f}em)")


if __name__ == '__main__':
    a = sys.argv
    box = tuple(int(v) for v in a[2:6])
    sizes = [float(v) for v in (a[8] if len(a) > 8 else '12,13,14').split(',')]
    weights = [int(v) for v in (a[9] if len(a) > 9 else '400,500,600').split(',')]
    fit(a[1], box, float(a[6]), a[7], sizes, weights, int(a[10]) if len(a) > 10 else 0)
