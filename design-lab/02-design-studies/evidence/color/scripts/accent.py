# Accent share: % of app-area pixels within +-15 deg of each product's accent hue (chroma >= 60), and % of all saturated pixels.
import os, sys, glob, statistics; sys.path.insert(0,'tools'); from colorprobe import *
from PIL import Image
P={'mercury':231,'linear':234,'attio':223,'stripe':248,'ramp':64,'airwallex':255,'notion':210,'rillet':250}
rows=[]
for prod,h in P.items():
    vals=[];sat=[]
    for f in sorted(glob.glob('01-reference-library/%s/*.*'%prod)):
        if f.endswith('.md'): continue
        a=load(f)
        if prod=='rillet': a=a[90:1033,56:1783]
        if prod=='ramp' and '01-bills' in f: a=a[60:1580,64:2922]
        s=accent_share(a,h,tol=15,min_sat=0.4,min_chroma=60); _,allsat=saturated_hues(a,min_chroma=60)
        vals.append((s,os.path.basename(f))); sat.append(allsat)
    v=[x for x,_ in vals]
    mx=max(vals)
    print('%-10s hue %3d  n=%2d  accent median %.2f%%  mean %.2f%%  max %.2f%% (%s)  any-saturated median %.2f%%'%(prod,h,len(v),statistics.median(v)*100,statistics.mean(v)*100,mx[0]*100,mx[1],statistics.median(sat)*100))
for f in sorted(glob.glob('02-design-studies/v2-renders/*.png')):
    a=load(f,band=False)
    print('V2 %-12s green(147) %.2f%%  any-saturated %.2f%%'%(f.split('-')[-1],accent_share(a,147,tol=15,min_sat=0.4,min_chroma=60)*100,saturated_hues(a,min_chroma=60)[1]*100))
