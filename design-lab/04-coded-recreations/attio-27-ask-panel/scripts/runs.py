# Prints colour runs (merged within tol) along a row "y N" or column "x N" between lo and hi. Usage: py -3 runs.py IMG y|x N lo hi [tol] [minlen]
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
ax, n, lo, hi = sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
tol = int(sys.argv[6]) if len(sys.argv) > 6 else 3; mn = int(sys.argv[7]) if len(sys.argv) > 7 else 1
line = a[n, lo:hi] if ax == 'y' else a[lo:hi, n]
out = []; s = 0
for i in range(1, len(line) + 1):
    if i == len(line) or np.abs(line[i] - line[s]).max() > tol:
        if i - s >= mn: out.append(f"{s+lo}+{i-s}:#{''.join('%02x' % v for v in line[s])}")
        s = i
print(' '.join(out))
