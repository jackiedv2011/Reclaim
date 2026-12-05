# Quick pixel probes for recreation work. Usage:
#   py -3 probe.py IMG row Y X0 X1        -> luminance runs along a row (value changes)
#   py -3 probe.py IMG col X Y0 Y1        -> luminance runs along a column
#   py -3 probe.py IMG bands X0 X1 Y0 Y1 [delta=40]  -> text/ink bands (rows with ink) with x extents
#   py -3 probe.py IMG px X Y             -> RGB at a point (3x3 mean)
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
L = (a[..., 0] * 299 + a[..., 1] * 587 + a[..., 2] * 114) // 1000
cmd = sys.argv[2]; v = [int(x) for x in sys.argv[3:]]
def runs(line, off):
    out = []; s = 0
    for i in range(1, len(line) + 1):
        if i == len(line) or abs(line[i] - line[s]) > 2:
            out.append(f"{off + s}-{off + i - 1}:{line[s]}"); s = i
    print(' '.join(out))
if cmd == 'row': runs(L[v[0], v[1]:v[2]], v[1])
elif cmd == 'col': runs(L[v[1]:v[2], v[0]], v[1])
elif cmd == 'px':
    c = a[v[1]-1:v[1]+2, v[0]-1:v[0]+2].reshape(-1, 3).mean(0); print('#%02x%02x%02x' % tuple(int(round(x)) for x in c))
elif cmd == 'bands':
    x0, x1, y0, y1 = v[:4]; d = v[4] if len(v) > 4 else 40
    s = L[y0:y1, x0:x1]; bg = np.median(s, axis=1, keepdims=True); bg = np.bincount(s.ravel()).argmax()
    ink = (bg - s) > d; rows = ink.any(1); y = 0
    while y < len(rows):
        if rows[y]:
            e = y
            while e + 1 < len(rows) and rows[e + 1]: e += 1
            xs = np.where(ink[y:e + 1].any(0))[0]
            print(f"y {y0 + y}-{y0 + e} (h {e - y + 1})  x {x0 + xs[0]}-{x0 + xs[-1]}")
            y = e + 1
        else: y += 1
