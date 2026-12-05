# Cap heights for Linear row titles, Attio header ink, Ramp 06 title and table, V2 counts.
import sys; sys.path.insert(0, "02-design-studies/evidence/review/scripts")
from rm import *
def glyphs(a, x0, x1, y0, y1, thr=90):
    g = L(a)[y0:y1, x0:x1]; bg = np.median(g)
    m = (bg - g) > thr
    xs = np.where(m.any(0))[0]
    runs=[]; s=xs[0]; p=xs[0]
    for x in xs[1:]:
        if x>p+1: runs.append((s,p)); s=x
        p=x
    runs.append((s,p))
    out=[]
    for r0,r1 in runs:
        ys=np.where(m[:,r0:r1+1].any(1))[0]; out.append((x0+r0, y0+ys.min(), y0+ys.max(), ys.max()-ys.min()+1))
    return out
a = load(LIB + "linear/04-issue-list-row-hover.jpg")[:1200]
for y0 in (185, 241, 297, 353, 409):
    gl = glyphs(a, 486, 500, y0, y0+28)   # first capital letter of each title
    print("L04 first cap", gl[:1])
a = load(LIB + "linear/09-issue-detail-subissues.jpg")[:1200]
print("L09 size", a.shape)
from PIL import Image
r6 = load(LIB + "ramp/06-vendor-profile-bills-pos.png"); print("R06", r6.shape)
