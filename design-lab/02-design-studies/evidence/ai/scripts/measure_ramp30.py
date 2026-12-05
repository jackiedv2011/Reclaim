import sys
sys.path.insert(0,'tools')
import numpy as np
from PIL import Image
from colorprobe import hexof, patch, contrast
import typemeasure as tm
R='01-reference-library/'
def A(p): return np.asarray(Image.open(R+p).convert('RGB')).astype(float)
def P(name,p,x,y,w=6,h=6):
    a=A(p); c,n=patch(a,x,y,w,h); print(f'{name:40s} {hexof(c)} noise {n:.1f}')
    return c
def T(name,p,box,scale):
    print('--',name); tm.measure(R+p,box,scale)
def prof(name,p,x0,y,x1):
    a=A(p); row=a[y,x0:x1]; print(name,[hexof(c) for c in row])
# Ramp 30 verdict card (E 2x per index)
r='ramp/30-ai-bill-review-recommended-queue.png'
prof('ramp30 card left edge y500',r,498,500,514)
prof('ramp30 card top edge col', r,700,340,352) if False else None
a=A(r); col=a[340:356,700]; print('ramp30 top edge', [hexof(c) for c in col])
P('ramp30 card inside',r,1500,560)
P('ramp30 page',r,1000,700)
P('ramp30 chip Line1 bg',r,1372,506,4,4)
P('ramp30 approve btn',r,1470,1240,6,6)
P('ramp30 reject border',r,1273,1250,2,6)
T('ramp30 title',r,(525,380,900,435),2)
T('ramp30 summary',r,(525,445,1620,490),2)
T('ramp30 chip text',r,(1372,500,1432,538),2)
T('ramp30 checks link',r,(530,560,720,595),2)
T('ramp30 H1 Staples',r,(500,45,800,120),2)
