# Mercury 02 column-header ink: mean of the darkest 3% and 4% of pixels in each header word, and WCAG contrast on white. Run from design-lab/.
import sys; sys.path.insert(0, "02-design-studies/evidence/review/scripts")
from rm import *
a = load(LIB + "mercury/02-transactions-detail-drawer.jpg")
def lum(c):
    c = [v / 255 for v in c]; c = [v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4 for v in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
for name, box in [("Date", (346, 345, 385, 372)), ("To/From", (466, 345, 532, 372)), ("Amount", (950, 345, 1012, 372)), ("Account", (1046, 345, 1112, 372)), ("Method", (1270, 345, 1330, 372))]:
    x0, y0, x1, y1 = box; p = a[y0:y1, x0:x1].reshape(-1, 3).astype(float); l = p.mean(1); o = np.argsort(l)
    for f in (0.03, 0.04):
        c = p[o[:max(3, int(len(o) * f))]].mean(0)
        print(name, f, hexc(c), "contrast %.2f" % (1.05 / (lum(c) + .05)))
