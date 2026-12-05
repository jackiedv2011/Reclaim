# Finds inline citation pill boxes (fill darker than canvas) near given seeds; prints box in img px and CSS px. py -3 pills.py IMG
import sys
from PIL import Image; import numpy as np
a = np.asarray(Image.open(sys.argv[1]).convert('L')).astype(int)
S = 1920 / 1512
seeds = {'heart': (838, 900, 108, 145), 'ahajournals': (538, 650, 262, 300), 'nutrition': (656, 870, 470, 510), 'hh1': (690, 820, 546, 586), 'hh2': (528, 660, 622, 662), 'time': (1145, 1200, 778, 816)}
for k, (x0, x1, y0, y1) in seeds.items():
    sub = a[y0:y1, x0:x1]
    m = sub < 243  # fill and ink
    rows = np.where(m.mean(1) > 0.5)[0]; cols = np.where(m[rows].mean(0) > 0.6)[0] if len(rows) else []
    if not len(rows): print(k, 'none'); continue
    t, b = y0 + rows[0], y0 + rows[-1]; l, r = x0 + cols[0], x0 + cols[-1]
    fill = int(np.median(a[t + 2:t + 4, l + 3:r - 3]))
    print(f'{k:12s} box x {l}-{r} y {t}-{b}  w {r-l+1} h {b-t+1} img | css x {l/S:.1f} y {t/S:.1f} w {(r-l+1)/S:.1f} h {(b-t+1)/S:.1f} | fill L {fill}')
