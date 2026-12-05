# Lists text/ink blocks in a reference and a recreation and prints, per reference block, the offset of the nearest recreation block
# (dx of left and right edge, dy of top and bottom, in image px). Use it to find which element is misplaced after compare.py.
# Usage: py -3 tools/bandsdiff.py ref.png rec.png x0 y0 x1 y1 [delta=50] [gap=14]
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import layout_measure as L

a = sys.argv
x0, y0, x1, y1 = (int(v) for v in a[3:7])
delta = int(a[7]) if len(a) > 7 else 50
gap = int(a[8]) if len(a) > 8 else 14
seg = lambda p: [tuple(int(v) for v in s) for s in L.segments(L.gray(L.load(p)), x0, x1, y0, y1, delta=delta, gap=gap)]
ref, rec = seg(a[1]), seg(a[2])
for t, b, l, r in ref:
    best = min(rec, key=lambda s: abs(s[0] - t) + abs(s[2] - l) + abs(s[3] - r) * .5 + abs(s[1] - b) * .5) if rec else None
    if best:
        print(f"ref y{t}-{b} x{l}-{r}  rec dy {best[0]-t:+d}/{best[1]-b:+d} dx {best[2]-l:+d}/{best[3]-r:+d}")
