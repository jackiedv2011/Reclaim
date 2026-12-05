# Relative scale of two captures of the same product: resizes CANDIDATE by k and finds the k (and shift) whose crop best matches
# the ANCHOR region (normalised cross-correlation on gradients). k ~1.000 = same scale as the anchor; 1.050 = anchor at 1.2698
# and candidate at 1.3333 (1.3333/1.2698); 0.952 = the reverse.
# Usage: py -3 tools/scalematch.py ANCHOR x0 y0 x1 y1 CANDIDATE [CANDIDATE ...]
import sys
import numpy as np
from PIL import Image


def grad(a):
    gx = np.abs(np.diff(a, axis=1))[:-1]
    gy = np.abs(np.diff(a, axis=0))[:, :-1]
    return gx + gy


def ncc(a, b):
    a = a - a.mean(); b = b - b.mean()
    d = np.sqrt((a * a).sum() * (b * b).sum())
    return float((a * b).sum() / d) if d else 0.0


def match(anchor, box, cand, ks=None, shift=14):
    x0, y0, x1, y1 = box
    A = np.asarray(Image.open(anchor).convert('L'), float)
    ref = grad(A[y0:y1, x0:x1])
    im = Image.open(cand).convert('L')
    ks = ks if ks is not None else [0.93, 0.94, 0.952, 0.96, 0.97, 0.98, 0.99, 1.0, 1.01, 1.02, 1.03, 1.04, 1.05, 1.06, 1.07]
    best = (-1, None, None)
    out = {}
    for k in ks:
        C = np.asarray(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS), float)
        G = grad(C)  # once per k; crops below are views
        bk = -1
        for dy in range(-shift, shift + 1, 2):
            for dx in range(-shift, shift + 1, 2):
                ya, xa = y0 + dy, x0 + dx
                if ya < 0 or xa < 0 or ya + ref.shape[0] > G.shape[0] or xa + ref.shape[1] > G.shape[1]:
                    continue
                v = ncc(ref, G[ya:ya + ref.shape[0], xa:xa + ref.shape[1]])
                if v > bk:
                    bk, bd = v, (dx, dy)
        out[float(k)] = bk
        if bk > best[0]:
            best = (bk, float(k), bd)
    return best, out


if __name__ == '__main__':
    anchor = sys.argv[1]
    box = tuple(int(v) for v in sys.argv[2:6])
    for c in sys.argv[6:]:
        (v, k, d), out = match(anchor, box, c)
        print(flush=True, *[f"{c.split('/')[-1][:50]:50s} best k {k:.3f} ncc {v:.3f} shift {d}  | k=1: {out.get(1.0, float('nan')):.3f}  k=1.05: {out.get(1.05, float('nan')):.3f}  k=0.952: {out.get(0.952, float('nan')):.3f}"])
