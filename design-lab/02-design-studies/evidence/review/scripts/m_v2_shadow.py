# V2 drawer shadow reach (Findings render, 2x) and Ask popover shadow (Vendor render).
import sys; sys.path.insert(0, "02-design-studies/evidence/review/scripts")
from rm import *
a = load("02-design-studies/v2-renders/v2-Findings.png"); print("Findings", a.shape)
for y in (1300, 1600):
    p = profile(a, y, 1960, 2090); print("y", y, p)
    # reach: first x (from left) where lum < 255-1
    xs = [i for i, v in enumerate(p) if v < 254]
    print("  first <254 at img x", 1960 + xs[0], "edge darkest", min(p), "at", 1960 + p.index(min(p)))
a = load("02-design-studies/v2-renders/v2-Vendor.png"); print("Vendor", a.shape)
