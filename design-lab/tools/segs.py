# Horizontal ink segments within a row band: prints x-runs of ink separated by gaps >= GAP. Usage: py -3 segs.py IMG X0 X1 Y0 Y1 [delta=40] [gap=10]
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('L')).astype(int)
x0, x1, y0, y1 = (int(v) for v in sys.argv[2:6]); d = int(sys.argv[6]) if len(sys.argv) > 6 else 40; g = int(sys.argv[7]) if len(sys.argv) > 7 else 10
s = a[y0:y1, x0:x1]; bg = np.bincount(s.ravel()).argmax(); ink = (np.abs(bg - s) > d)
cols = np.where(ink.any(0))[0]
if len(cols) == 0: print('none'); sys.exit()
st = cols[0]; pv = cols[0]; out = []
for c in list(cols[1:]) + [10**9]:
    if c - pv > g:
        rows = np.where(ink[:, st:pv + 1].any(1))[0]
        out.append(f"x{x0 + st}-{x0 + pv} y{y0 + rows[0]}-{y0 + rows[-1]}"); st = c
    pv = c
print(' | '.join(out))
