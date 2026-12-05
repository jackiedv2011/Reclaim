# shiftssim.py REF A B regions.json : per region SSIM of A and B vs REF at 0 shift, and best per-line-band integer shift (+-3) inside the region
import sys, json, numpy as np
from PIL import Image
sys.path.insert(0,'tools'); from compare import ssim, to_gray
L=lambda p: to_gray(np.asarray(Image.open(p).convert('RGB')).astype(float))
R,A,B=L(sys.argv[1]),L(sys.argv[2]),L(sys.argv[3]); regs=json.load(open(sys.argv[4]))
def bands(g,x0,x1,y0,y1):
    s=g[y0:y1,x0:x1]; bg=np.median(s); m=(np.abs(s-bg)>30).any(1); out=[];i=0
    while i<len(m):
        if m[i]:
            j=i
            while j<len(m) and m[j]: j+=1
            out.append((y0+max(0,i-4),y0+min(len(m),j+4))); i=j
        else: i+=1
    return out
def aligned(X,r):
    x0,y0,x1,y1=r['x'],r['y'],r['x']+r['w'],r['y']+r['h']; Y=X.copy()
    for a,b in bands(R,x0,x1,y0,y1):
        best=None
        for dy in range(-3,4):
            for dx in range(-3,4):
                if a+dy<0 or b+dy>X.shape[0] or x0+dx<0 or x1+dx>X.shape[1]: continue
                e=np.abs(R[a:b,x0:x1]-X[a+dy:b+dy,x0+dx:x1+dx]).mean()
                if best is None or e<best[0]: best=(e,dx,dy)
        _,dx,dy=best; Y[a:b,x0:x1]=X[a+dy:b+dy,x0+dx:x1+dx]
    return Y
print('region             A0     B0   | A_al   B_al  (per-line best shift)')
for r in regs:
    sl=(slice(r['y'],r['y']+r['h']),slice(r['x'],r['x']+r['w']))
    a0=ssim(R[sl],A[sl]); b0=ssim(R[sl],B[sl]); a1=ssim(R[sl],aligned(A,r)[sl]); b1=ssim(R[sl],aligned(B,r)[sl])
    print('%-18s %.3f  %.3f | %.3f  %.3f'%(r['name'],a0,b0,a1,b1))
