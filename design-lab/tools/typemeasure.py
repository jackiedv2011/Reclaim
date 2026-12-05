# Measures text lines in a screenshot region (ink top, x-height line, baseline, figure/cap height, stem width, ink colour) and derives CSS font size.
# Usage: py -3 tools/typemeasure.py IMAGE x0 y0 x1 y1 [scale=1.333] [cap_ratio=0.727]
#   scale     = image px per CSS px (Mobbin 1920-wide = 1.333; V2 renders = 2)
#   cap_ratio = cap height / em of the face (Inter 0.727, Geist M: ~0.70 see typography.md, Arial 0.716)
# Method: background = median of the crop border; ink = pixels whose max channel difference from the
# background exceeds 50% of the crop's peak difference (half-contrast edge, which cancels most anti-alias blur).
# Lines are row bands of ink. Per line, glyphs are column runs; baseline = most common glyph bottom; 'tall' = median height of
# glyphs within 85% of the tallest (caps/figures/ascenders), 'x' = median of the shorter cluster; stem = soft ink per stroke at mid x-height.
import sys
import numpy as np
from PIL import Image


def load(path, box):
    im = np.asarray(Image.open(path).convert("RGB")).astype(int)
    x0, y0, x1, y1 = box
    return im[y0:y1, x0:x1]


def analyse(crop):
    border = np.concatenate([crop[0], crop[-1], crop[:, 0], crop[:, -1]])
    bg = np.median(border, axis=0)
    diff = np.abs(crop - bg).max(axis=2)
    peak = diff.max()
    ink = diff > max(0.5 * peak, 20)
    return bg, diff, peak, ink


def bands(mask1d, gap=1):
    idx = np.where(mask1d)[0]
    if len(idx) == 0:
        return []
    out, start, prev = [], idx[0], idx[0]
    for i in idx[1:]:
        if i - prev - 1 > gap:  # more than `gap` empty rows/cols between
            out.append((start, prev))
            start = i
        prev = i
    out.append((start, prev))
    return out


def line_metrics(crop, ink, diff, bg, peak):
    rows = ink.sum(axis=1)
    top, bot = np.where(rows > 0)[0][[0, -1]]
    # glyphs = column runs of ink (touching glyphs merge, which does not change their height)
    gl = []
    for a, b in bands(ink.any(axis=0), gap=0):
        ys = np.where(ink[:, a:b + 1].any(axis=1))[0]
        gl.append((a, b, ys[0], ys[-1]))
    bottoms = np.array([g[3] for g in gl]); tops = np.array([g[2] for g in gl])
    heights = bottoms - tops + 1
    # baseline = most common glyph bottom among tall-enough glyphs (drops commas, descenders are a minority)
    tall = heights >= 0.45 * heights.max()
    vals, cnt = np.unique(bottoms[tall], return_counts=True)
    base = int(vals[np.argmax(cnt)])
    on_base = tall & (np.abs(bottoms - base) <= 1)
    h_on = heights[on_base]
    # tall cluster (caps, figures, ascenders) vs short cluster (x-height); split at 85% of the tallest on-baseline glyph
    hmax = h_on.max()
    capc = h_on[h_on >= 0.85 * hmax]; xc = h_on[(h_on < 0.85 * hmax) & (h_on >= 0.55 * hmax)]
    hv, hc = np.unique(capc, return_counts=True)
    cap = float(hv[np.argmax(hc)])  # mode: figures/caps dominate; a taller $ or ascender is a minority
    xh = float(np.median(xc)) if len(xc) else None
    # weight proxy ("darkness"): soft ink (diff/peak) inside the x-height band / band area. Compare only
    # between samples of the same size and scale; heavier weights give a darker band.
    band_h = int(round(xh or cap))
    cols_ = np.where(ink.any(axis=0))[0]
    soft = np.clip(diff[base - band_h + 1:base + 1, cols_[0]:cols_[-1] + 1] / peak, 0, 1)
    stem = float(soft.mean())
    vals = diff[ink]
    cut = np.percentile(vals, 85)
    sel = crop[(diff >= cut) & ink]
    col = np.median(sel, axis=0)
    cols = np.where(ink.any(axis=0))[0]
    return dict(top=int(top), base=base, bottom=int(bot), cap=cap, xh=xh, stem=stem, n=len(gl),
                color='#%02x%02x%02x' % tuple(int(c) for c in col),
                bg='#%02x%02x%02x' % tuple(int(c) for c in bg), left=int(cols[0]), right=int(cols[-1]))


def measure(path, box, scale=1.333, cap_ratio=0.727, quiet=False):
    crop = load(path, box)
    bg, diff, peak, ink = analyse(crop)
    out = []
    for (a, b) in bands(ink.any(axis=1), gap=1):
        sub = crop[a:b + 1]
        m = line_metrics(sub, ink[a:b + 1], diff[a:b + 1], bg, peak)
        for k in ('top', 'base', 'bottom'):
            m[k] += a + box[1]
        m['left'] += box[0]
        m['right'] += box[0]
        cap = m['cap'] / scale
        xh = (m['xh'] or 0) / scale
        m['cap_css'] = round(cap, 2)
        m['x_css'] = round(xh, 2)
        m['size_from_cap'] = round(cap / cap_ratio, 1)
        m['stem_css'] = round(m['stem'] / scale, 2)
        m['width_css'] = round((m['right'] - m['left'] + 1) / scale, 1)
        out.append(m)
        if not quiet:
            print(f"y {m['top']}-{m['bottom']} base {m['base']} | tall {cap:.2f}css x {xh:.2f}css "
                  f"-> {m['size_from_cap']}px @cap{cap_ratio} | dark {m['stem']:.3f} | ink {m['color']} on {m['bg']} | "
                  f"x {m['left']}-{m['right']} ({m['width_css']}css)")
    return out


if __name__ == '__main__':
    a = sys.argv
    box = tuple(int(v) for v in a[2:6])
    measure(a[1], box, float(a[6]) if len(a) > 6 else 1.333, float(a[7]) if len(a) > 7 else 0.727)
