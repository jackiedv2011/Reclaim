# Tests candidate device scales: measures sub-pixel edges (hairline centroids, fill 50% crossings) and reports how close each lands
# on the CSS pixel grid (hairlines at n+0.5, fill edges at n). Lower mean residual = more likely scale.
# Usage: py -3 tools/scaletest.py IMAGE spec.json   spec = [{"kind":"hline"|"vline"|"hedge"|"vedge", "at":<row/col>, "from":a, "to":b, "name":..}]
#   hline/vline: hairline centroid searched in [from,to] along the column/row `at`; hedge/vedge: 50% crossing of a fill edge in [from,to].
import json
import sys
import numpy as np
from PIL import Image


def profile(L, kind, at, a, b):
    return (L[a:b, at] if kind in ('hline', 'hedge') else L[at, a:b]).astype(float)


def measure(L, s):
    p = profile(L, s['kind'], s['at'], s['from'], s['to'])
    if s['kind'] in ('hline', 'vline'):
        bg = np.median(p)
        w = np.clip(bg - p, 0, None)
        return s['from'] + (w * np.arange(len(p))).sum() / w.sum() + 0.5  # pixel centre
    lo, hi = p[0], p[-1]
    mid = (lo + hi) / 2
    for i in range(1, len(p)):
        if (p[i - 1] - mid) * (p[i] - mid) <= 0 and p[i] != p[i - 1]:
            return s['from'] + i - 1 + (mid - p[i - 1]) / (p[i] - p[i - 1]) + 0.5
    return None


if __name__ == '__main__':
    L = np.asarray(Image.open(sys.argv[1]).convert('L')).astype(float)
    spec = json.load(open(sys.argv[2]))
    pos = [(s, measure(L, s)) for s in spec]
    for s, v in pos:
        print(f"{s['name']:18s} {s['kind']:5s} img {v:8.2f}  css@1.3333 {v / (4 / 3):8.2f}  css@1.2698 {v / 1.2698:8.2f}")
    for sc in (4 / 3, 1.2698, 1.25, 1.3, 1.35):
        r = []
        for s, v in pos:
            c = v / sc - (0.5 if s['kind'] in ('hline', 'vline') else 0)
            r.append(abs(c - round(c)))
        print(f"scale {sc:.4f}: mean residual {np.mean(r):.3f} css px (random = 0.25)")
