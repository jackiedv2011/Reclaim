"""Layout measuring helpers (PIL+NumPy): divider lines, text bands, row pitch, left edges, whitespace share, overlays."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def load(path, bottom_band=0, box=None):
    im = Image.open(path).convert("RGB")
    if bottom_band:
        im = im.crop((0, 0, im.width, im.height - bottom_band))
    if box:
        im = im.crop(box)
    return im

def gray(im):
    return np.asarray(im.convert("L"), dtype=np.int16)

def bg_level(g):
    """Most common luminance (the canvas)."""
    return int(np.bincount(g.ravel().clip(0, 255)).argmax())

def vlines(g, y0, y1, frac=0.85, delta=6, x0=0, x1=None):
    """Columns that differ from both neighbours-2 by >=delta on >=frac of rows: 1-2px vertical dividers.
    Also returns big fill steps (column mean jumps) as ('step', x)."""
    x1 = x1 or g.shape[1]
    s = g[y0:y1, :]
    out = []
    for x in range(max(2, x0), min(x1, g.shape[1] - 2)):
        c = s[:, x]; l = s[:, x - 2]; r = s[:, x + 2]
        hit = ((np.abs(c - l) >= delta) & (np.abs(c - r) >= delta)).mean()
        if hit >= frac:
            out.append(x)
    return merge(out)

def hlines(g, x0, x1, frac=0.85, delta=5, y0=0, y1=None):
    y1 = y1 or g.shape[0]
    s = g[:, x0:x1]
    out = []
    for y in range(max(2, y0), min(y1, g.shape[0] - 2)):
        c = s[y]; u = s[y - 2]; d = s[y + 2]
        hit = ((np.abs(c - u) >= delta) & (np.abs(c - d) >= delta)).mean()
        if hit >= frac:
            out.append(y)
    return merge(out)

def merge(xs, gap=2):
    groups = []
    for x in xs:
        if groups and x - groups[-1][-1] <= gap:
            groups[-1].append(x)
        else:
            groups.append([x])
    return [(g[0], g[-1]) for g in groups]

def ink_mask(g, x0, x1, y0, y1, delta=60):
    s = g[y0:y1, x0:x1]
    bg = bg_level(s)
    return np.abs(s - bg) >= delta

def bands(g, x0, x1, y0, y1, delta=60, min_px=1, join=2):
    """Runs of rows containing ink (text lines / glyph rows) inside a column range. Returns [(top,bottom,left,right)] in image coords."""
    m = ink_mask(g, x0, x1, y0, y1, delta)
    rows = np.where(m.sum(1) >= min_px)[0]
    out = []
    for a, b in merge(list(rows), join):
        cols = np.where(m[a:b + 1].any(0))[0]
        out.append((a + y0, b + y0, int(cols[0]) + x0, int(cols[-1]) + x0))
    return out

def pitch(vals):
    d = np.diff(vals)
    return float(np.median(d)) if len(d) else None, [int(v) for v in d]

def left_edges(bnds, tol=3):
    """Cluster band left x values: distinct alignment lines with counts."""
    xs = sorted(b[2] for b in bnds)
    cl = []
    for x in xs:
        if cl and x - cl[-1][-1] <= tol:
            cl[-1].append(x)
        else:
            cl.append([x])
    return [(int(np.median(c)), len(c)) for c in cl]

def ink_share(g, box, delta=40):
    """Share of a region that is 'non-canvas' (ink or fills differing from the canvas by >=delta)."""
    x0, y0, x1, y1 = box
    s = g[y0:y1, x0:x1]
    return float((np.abs(s - bg_level(s)) >= delta).mean())

def font(size=14):
    for f in ["C:/Windows/Fonts/consola.ttf", "C:/Windows/Fonts/arial.ttf"]:
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default()

def label(d, xy, text, color=(230, 0, 90), size=15):
    f = font(size)
    x, y = xy
    tb = d.textbbox((x, y), text, font=f)
    d.rectangle((tb[0] - 2, tb[1] - 1, tb[2] + 2, tb[3] + 1), fill=(255, 255, 255))
    d.text((x, y), text, fill=color, font=f)

def hdim(d, x0, x1, y, text, color=(230, 0, 90)):
    d.line((x0, y, x1, y), fill=color, width=2)
    d.line((x0, y - 6, x0, y + 6), fill=color, width=2); d.line((x1, y - 6, x1, y + 6), fill=color, width=2)
    label(d, ((x0 + x1) // 2 - 4 * len(text), y + 4), text, color)

def vdim(d, x, y0, y1, text, color=(230, 0, 90)):
    d.line((x, y0, x, y1), fill=color, width=2)
    d.line((x - 6, y0, x + 6, y0), fill=color, width=2); d.line((x - 6, y1, x + 6, y1), fill=color, width=2)
    label(d, (x + 6, (y0 + y1) // 2 - 8), text, color)

if __name__ == "__main__":
    # self-check on a synthetic image: 1px divider at x=100, text-like blocks every 40px
    a = np.full((400, 400), 250, np.uint8); a[:, 100] = 225
    for y in range(20, 400, 40): a[y:y + 10, 120:200] = 30
    g = a.astype(np.int16)
    assert vlines(g, 0, 400) == [(100, 100)], vlines(g, 0, 400)
    b = bands(g, 110, 400, 0, 400)
    assert pitch([t for t, *_ in b])[0] == 40 and left_edges(b) == [(120, 10)]
    print("ok")

def hline_extent(g, y, delta=4, min_run=40):
    """x-range where row y differs from rows y-2/y+2 (the visible span of a horizontal divider)."""
    c, u, d = g[y], g[max(0, y - 2)], g[min(g.shape[0] - 1, y + 2)]
    hit = (np.abs(c - u) >= delta) & (np.abs(c - d) >= delta)
    runs = merge(list(np.where(hit)[0]), 6)
    runs = [r for r in runs if r[1] - r[0] >= min_run]
    return (int(runs[0][0]), int(runs[-1][1])) if runs else None

def runs_along(line, delta=3, min_len=8):
    """Runs of near-constant value along a 1-D luminance profile that differ from its mode by >=delta: fills (selected rows, group headers, panels)."""
    line = np.asarray(line, np.int16)
    bg = int(np.bincount(line.clip(0, 255)).argmax())
    off = np.abs(line - bg) >= delta
    out = []
    for a, b in merge(list(np.where(off)[0]), 1):
        if b - a + 1 >= min_len:
            out.append((int(a), int(b), int(np.median(line[a:b + 1]))))
    return bg, out

def segments(g, x0, x1, y0, y1, delta=60, gap=24, join=2):
    """Text blocks: each ink band split into runs separated by >=gap px of blank columns. Returns [(top,bottom,left,right)]."""
    out = []
    m_all = ink_mask(g, x0, x1, y0, y1, delta)
    for t, b, _, _ in bands(g, x0, x1, y0, y1, delta, join=join):
        cols = np.where(m_all[t - y0:b - y0 + 1].any(0))[0]
        for a, c in merge(list(cols), gap):
            out.append((t, b, int(a) + x0, int(c) + x0))
    return out

def alignment_lines(segs, tol=3, min_count=3):
    """Distinct left edges shared by >=min_count text blocks."""
    return [(x, n) for x, n in left_edges(segs, tol) if n >= min_count]
