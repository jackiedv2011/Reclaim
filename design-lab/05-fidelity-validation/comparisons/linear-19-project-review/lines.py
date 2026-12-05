# lines.py REF TRACED LAYOUT x0 x1 y0 y1: find ink line bands in REF, report top/left/right offsets for traced and layout
import sys, numpy as np
from PIL import Image
L=lambda p: np.asarray(Image.open(p).convert('L')).astype(int)
A,T,B=L(sys.argv[1]),L(sys.argv[2]),L(sys.argv[3]); x0,x1,y0,y1=map(int,sys.argv[4:8])
def ink(g,a,b):
    s=g[a:b,x0:x1]; bg=np.bincount(s.ravel()).argmax(); return (bg-s)>50
m=ink(A,y0,y1).any(1); bands=[];i=0
while i<len(m):
    if m[i]:
        j=i
        while j<len(m) and m[j]: j+=1
        if j-i>=5: bands.append((y0+i,y0+j))
        i=j
    else: i+=1
def box(g,a,b):
    k=ink(g,a,b); r=np.where(k.any(1))[0]; c=np.where(k.any(0))[0]
    return (a+r[0],a+r[-1],x0+c[0],x0+c[-1]) if len(r) else None
rows=[]
for a,b in bands:
    w0,w1=a-4,b+4; ra,rt,rb=box(A,w0,w1),box(T,w0,w1),box(B,w0,w1)
    if not(ra and rt and rb): continue
    rows.append((a, rt[0]-ra[0], rb[0]-ra[0], rt[2]-ra[2], rb[2]-ra[2], rb[0]-rt[0], rb[2]-rt[2]))
print('ref_top  trc_dy lay_dy  trc_dl lay_dl | lay-trc dy dl')
for r in rows: print('%5d   %+3d   %+3d     %+3d   %+3d   |  %+3d %+3d'%r)
d=np.array([r[1:] for r in rows])
print('mean |dy| traced %.2f layout %.2f ; mean |dl| traced %.2f layout %.2f ; layout-traced dy range %d..%d'%(abs(d[:,0]).mean(),abs(d[:,1]).mean(),abs(d[:,2]).mean(),abs(d[:,3]).mean(),d[:,4].min(),d[:,4].max()))
