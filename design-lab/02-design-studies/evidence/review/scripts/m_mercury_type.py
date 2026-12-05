# Mercury: cents ratio and lift; title cap; column header and body ink colours.
import sys; sys.path.insert(0, "02-design-studies/evidence/review/scripts")
from rm import *
a = load(LIB + "mercury/02-transactions-detail-drawer.jpg")[:1200]
g = L(a)
def cols_ink(x0, x1, y0, y1, thr=100):
    m = (255 - g[y0:y1, x0:x1]) > thr
    xs = np.where(m.any(0))[0] + x0
    # split into glyph runs
    runs = []; s = xs[0]; p = xs[0]
    for x in xs[1:]:
        if x > p + 1: runs.append((s, p)); s = x
        p = x
    runs.append((s, p))
    out = []
    for r0, r1 in runs:
        mm = (255 - g[y0:y1, r0:r1+1]) > thr
        ys = np.where(mm.any(1))[0] + y0
        out.append((r0, r1, ys.min(), ys.max(), ys.max()-ys.min()+1))
    return out
for name, box in [("summary -$14.15", (300, 395, 280, 315)), ("summary $20.00", (540, 620, 280, 315)), ("drawer -$2.55", (1440, 1545, 225, 265)), ("row -$10.60", (935, 1012, 530, 560))]:
    print(name)
    for r in cols_ink(*box): print("   ", r)
print("title 'T'"); [print("   ", r) for r in cols_ink(300, 330, 110, 160)][:1]
# column header ink: 'Amount' header at x 950-1010, y 348-368
def darkest(x0, y0, x1, y1, frac=0.04):
    p = a[y0:y1, x0:x1].reshape(-1, 3); l = L(p[None])[0]
    idx = np.argsort(l)[:max(1, int(len(l)*frac))]
    return hexc(p[idx].mean(0))
print("header 'Amount' ink", darkest(950, 348, 1010, 370))
print("header 'To/From' ink", darkest(468, 348, 530, 370))
print("header 'Date' ink", darkest(346, 348, 382, 370))
print("body 'Google Workspace' ink", darkest(525, 405, 690, 432))
print("title ink", darkest(305, 118, 495, 158))
print("summary label ink", darkest(305, 258, 488, 280))
