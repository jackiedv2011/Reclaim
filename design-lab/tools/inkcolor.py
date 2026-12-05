# Ink colour of text in a box: median of the darkest 4% pixels (approximate; JPEG reads lighter). Usage: py -3 inkcolor.py IMG name:x0,y0,x1,y1 ...
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
for spec in sys.argv[2:]:
    n, b = spec.split(':'); x0, y0, x1, y1 = (int(v) for v in b.split(','))
    p = a[y0:y1, x0:x1].reshape(-1, 3); L = p @ [299, 587, 114]
    k = max(3, len(p) // 25); idx = np.argsort(L)[:k]; c = np.median(p[idx], axis=0)
    print(f"{n:14s} #{int(c[0]):02x}{int(c[1]):02x}{int(c[2]):02x}")
