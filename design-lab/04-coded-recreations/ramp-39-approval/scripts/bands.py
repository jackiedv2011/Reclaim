# Prints text bands (rows with ink) and their x ink extent for an image region. Usage: py -3 bands.py IMG [x0 x1] [thr]
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('L')).astype(int)
x0, x1 = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, a.shape[1])
thr = int(sys.argv[4]) if len(sys.argv) > 4 else 120
sub = a[:, x0:x1]
bg = np.median(sub, axis=1, keepdims=True)
ink = (bg - sub) > thr
rows = ink.any(axis=1)
y = 0
while y < len(rows):
    if rows[y]:
        s = y
        while y < len(rows) and rows[y]: y += 1
        cols = np.where(ink[s:y].any(axis=0))[0]
        print(f"y {s:4d}-{y-1:4d} h {y-s:3d}  x {cols[0]+x0:4d}-{cols[-1]+x0:4d} w {cols[-1]-cols[0]+1:4d}")
    y += 1
