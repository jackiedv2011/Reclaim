# Re-measure Mercury 02 claims: sidebar width, row pitch, drawer box, surface colours, shadow, title, cents.
import sys; sys.path.insert(0, "02-design-studies/evidence/review/scripts")
from rm import *
a = load(LIB + "mercury/02-transactions-detail-drawer.jpg")[:1200]
S = 1920 / 1440
print("size", a.shape)
# sidebar edge: vertical rules in sidebar region rows 100-1150
print("vrules x 200-320:", rules_x(a, 100, 1150, 200, 320, delta=3, frac=0.8))
print("vrules x 1380-1440:", rules_x(a, 120, 1150, 1380, 1440, delta=3, frac=0.6))
# row rules in an empty strip of the table (x 1020-1040 between Amount and Account)
r = rules_y(a, 1015, 1040, 330, 1100, delta=3, frac=0.8)
print("row rules y:", r)
d = [round(r[i+1]-r[i], 1) for i in range(len(r)-1)]
print("diffs img:", d)
body = [x for x in d if 55 < x < 75]
import statistics as st
print("mean row img %.2f -> css %.2f" % (st.mean(body), st.mean(body)/S))
# sidebar fill vs canvas
print("sidebar mode", mode(a, 20, 760, 230, 300))
print("canvas mode", mode(a, 600, 1040, 500, 40))
print("selected row mean", mean(a, 700, 395, 180, 40), "mode", mode(a, 700, 395, 180, 40))
print("row divider profile x=1030 y 445-456", vprofile(a, 1030, 444, 456))
print("top bar rule profile x=900 y 74-86", vprofile(a, 900, 74, 86))
print("sidebar edge profile y=900 x 266-282", profile(a, 900, 266, 282))
# drawer: left edge profile across x 1380-1425 at y=600 (shadow ramp) and right edge
print("drawer left profile y=650 x1385-1420", profile(a, 650, 1385, 1420))
print("drawer right profile y=650 x1900-1920", profile(a, 650, 1900, 1920))
print("drawer top profile x=1600 y80-100", vprofile(a, 1600, 78, 100))
print("drawer bottom profile x=1600 y1180-1200", vprofile(a, 1600, 1180, 1200))
