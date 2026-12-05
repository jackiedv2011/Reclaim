# Composer box edges (image px) for Perplexity 05, Claude 04, Mercury 43 by luminance dips along one row; converts at Mobbin 1.333. Run from design-lab/.
import sys; sys.path.insert(0, "02-design-studies/evidence/review/scripts")
from rm import *
def edges(p, y, x0, x1, d=4):
    a = load(LIB + p); g = L(a)[y, :]
    bg = np.median(g[x0:x1])
    dips = [x for x in range(x0, x1) if g[x] <= g[x-2] - d and g[x] <= g[x+2] - d]
    return dips[0], dips[-1], bg
for p, ys, x0, x1 in [("ai-products/perplexity/05-answer-inline-citations-sources-usage.jpg", (1085, 1105, 1170), 300, 1400),
                      ("ai-products/claude/04-response-streaming-thinking-summary.jpg", (1050, 1090, 1140), 560, 1700),
                      ("mercury/43-command-ai-answer.jpg", None, 300, 1800)]:
    if ys is None:
        a = load(LIB + p); print(p, a.shape); continue
    for y in ys:
        l, r, bg = edges(p, y, x0, x1)
        print(p.split('/')[-1][:12], "y", y, "left", l, "right", r, "outer", r - l + 1, "img = %.1f css @1.333, %.1f @1.27" % ((r - l + 1) / 1.3333, (r - l + 1) / 1.27))
