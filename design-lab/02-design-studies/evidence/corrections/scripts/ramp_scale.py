# Ramp scale calibration: measures the same UI elements (image px) in Ramp docs PNG 01 (2x retina) and video frames 29/30, to settle the video-frame scale. Run from design-lab/.
import sys; sys.path.insert(0, "02-design-studies/evidence/review/scripts")
from rm import *
def bbox(a, x0, y0, x1, y1, thr=60):
    g = L(a)[y0:y1, x0:x1]
    bg = np.median(np.concatenate([g[0], g[-1], g[:, 0], g[:, -1]]))
    m = (bg - g) > thr
    ys, xs = np.where(m)
    if not len(ys): return None
    return (x0 + xs.min(), y0 + ys.min(), x0 + xs.max(), y0 + ys.max(), xs.max() - xs.min() + 1, ys.max() - ys.min() + 1)
def tops(a, x0, x1, y0, y1, thr=80):
    g = L(a)[y0:y1, x0:x1]; bg = np.median(g); r = ((bg - g) > thr).any(1)
    return [y0 + i for i in range(1, len(r)) if r[i] and not r[i - 1]]
if __name__ == "__main__":
    which = sys.argv[1]; a = load(LIB + "ramp/" + which)
    for spec in sys.argv[2:]:
        k, *v = spec.split(":"); v = [int(x) for x in v[0].split(",")]
        if k == "bbox": print(spec, bbox(a, *v))
        elif k == "bboxt": print(spec, bbox(a, *v[:4], thr=v[4]))
        elif k == "tops": t = tops(a, *v); print(spec, t, [t[i+1]-t[i] for i in range(len(t)-1)])
        elif k == "rules": r = rules_y(a, v[0], v[1], v[2], v[3], delta=3, frac=0.7); print(spec, r, [round(r[i+1]-r[i],1) for i in range(len(r)-1)])
        elif k == "rulesx": r = rules_x(a, v[0], v[1], v[2], v[3], delta=3, frac=0.7); print(spec, r)
