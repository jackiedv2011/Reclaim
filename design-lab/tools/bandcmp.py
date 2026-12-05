# Compare text ink bands (first ink row and first/last ink column) between ref and render for row windows.
# Usage: py -3 bandcmp.py REF REC x0 x1 "y0-y1" "y0-y1" ...   (delta 50). Prints ref vs rec top/left/right and dy/dx.
import sys
import numpy as np
from PIL import Image
def L(p): return np.asarray(Image.open(p).convert('L')).astype(int)
A, B = L(sys.argv[1]), L(sys.argv[2]); x0, x1 = int(sys.argv[3]), int(sys.argv[4])
def box(g, y0, y1):
    s = g[y0:y1, x0:x1]; bg = np.bincount(s.ravel()).argmax(); ink = (bg - s) > 50
    r = np.where(ink.any(1))[0]; c = np.where(ink.any(0))[0]
    return (y0 + r[0], y0 + r[-1], x0 + c[0], x0 + c[-1]) if len(r) else None
for spec in sys.argv[5:]:
    y0, y1 = (int(v) for v in spec.split('-')); a, b = box(A, y0, y1), box(B, y0, y1)
    if a and b: print(f"{spec:10s} ref t{a[0]} b{a[1]} l{a[2]} r{a[3]} | rec t{b[0]} b{b[1]} l{b[2]} r{b[3]} | dy {b[0]-a[0]:+d} dl {b[2]-a[2]:+d} dr {b[3]-a[3]:+d}")
    else: print(spec, a, b)
