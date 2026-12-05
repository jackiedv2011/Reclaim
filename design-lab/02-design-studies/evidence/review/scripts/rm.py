# Independent re-measurement helpers for the Phase 2 review (PIL + NumPy only; does not import the study tools).
import sys
import numpy as np
from PIL import Image

LIB = "01-reference-library/"

def load(p):
    return np.asarray(Image.open(p).convert("RGB"), dtype=np.int16)

def L(a):
    a = a.astype(np.int32)
    return (a[..., 0] * 299 + a[..., 1] * 587 + a[..., 2] * 114) // 1000

def hexc(c):
    return "#%02x%02x%02x" % tuple(int(round(v)) for v in c)

def mode(a, x, y, w, h):
    p = a[y:y + h, x:x + w].reshape(-1, 3)
    p = p.astype(np.int64)
    keys = p[:, 0] * 65536 + p[:, 1] * 256 + p[:, 2]
    v, c = np.unique(keys, return_counts=True)
    k = v[c.argmax()]
    return hexc((k // 65536, (k // 256) % 256, k % 256)), round(c.max() / len(keys), 2)

def mean(a, x, y, w, h):
    p = a[y:y + h, x:x + w].reshape(-1, 3)
    return hexc(p.mean(0)), round(float(p.std(0).mean()), 2)

def rules_y(a, x0, x1, y0, y1, delta=4, frac=0.9):
    """Rows darker than both rows 2 away by >=delta on >=frac of the strip (1-2 px horizontal rules)."""
    g = L(a)[:, x0:x1]
    out = []
    for y in range(max(2, y0), min(y1, g.shape[0] - 2)):
        hit = ((g[y - 2] - g[y] >= delta) & (g[y + 2] - g[y] >= delta)).mean()
        if hit >= frac:
            out.append(y)
    merged = []
    for y in out:
        if merged and y - merged[-1][-1] <= 2:
            merged[-1].append(y)
        else:
            merged.append([y])
    return [round(sum(m) / len(m), 1) for m in merged]

def rules_x(a, y0, y1, x0, x1, delta=4, frac=0.9):
    t = np.ascontiguousarray(np.transpose(a, (1, 0, 2)))
    return rules_y(t, y0, y1, x0, x1, delta, frac)

def profile(a, y, x0, x1):
    return [int(v) for v in L(a)[y, x0:x1]]

def vprofile(a, x, y0, y1):
    return [int(v) for v in L(a)[y0:y1, x]]

def ink_rows(a, x0, x1, y0, y1, thr=60):
    g = L(a)[y0:y1, x0:x1]
    bg = np.median(np.concatenate([g[0], g[-1]]))
    m = (bg - g) > thr
    rows = np.where(m.any(1))[0]
    cols = np.where(m.any(0))[0]
    if len(rows) == 0:
        return None
    return (x0 + cols.min(), y0 + rows.min(), x0 + cols.max(), y0 + rows.max())

if __name__ == "__main__":
    print("helpers only")
