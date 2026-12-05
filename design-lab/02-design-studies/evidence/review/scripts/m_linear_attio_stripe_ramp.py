# Re-measure Linear 04/05, Attio 01, Stripe 09, Ramp 01 claims.
import sys; sys.path.insert(0, "02-design-studies/evidence/review/scripts")
from rm import *
import statistics as st
S = 1920/1440
def textpitch(a, x0, x1, y0, y1, thr=80):
    g = L(a)[y0:y1, x0:x1]
    bg = np.median(g)
    rows = ((bg - g) > thr).any(1)
    tops = [y0+i for i in range(1, len(rows)) if rows[i] and not rows[i-1]]
    return tops
a = load(LIB + "linear/04-issue-list-row-hover.jpg")[:1200]
print("L04 frame", mode(a, 20, 700, 250, 300), "canvas", mode(a, 600, 600, 1000, 400))
print("L04 hover row", mode(a, 900, 400, 700, 40), "plain row", mode(a, 900, 340, 700, 40))
print("L04 group band", mode(a, 900, 128, 700, 30))
print("L04 hover band edges (vprofile x=1000 y385-460):", vprofile(a, 1000, 385, 460))
t = textpitch(a, 485, 800, 180, 440); print("L04 title tops", t, [t[i+1]-t[i] for i in range(len(t)-1)])
a = load(LIB + "linear/05-project-issues-grouped.jpg")[:1200]
t = textpitch(a, 480, 900, 150, 1190); d=[t[i+1]-t[i] for i in range(len(t)-1)]
print("L05 tops", t); print("L05 diffs", d)
a = load(LIB + "attio/01-companies-table.jpg")[:1200]
r = rules_y(a, 1500, 1600, 150, 1190, delta=3, frac=0.7); d=[round(r[i+1]-r[i],2) for i in range(len(r)-1)]
print("A01 rules", r); print("A01 diffs", d)
body=[x for x in d if 40<x<52]
if body: print("A01 mean %.2f img -> %.2f css (n=%d)"%(st.mean(body), st.mean(body)/S, len(body)))
if len(r)>3: print("A01 span pitch %.2f css"%((r[-1]-r[1])/(len(r)-2)/S))
a = load(LIB + "stripe/09-payments-list-status-filters.jpg")[:1200]
r = rules_y(a, 1200, 1500, 300, 1190, delta=3, frac=0.7); d=[round(r[i+1]-r[i],2) for i in range(len(r)-1)]
print("S09 rules", r); print("S09 diffs", d)
if len(r)>3: print("S09 span pitch %.2f css"%((r[-1]-r[1])/(len(r)-2)/S))
print("S09 vrules (sidebar edge)", rules_x(a, 200, 1100, 250, 360, delta=2, frac=0.7))
from PIL import Image
im = Image.open(LIB + "ramp/01-bills-drafts-shell-saved-views.png"); print("R01 size", im.size, im.mode)
a = load(LIB + "ramp/01-bills-drafts-shell-saved-views.png")
print("R01 sidebar", mode(a, 20, a.shape[0]-500, 300, 300), "canvas", mode(a, a.shape[1]-500, a.shape[0]-400, 300, 200))
