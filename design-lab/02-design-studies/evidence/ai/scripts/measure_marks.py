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
r='rillet/15-flux-explanation-drawer-ai-draft-approve.png'
P('ril15 AIDraft chip bg',r,392,546,3,3); T('ril15 AIDraft label',r,(415,535,460,550),1)
T('ril15 High confidence',r,(788,533,886,551),1); T('ril15 explanation',r,(410,602,850,618),1)
P('ril15 approve',r,775,922,3,3); P('ril15 regen bg',r,408,940,3,3)
prof('ril15 textbox edge',r,383,700,393)
r='rillet/16-flux-explanation-generating-loading.png'
P('ril16 generating fill',r,700,790,6,6); prof('ril16 generating edge',r,380,805,392); T('ril16 generating text',r,(430,796,590,814),1)
r='rillet/14-ai-flux-analysis-table-statuses.png'
P('ril14 AI Draft status bg',r,1495,756,3,3); P('ril14 Draft status bg',r,1497,627,3,3); P('ril14 Needs attention bg',r,1495,507,3,3)
P('ril14 Generate-all btn bg',r,1515,390,3,3)
r='ai-products/perplexity/05-answer-inline-citations-sources-usage.jpg'
P('ppx05 pill bg',r,700,560,3,3); T('ppx05 pill text',r,(701,557,812,575),1.27); T('ppx05 body line',r,(455,520,1250,550),1.27)
P('ppx05 canvas',r,1350,600)
r='mercury/01-transactions-table-banking-ai-category.jpg'
prof('merc01 AI chip edge',r,1508,474,1520); P('merc01 AI chip inside',r,1700,460,4,4); P('merc01 empty select inside',r,1700,400,4,4)
T('merc01 Content',r,(1548,460,1630,488),1.333); T('merc01 sparkle',r,(1520,462,1545,488),1.333)
r='mercury/25-insights-cashflow-ai-trends.jpg'
T('merc25 trend title',r,(335,478,560,504),1.333); T('merc25 trend body',r,(338,540,780,566),1.333)
P('merc25 entity chip bg',r,345,512,3,3); T('merc25 disclaimer',r,(308,1033,690,1054),1.333)
r='ai-products/glean/10-agent-actions-allow-send-dark.png'
P('glean10 page',r,250,500); P('glean10 card',r,800,780); P('glean10 send btn',r,1140,672,3,3); P('glean10 always allow',r,995,672,3,3)
T('glean10 action title',r,(452,660,910,682),2); T('glean10 caption',r,(378,360,672,378),2)
