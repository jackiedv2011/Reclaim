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
r='ramp/34-ai-policy-agent-verdicts.png'
for nm,x,y in [('green fill',560,322),('yellow fill',1165,333),('red fill',1785,312)]: P('ramp34 '+nm,r,x,y,4,4)
for nm,y,x0,x1 in [('green edge',300,46,58),('yellow edge',300,667,679),('red edge',290,1256,1268)]: prof('ramp34 '+nm,r,x0,y,x1)
T('ramp34 green title',r,(60,238,260,264),2); T('ramp34 yellow title',r,(682,232,810,256),2); T('ramp34 red title',r,(1272,240,1470,266),2)
T('ramp34 bullet green',r,(78,270,560,288),2)
r='linear/28-triage-intelligence-suggestions-dark.png'
P('lin28 page',r,20,300); P('lin28 card',r,1300,520,4,4)
prof('lin28 card left edge',r,36,400,48)
T('lin28 label Suggestions',r,(66,296,230,330),2); T('lin28 value Slack',r,(428,296,505,330),2); T('lin28 heading',r,(115,228,355,258),2)
prof('lin28 dashed chip top y287',r,255,287,300); 
T('lin28 value FEA',r,(305,358,1230,390),2)
r='linear/29-triage-intelligence-why-suggested-dark.png'
P('lin29 popover bg',r,900,450); T('lin29 why title',r,(355,495,795,530),2); T('lin29 reason bullet',r,(385,555,920,590),2)
P('lin29 accept btn',r,400,945,4,4); T('lin29 accept label',r,(545,945,790,980),2)
r='ai-products/cursor/14-desktop-review-issue-fix-or-dismiss.png'
P('cur14 card bg',r,2700,1100); P('cur14 diff bg',r,2700,600); P('cur14 btn bg',r,345,1162,3,3)
prof('cur14 card left edge',r,240,1000,262)
T('cur14 title',r,(330,905,1370,950),2); T('cur14 body',r,(330,965,2850,1005),2); T('cur14 btn label',r,(352,1165,500,1205),2)
