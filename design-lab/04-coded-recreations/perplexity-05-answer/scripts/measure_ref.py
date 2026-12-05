# Measures geometry of ref.png (or a render) for the perplexity-05 recreation: rules, card edges, text bands, colours.
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', '..', 'tools'))
import numpy as np
from PIL import Image
import layout_measure as L
p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'ref.png')
im = Image.open(p).convert('RGB'); a = np.asarray(im).astype(int); g = L.gray(im)
print('size', im.size)
print('vlines full height', L.vlines(g, 100, 1000, frac=0.9, delta=3))
print('hlines across main', L.hlines(g, 300, 1400, frac=0.8, delta=3, y0=0, y1=200))
def prof(y, x0, x1):
    row = g[y, x0:x1]; return [(x0 + i, int(v)) for i, v in enumerate(row)]
def edges_row(y, x0, x1, d=4):
    row = g[y, x0:x1].astype(int); out=[]
    for i in range(1, len(row)):
        if abs(row[i]-row[i-1])>=d: out.append((x0+i, int(row[i-1]), int(row[i])))
    return out
def edges_col(x, y0, y1, d=4):
    col = g[y0:y1, x].astype(int); out=[]
    for i in range(1, len(col)):
        if abs(col[i]-col[i-1])>=d: out.append((y0+i, int(col[i-1]), int(col[i])))
    return out
print('sidebar border row 600', edges_row(600, 240, 270, 2))
print('header bottom col 1500', edges_col(1500, 50, 90, 2))
print('composer row 1125 left', edges_row(1125, 380, 420, 2)); print('composer row 1125 right', edges_row(1125, 1295, 1330, 2))
print('composer col 900', edges_col(900, 1050, 1205, 2))
print('rail col 1600', edges_col(1600, 100, 260, 2)); print('rail row 160', edges_row(160, 1425, 1450, 2), edges_row(160, 1855, 1880, 2))
print('share button row 35', edges_row(35, 1680, 1920, 8)); print('share col 1850', edges_col(1850, 0, 70, 8))
print('btn col 1712', edges_col(1712, 0, 70, 2)); print('btn col 1768', edges_col(1768, 0, 70, 2))
print('sel nav col 200', edges_col(200, 110, 190, 2)); print('sel nav row 150', edges_row(150, 0, 30, 2), edges_row(150, 230, 252, 2))
print('footer rule col 120', edges_col(120, 1060, 1100, 2))
# text bands in answer column
for (t,b,l,r) in L.bands(g, 400, 1300, 75, 1000, delta=60):
    print('band', t, b, b-t, l, r)
