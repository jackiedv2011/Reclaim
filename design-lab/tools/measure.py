"""Pixel measurement helpers for UI screenshots (rules, row pitch, ink boxes, stroke width, colors).

CLI:
  py -3 tools/measure.py lines   img x0 x1 y0 y1        # horizontal rules in a thin strip (y, darkness, color)
  py -3 tools/measure.py vlines  img y0 y1 x0 x1        # vertical rules in a thin strip
  py -3 tools/measure.py bands   img x0 x1 y0 y1        # ink bands (text rows) -> top, bottom, height
  py -3 tools/measure.py ink     img x0 y0 x1 y1        # tight bbox of ink (non-background) inside a box
  py -3 tools/measure.py stroke  img x0 y0 x1 y1        # coverage-weighted stroke width of line icon ink
  py -3 tools/measure.py color   img x y [r]            # mean color of a (2r+1)^2 patch
All coordinates are IMAGE px; divide by the scale (Mobbin 1.333, V2 renders 2) for CSS px.
"""
import sys
import numpy as np
from PIL import Image


def load(path):
    return np.asarray(Image.open(path).convert("RGB")).astype(np.float64)


def lum(a):
    return 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]


def hexc(c):
    return "#%02x%02x%02x" % tuple(int(round(v)) for v in c)


def bg_of(L):
    # background = most common luminance (rounded)
    vals, counts = np.unique(np.round(L).astype(int), return_counts=True)
    return float(vals[np.argmax(counts)])


def lines(a, x0, x1, y0, y1, thresh=2.0, axis=0):
    """Rows (axis=0) or columns (axis=1) whose mean lum in the strip deviates from bg by > thresh."""
    sub = a[y0:y1, x0:x1]
    L = lum(sub)
    bg = bg_of(L)
    prof = L.mean(axis=1 if axis == 0 else 0)
    out = []
    for i, v in enumerate(prof):
        if abs(bg - v) > thresh:
            idx = (y0 + i) if axis == 0 else (x0 + i)
            col = sub[i, :].mean(axis=0) if axis == 0 else sub[:, i].mean(axis=0)
            out.append((idx, round(bg - v, 1), hexc(col)))
    return bg, out


def group(idxs, gap=1):
    runs = []
    for i in idxs:
        if runs and i - runs[-1][-1] <= gap:
            runs[-1].append(i)
        else:
            runs.append([i])
    return runs


def bands(a, x0, x1, y0, y1, thresh=40):
    L = lum(a[y0:y1, x0:x1])
    bg = bg_of(L)
    rows = [y0 + i for i in range(L.shape[0]) if (np.abs(L[i] - bg) > thresh).any()]
    return [(r[0], r[-1], r[-1] - r[0] + 1) for r in group(rows)]


def ink(a, x0, y0, x1, y1, thresh=40):
    L = lum(a[y0:y1, x0:x1])
    bg = bg_of(L)
    m = np.abs(L - bg) > thresh
    if not m.any():
        return None
    ys, xs = np.where(m)
    return (x0 + xs.min(), y0 + ys.min(), x0 + xs.max(), y0 + ys.max())


def stroke(a, x0, y0, x1, y1):
    """Median coverage-weighted run width of ink, scanning rows and columns.
    Coverage = (bg - lum)/(bg - darkest); a run's width = sum of coverage. Robust to anti-aliasing."""
    L = lum(a[y0:y1, x0:x1])
    bg = bg_of(L)
    dark = L.min()
    cov = np.clip((bg - L) / max(bg - dark, 1), 0, 1)
    widths = []
    for M in (cov, cov.T):
        for line in M:
            run = 0.0
            for v in line:
                if v > 0.08:
                    run += v
                elif run:
                    widths.append(run); run = 0.0
            if run:
                widths.append(run)
    widths = [w for w in widths if w > 0.3]
    # strokes crossing a scanline at right angles give the true width; long runs are strokes parallel to the scan
    if not widths:
        return None
    w = np.array(widths)
    return round(float(np.median(w)), 2), round(float(np.percentile(w, 25)), 2), len(w), hexc(a[y0:y1, x0:x1].reshape(-1, 3)[np.argmin(L)])


def color(a, x, y, r=2):
    return hexc(a[y - r:y + r + 1, x - r:x + r + 1].reshape(-1, 3).mean(axis=0))


if __name__ == "__main__":
    cmd, path, *n = sys.argv[1:]
    a = load(path)
    n = [int(v) for v in n]
    if cmd == "lines":
        bg, out = lines(a, *n)
        print("bg", bg); [print(o) for o in out]
    elif cmd == "vlines":
        y0, y1, x0, x1 = n
        bg, out = lines(a, x0, x1, y0, y1, axis=1)
        print("bg", bg); [print(o) for o in out]
    elif cmd == "bands":
        [print(b) for b in bands(a, *n)]
    elif cmd == "ink":
        print(ink(a, *n))
    elif cmd == "stroke":
        print(stroke(a, *n))
    elif cmd == "color":
        print(color(a, *n))
