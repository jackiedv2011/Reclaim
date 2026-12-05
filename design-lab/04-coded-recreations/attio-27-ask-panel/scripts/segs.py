# Per text band in a column range, prints ink segments split at gaps > G px. Usage: py -3 segs.py IMG x0 x1 thr gap [y0 y1]
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('L')).astype(int)
x0, x1, thr, G = map(int, sys.argv[2:6]); y0, y1 = (int(sys.argv[6]), int(sys.argv[7])) if len(sys.argv) > 7 else (0, a.shape[0])
sub = a[y0:y1, x0:x1]; ink = (np.median(sub, axis=1, keepdims=True) - sub) > thr
rows = ink.any(1); y = 0
while y < len(rows):
    if rows[y]:
        s = y
        while y < len(rows) and rows[y]: y += 1
        cols = np.where(ink[s:y].any(0))[0]; segs = []; st = p = cols[0]
        for c in cols[1:]:
            if c - p > G: segs.append((st + x0, p + x0)); st = c
            p = c
        segs.append((st + x0, p + x0))
        print(f"y {s+y0}-{y-1+y0}:", ' '.join(f"{a_}-{b_}({b_-a_+1})" for a_, b_ in segs))
    y += 1
