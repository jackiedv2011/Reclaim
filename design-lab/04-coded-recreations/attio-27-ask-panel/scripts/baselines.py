# For a column range, prints each text line's baseline (img px) and ink x-extent, using tools/typemeasure. Usage: py -3 baselines.py IMG x0 x1 [y0 y1]
import sys, os
sys.path.insert(0, 'C:/Users/g0dpl/Documents/Projects/AP-Leak-Finder/design-lab/tools')
import typemeasure as t
from PIL import Image
p = sys.argv[1]; x0, x1 = int(sys.argv[2]), int(sys.argv[3])
y0, y1 = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, Image.open(p).height)
for m in t.measure(p, (x0, y0, x1, y1), float(__import__("os").environ.get("SC","1.33333")), 0.727, quiet=True):
    print(f"base {m['base']:5} top {m['top']:5} x {m.get('x0', '')}  css base {m['base']/1.33333:7.2f}")
