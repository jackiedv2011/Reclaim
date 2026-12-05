# Lists text segments (ink runs split at >=gap px) in a box of an image: py -3 segs.py IMG x0 y0 x1 y1 [gap] [delta]
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', '..', 'tools'))
from PIL import Image
import layout_measure as L
a = sys.argv; g = L.gray(Image.open(a[1]))
x0, y0, x1, y1 = map(int, a[2:6]); gap = int(a[6]) if len(a) > 6 else 10; d = int(a[7]) if len(a) > 7 else 60
for s in L.segments(g, x0, x1, y0, y1, delta=d, gap=gap):
    print(s, 'w', s[3] - s[2] + 1)
