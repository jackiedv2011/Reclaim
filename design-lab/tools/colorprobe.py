# Color/surface measuring helpers: patch sampling, contrast, line profiles, accent share, corner-radius fit, swatch sheets.
# Use: import from a script (sys.path.insert(0, 'design-lab/tools')); `py -3 tools/colorprobe.py selftest` checks the math.
import colorsys
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont


def load(path, band=True):
    """RGB float array. Mobbin 1920-wide files lose their bottom 120 px band."""
    im = Image.open(path).convert('RGB')
    if band and im.width == 1920 and im.height > 1250:
        im = im.crop((0, 0, 1920, im.height - 120))
    return np.asarray(im).astype(float)


def hexof(c):
    return '#%02x%02x%02x' % tuple(int(round(v)) for v in c)


def patch(a, x, y, w, h):
    """Mean color of a flat patch and its noise (mean per-channel std, in 0-255 units)."""
    p = a[y:y + h, x:x + w].reshape(-1, 3)
    return p.mean(0), float(p.std(0).mean())


def mode(a, x, y, w, h, q=2):
    """Most common color in a region (quantized to q levels per step), plus its share of the region."""
    p = (a[y:y + h, x:x + w].reshape(-1, 3) // q).astype(int)
    keys, counts = np.unique(p, axis=0, return_counts=True)
    i = counts.argmax()
    return keys[i] * q + q / 2, counts[i] / counts.sum()


def lum(c):
    c = np.asarray(c, float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float(0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2])


def contrast(c1, c2):
    l1, l2 = sorted([lum(c1), lum(c2)], reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


def describe(c):
    """hex, HSL hue/sat, and warm/cool bias (R minus B)."""
    r, g, b = [v / 255 for v in c]
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    bias = c[0] - c[2]
    tone = 'neutral' if abs(bias) < 1.5 else ('warm' if bias > 0 else 'cool')
    return '%s (L=%.1f%%, hue %d, sat %.0f%%, R-B %+.1f %s)' % (hexof(c), l * 100, h * 360, s * 100, bias, tone)


def line(a, x0, y0, x1, y1):
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    xs = np.linspace(x0, x1, n).round().astype(int)
    ys = np.linspace(y0, y1, n).round().astype(int)
    return a[ys, xs]


def runs(a, x0, y0, x1, y1, tol=3, minlen=6):
    """Walk a line and return flat runs [(start_offset, length, mean_rgb)] longer than minlen: surface transitions."""
    px = line(a, x0, y0, x1, y1)
    out, s = [], 0
    for i in range(1, len(px) + 1):
        if i == len(px) or np.abs(px[i] - px[s:i].mean(0)).max() > tol:
            if i - s >= minlen:
                out.append((s, i - s, px[s:i].mean(0)))
            s = i
    return out


def ink(a, x, y, w, h, frac=0.04, dark_on_light=True):
    """Text color: mean of the most extreme `frac` of pixels in a box around glyphs (antialiasing lightens thin text;
    downscaled Mobbin text reads up to ~10-20 levels lighter than the true ink)."""
    p = a[y:y + h, x:x + w].reshape(-1, 3)
    L = p @ np.array([0.2126, 0.7152, 0.0722])
    k = max(3, int(len(p) * frac))
    idx = np.argsort(L)[:k] if dark_on_light else np.argsort(L)[-k:]
    return p[idx].mean(0)


def edge(a, x0, y0, x1, y1):
    """Hairline across a line: returns (surface_before, extreme_pixel, surface_after, contrast extreme vs before)."""
    px = line(a, x0, y0, x1, y1)
    before, after = px[:3].mean(0), px[-3:].mean(0)
    L = px @ np.array([0.2126, 0.7152, 0.0722])
    base = (lum(before) + lum(after)) / 2
    i = int(np.argmax(np.abs(L / 255 - base)))
    return before, px[i], after, contrast(px[i], before)


def accent_share(a, hue, tol=20, min_sat=0.35, min_chroma=40, region=None):
    """Share of pixels whose hue is within tol degrees of `hue` and that are clearly saturated."""
    if region:
        x, y, w, h = region
        a = a[y:y + h, x:x + w]
    p = a.reshape(-1, 3) / 255
    mx, mn = p.max(1), p.min(1)
    chroma = (mx - mn) * 255
    l = (mx + mn) / 2
    sat = np.where(chroma > 0, (mx - mn) / (1 - np.abs(2 * l - 1) + 1e-9), 0)
    r, g, b = p[:, 0], p[:, 1], p[:, 2]
    d = mx - mn + 1e-9
    hh = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    dist = np.minimum(abs(hh - hue), 360 - abs(hh - hue))
    m = (dist <= tol) & (sat >= min_sat) & (chroma >= min_chroma)
    return float(m.mean())


def saturated_hues(a, min_chroma=60, region=None, bins=24):
    """Histogram of hues among saturated pixels: list of (hue_center, share_of_all_pixels)."""
    if region:
        x, y, w, h = region
        a = a[y:y + h, x:x + w]
    p = a.reshape(-1, 3)
    mx, mn = p.max(1), p.min(1)
    m = (mx - mn) >= min_chroma
    q = p[m] / 255
    out = []
    if len(q):
        hs = np.array([colorsys.rgb_to_hsv(*c)[0] * 360 for c in q[:: max(1, len(q) // 20000)]])
        hist, edges = np.histogram(hs, bins=bins, range=(0, 360))
        scale = m.sum() / max(1, len(hs)) / len(p)
        out = [(int(edges[i] + 360 / bins / 2), hist[i] * scale) for i in range(bins) if hist[i]]
    return out, float(m.mean())


def corner_radius(a, x, y, size, bg, thresh=None, corner='tl'):
    """Fit a circular corner radius (image px) to the boundary of a shape whose corner sits inside the box.
    For each row of the box, find the first column (from the outer side) that differs from bg; fit r."""
    box = a[y:y + size, x:x + size]
    if corner in ('tr', 'br'):
        box = box[:, ::-1]
    if corner in ('bl', 'br'):
        box = box[::-1]
    diff = np.abs(box - np.asarray(bg)).max(2)
    t = thresh if thresh is not None else min(10, max(3, diff.max() * 0.5))  # fixed cap so icons inside do not raise it
    inset = []
    for row in diff:
        idx = np.nonzero(row > t)[0]
        inset.append(idx[0] if len(idx) else np.nan)
    inset = np.array(inset, float)
    rows = np.nonzero(~np.isnan(inset))[0]
    if len(rows) < 3:
        return None, inset
    top = rows[0]
    left = np.nanmin(inset)
    d = rows - top
    ins = inset[rows] - left
    best = None
    for r in np.arange(0.5, size, 0.25):
        model = np.where(d < r, r - np.sqrt(np.maximum(0, r * r - (r - d) ** 2)), 0)
        err = float(((model - ins) ** 2).mean())
        if best is None or err < best[1]:
            best = (r, err)
    return best[0], inset


def swatch_sheet(rows, out, title='', w=1200):
    """rows: list of (group_label, [(hex, label), ...]). Saves a PNG swatch sheet."""
    try:
        font = ImageFont.truetype('arial.ttf', 15)
        small = ImageFont.truetype('arial.ttf', 12)
        big = ImageFont.truetype('arialbd.ttf', 20)
    except OSError:
        font = small = big = ImageFont.load_default()
    sw, gap, rowh = 132, 10, 150
    h = 60 + rowh * len(rows) + 20
    im = Image.new('RGB', (w, h), 'white')
    d = ImageDraw.Draw(im)
    d.text((20, 18), title, fill='#111', font=big)
    for i, (glabel, items) in enumerate(rows):
        y = 60 + i * rowh
        d.text((20, y), glabel, fill='#444', font=font)
        for j, (hx, lab) in enumerate(items[:8]):
            x = 20 + j * (sw + gap)
            d.rectangle([x, y + 22, x + sw, y + 92], fill=hx, outline='#d0d0d0')
            d.text((x, y + 97), hx, fill='#111', font=small)
            for k, part in enumerate(lab.split('\n')[:2]):
                d.text((x, y + 112 + k * 14), part[:22], fill='#555', font=small)
    im.save(out)


if __name__ == '__main__' and sys.argv[1:] == ['selftest']:
    assert abs(contrast((255, 255, 255), (0, 0, 0)) - 21) < 0.01
    assert hexof((0, 253, 116)) == '#00fd74'
    # synthetic rounded rect, radius 12 px, on white
    img = Image.new('RGB', (100, 100), 'white')
    ImageDraw.Draw(img).rounded_rectangle([20, 20, 90, 90], radius=12, fill=(30, 30, 30))
    r, _ = corner_radius(np.asarray(img).astype(float), 15, 15, 30, (255, 255, 255))
    assert abs(r - 12) <= 1.5, r
    arr = np.zeros((10, 10, 3)); arr[..., 1] = 253; arr[..., 2] = 116
    assert accent_share(arr, 147) == 1.0
    print('ok', r)
