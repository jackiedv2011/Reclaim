import sys; sys.path.insert(0,'tools')
from colorprobe import *
A=None
def use(f): 
    global A; A=load(f); print('==',f)
def P(lab,x,y,w,h):
    c,s=patch(A,x,y,w,h); print('  patch %-22s %s  noise %.1f'%(lab,describe(c),s)); return c
def M(lab,x,y,w,h):
    c,sh=mode(A,x,y,w,h); print('  mode  %-22s %s  share %.0f%%'%(lab,describe(c),sh*100)); return c
def I(lab,x,y,w,h,bg=None,light=False):
    c=ink(A,x,y,w,h,dark_on_light=not light); 
    if bg is None: bg,_=mode(A,x,y,w,h)
    print('  ink   %-22s %s  on %s contrast %.2f'%(lab,describe(c),hexof(bg),contrast(c,bg))); return c
def E(lab,x0,y0,x1,y1):
    b,e,af,cr=edge(A,x0,y0,x1,y1); print('  edge  %-22s %s -> %s -> %s  line contrast %.3f'%(lab,hexof(b),hexof(e),hexof(af),cr))
def PR(lab,x0,y0,x1,y1,step=1):
    px=line(A,x0,y0,x1,y1); print('  prof  %-22s'%lab,' '.join(hexof(c)[1:] for c in px[::step]))
def R(lab,x,y,size,bg=None,corner='tl',thresh=None):
    if bg is None: bg=A[y,x] if corner=='tl' else A[y, x+size-1] if corner=='tr' else A[y+size-1,x] if corner=='bl' else A[y+size-1,x+size-1]
    r,ins=corner_radius(A,x,y,size,bg,thresh,corner); print('  radius %-21s %s img px = %s CSS px'%(lab, r, None if r is None else round(r/1.333,1)))
CROPS=[]
_R=R
def R(lab,x,y,size,bg=None,corner='tl',thresh=None):
    _R(lab,x,y,size,bg,corner,thresh)
    from PIL import Image
    c=Image.fromarray(A[y:y+size,x:x+size].astype('uint8')).resize((size*6,size*6),Image.NEAREST); CROPS.append((lab,c))
def save_crops(name):
    from PIL import Image, ImageDraw
    if not CROPS: return
    W=sum(c.width+10 for _,c in CROPS); H=max(c.height for _,c in CROPS)+20
    im=Image.new('RGB',(W,H),'#888'); x=0; d=ImageDraw.Draw(im)
    for lab,c in CROPS: im.paste(c,(x,20)); d.text((x+2,4),lab,fill='white'); x+=c.width+10
    im.save(sys.argv[1]+"/../crops/"+name+'.png'); CROPS.clear()
