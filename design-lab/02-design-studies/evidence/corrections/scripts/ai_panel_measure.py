# Docked AI side panels (Attio 27, Notion 15/16, Stripe 25, Mercury 18 floating): panel edge, header rule, composer box, text inset, body cap. Mobbin 1.333. Run from design-lab/.
import sys; sys.path.insert(0, "02-design-studies/evidence/review/scripts")
sys.path.insert(0, "02-design-studies/evidence/corrections/scripts")
from rm import *
from ramp_scale import bbox
S = 1920 / 1440
def c(v): return round(v / S, 1)
def vrule(a, y0, y1, x0, x1):
    return rules_x(a, y0, y1, x0, x1, delta=3, frac=0.8)
def hrules(a, x0, x1, y0, y1, frac=0.8):
    return rules_y(a, x0, x1, y0, y1, delta=3, frac=frac)
def dips(a, y, x0, x1, d=4):
    g = L(a)[y]; return [x for x in range(x0, x1) if g[x] <= g[x-2]-d and g[x] <= g[x+2]-d]
def vdips(a, x, y0, y1, d=4):
    g = L(a)[:, x]; return [y for y in range(y0, y1) if g[y] <= g[y-2]-d and g[y] <= g[y+2]-d]
cases = {
 "attio27": ("attio/27-workflow-built-by-ask-attio.jpg", 1300, 1500, 1060, 1490, 1905, 1110),
 "notion16": ("notion/16-ai-panel-critique-suggested-revision.jpg", 1300, 1500, 1100, 1490, 1905, 1100),
 "notion15": ("notion/15-ai-panel-docked-page-context-chips.jpg", 1300, 1500, 1100, 1490, 1905, 1100),
 "stripe25": ("stripe/25-stripe-assistant-panel-payments-analytics.jpg", 1300, 1500, 1020, 1495, 1905, 1020),
}
for k, (p, xa, xb, ycomp, cx0, cx1, yv) in cases.items():
    a = load(LIB + p)[:1200]
    vr = vrule(a, 200, 900, xa, xb)
    edge = vr[0] if vr else None
    hr = hrules(a, int(edge) + 5 if edge else 1500, 1910, 20, 140)
    cd = dips(a, ycomp, cx0 - 30, cx1 + 10)
    vd = vdips(a, int((cd[0] + cd[-1]) / 2) if cd else 1700, 900, 1199)
    print(k, "panel edge img", vr, "-> panel width css", c(1920 - edge) if edge else None, "share %.1f%%" % ((1920 - edge) / 1920 * 100) if edge else "")
    print("   header rule y img", hr, "-> css", [c(v) for v in hr])
    print("   composer x dips", cd[:2], cd[-2:], "width css", c(cd[-1] - cd[0] + 1) if cd else None, "| inset from panel edge css", c(cd[0] - edge) if cd and edge else None, "right inset css", c(1919 - cd[-1]) if cd else None)
    print("   composer y dips (centre column)", vd[:3], vd[-3:])
a = load(LIB + "mercury/18-home-ai-assistant-conversation.jpg")[:1200]
d = dips(a, 1000, 1300, 1919); print("merc18 floating x dips", d[:3], d[-3:], "width css", c(d[-1] - d[0] + 1), "right gap css", c(1919 - d[-1]))
v = vdips(a, 1600, 520, 1199); print("merc18 y dips", v[:3], v[-4:], "height css", c(v[-1] - v[0]))
cd = dips(a, 1122, 1350, 1880); print("merc18 composer", cd[:2], cd[-2:], c(cd[-1] - cd[0] + 1))
