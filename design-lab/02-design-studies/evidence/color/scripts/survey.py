import sys; sys.path.insert(0,'tools')
from colorprobe import *
for f in sys.argv[1:]:
    spec=None
    if '@' in f: f,spec=f.split('@')
    a=load(f); H,W,_=a.shape
    print('==',f,W,H)
    ys=[int(v) for v in spec.split(',')] if spec else [int(H*.3),int(H*.6),int(H*.9)]
    for y in ys:
        r=runs(a,0,y,W-1,y,tol=2.5,minlen=12)
        print(' y=%d:'%y,' '.join('%s[%d..%d]'%(hexof(c),s,s+l) for s,l,c in r))
