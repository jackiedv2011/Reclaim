# Automatic Mobbin scale test: finds thin straight rules (1 CSS px borders/dividers), takes sub-pixel centroids, and scores how
# well they land on whole CSS px at candidate scales (absolute: rule centre at n+0.5; pairwise: rule-to-rule distance whole).
# Usage: py -3 tools/autoscale.py IMAGE [IMAGE ...] [--json out.json] [--band 120]
# Prints abs/pair mean residuals on the whole-px grid (random 0.25) and on the half-px grid (random 0.125); lower = better.
import json
import sys
import numpy as np
from PIL import Image

SCALES = {'1.3333': 4 / 3, '1.2698': 1920 / 1512}


def runs(mask, minlen):
    """[(start, end)] of True runs >= minlen in a 1-D bool array."""
    p = np.concatenate(([0], mask.astype(np.int8), [0]))
    d = np.diff(p)
    s, e = np.where(d == 1)[0], np.where(d == -1)[0]
    return [(a, b) for a, b in zip(s, e) if b - a >= minlen]


def rules(G, minlen=100, delta=3):
    """Thin rules along rows of G. Returns [(centroid, x0, x1, contrast)] with centroid in pixel-centre coordinates."""
    H, W = G.shape
    found = []
    for y in range(4, H - 4):
        c, u, d = G[y], G[y - 2], G[y + 2]
        for sign in (1, -1):  # 1 = darker than both neighbours
            m = (sign * (u - c) >= delta) & (sign * (d - c) >= delta)
            for a, b in runs(m, minlen):
                found.append((y, a, b, sign))
    # merge rows of the same rule (adjacent y, overlapping x, same sign)
    found.sort()
    groups = []
    for y, a, b, sg in found:
        for g in groups:
            if g['sign'] == sg and y - g['y1'] <= 1 and min(b, g['b']) - max(a, g['a']) >= minlen:
                g['y1'] = y
                g['a'], g['b'] = max(a, g['a']), min(b, g['b'])
                break
        else:
            groups.append({'y0': y, 'y1': y, 'a': a, 'b': b, 'sign': sg})
    out = []
    for g in groups:
        if g['y1'] - g['y0'] > 2:
            continue  # thicker than a 1 CSS px rule at ~1.3x
        y0, y1 = g['y0'] - 3, g['y1'] + 4
        if y0 < 0 or y1 > H:
            continue
        seg = G[y0:y1, g['a']:g['b']]
        p = np.median(seg, axis=1)
        if np.std(seg[3:-3], axis=1).max() > 6:  # not uniform along its length: text or texture
            continue
        bg = (p[:2].mean() + p[-2:].mean()) / 2
        w = np.clip(g['sign'] * (bg - p), 0, None)
        w[:2] = w[-2:] = 0
        if w.sum() < 2 or abs(p[:2].mean() - p[-2:].mean()) > 3:  # weak, or a fill step rather than a rule
            continue
        cen = y0 + (w * np.arange(len(p))).sum() / w.sum() + 0.5
        out.append((round(float(cen), 3), int(g['a']), int(g['b']), round(float(w.max()), 1)))
    # one entry per rule position (segments of one rule broken by columns)
    out.sort()
    ded = []
    for r in out:
        if ded and abs(r[0] - ded[-1][0]) < 0.35:
            if r[2] - r[1] > ded[-1][2] - ded[-1][1]:
                ded[-1] = r
        else:
            ded.append(r)
    return ded


def resid(x, half=False):
    """Distance to the CSS grid; half=True uses the 0.5 CSS grid (1 device px at 2x, where centred boxes can sit)."""
    k = 2 if half else 1
    return np.abs(k * x - np.round(k * x)) / k


def score(h, v, s, half=False):
    pos = np.array([r[0] for r in h] + [r[0] for r in v])
    ab = resid(pos / s - 0.5, half).mean() if len(pos) else np.nan
    pr = []
    for lst in (h, v):
        c = np.array([r[0] for r in lst])
        if len(c) > 1:
            d = np.abs(c[:, None] - c[None, :])[np.triu_indices(len(c), 1)]
            pr.append(resid(d / s, half))
    pr = np.concatenate(pr).mean() if pr else np.nan
    return float(ab), float(pr)


def analyse(path, band=120):
    L = np.asarray(Image.open(path).convert('L')).astype(float)
    L = L[:L.shape[0] - band - 2]
    h, v = rules(L), rules(L.T)
    res = {'file': path, 'h': h, 'v': v, 'n': len(h) + len(v)}
    for k, s in SCALES.items():
        res[k] = score(h, v, s) + score(h, v, s, True)
    grid = np.arange(1.20, 1.4501, 0.0005)
    sc = np.array([score(h, v, s, True) for s in grid])
    comb = np.nan_to_num(sc[:, 0], nan=1) + np.nan_to_num(sc[:, 1], nan=1)
    res['best'] = float(grid[np.argmin(comb)]) if res['n'] >= 3 else float('nan')
    return res


if __name__ == '__main__':
    args = sys.argv[1:]
    out = None
    band = 120
    if '--json' in args:
        i = args.index('--json'); out = args[i + 1]; del args[i:i + 2]
    if '--band' in args:
        i = args.index('--band'); band = int(args[i + 1]); del args[i:i + 2]
    allres = []
    for f in args:
        r = analyse(f, band)
        allres.append(r)
        a, b = r['1.3333'], r['1.2698']
        print(f"{f.split('/')[-1][:48]:48s} n={r['n']:3d} (h{len(r['h'])} v{len(r['v'])})  "
              f"1.3333 {a[0]:.3f}/{a[1]:.3f} half {a[2]:.3f}/{a[3]:.3f} | 1.2698 {b[0]:.3f}/{b[1]:.3f} half {b[2]:.3f}/{b[3]:.3f} | scan {r['best']:.4f}")
    if out:
        json.dump(allres, open(out, 'w'), indent=1)
