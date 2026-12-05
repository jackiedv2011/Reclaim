# Measures ref.png geometry (rules, text bands, segments) for the mercury-01-table recreation. Usage: py -3 measure_ref.py IMG
import sys; sys.path.insert(0, 'tools')
import layout_measure as L
im = L.load(sys.argv[1]); g = L.gray(im)
print('vlines (y 100-1150):', L.vlines(g, 100, 1150, frac=0.9, delta=4))
hl = L.hlines(g, 700, 1300, frac=0.9, delta=3)
print('hlines main x700-1300:', [(a, b, L.hline_extent(g, a, delta=3)) for a, b in hl])
print('hlines sidebar x20-260:', [(a, b, L.hline_extent(g, a, delta=3)) for a, b in L.hlines(g, 20, 260, frac=0.9, delta=3)])
for (x0, x1, nm) in [(0, 276, 'sidebar'), (290, 1920, 'main')]:
    print('---', nm)
    for s in L.segments(g, x0, x1, 0, 1200, delta=50, gap=14):
        print(s)
