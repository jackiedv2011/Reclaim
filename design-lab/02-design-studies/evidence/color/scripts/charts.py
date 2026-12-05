# Chart and semantic palettes: the most common distinct saturated colours (chroma >= 35) on chart screens.
import os, sys; sys.path.insert(0,'tools'); from colorprobe import *
import numpy as np
def top(f, n=8, crop=None):
    a=load(f)
    if crop: x,y,w,h=crop; a=a[y:y+h,x:x+w]
    p=a.reshape(-1,3); ch=p.max(1)-p.min(1); q=p[ch>=35]
    if not len(q): print(os.path.basename(f),'none'); return
    k=(q//16).astype(int); keys,cnt=np.unique(k,axis=0,return_counts=True)
    order=np.argsort(-cnt); out=[]
    for i in order:
        m=(k==keys[i]).all(1); c=q[m].mean(0)
        if any(np.abs(c-o).max()<28 for o,_ in out): continue
        out.append((c,cnt[i]/len(p)))
        if len(out)>=n: break
    print('%-48s sat %.1f%% :'%(os.path.basename(f),len(q)/len(p)*100),' '.join('%s(%.2f%%)'%(hexof(c),s*100) for c,s in out))
R='01-reference-library/'
for f in ['mercury/21-books-home-charts-shortcuts.jpg','mercury/25-insights-cashflow-ai-trends.jpg','mercury/26-insights-sankey-flow.jpg','mercury/28-books-cash-flow-report.jpg','mercury/30-bill-pay-inbox-kpis.jpg','mercury/01-transactions-table-banking-ai-category.jpg',
          'linear/20-initiative-overview-progress-chart.jpg','linear/19-project-overview-update-progress.jpg','linear/27-insights-bar-chart-table-dark.png',
          'attio/20-report-builder-stacked-bar.jpg','attio/25-dashboard-report-card.jpg','stripe/01-home-today-chart-tooltip.jpg','stripe/06-revenue-recognition-overview-tooltip.jpg','stripe/16-balances-summary-bar-tooltip.jpg',
          'ramp/31-ai-bill-ready-to-approve-checks.png','ramp/29-ai-for-approval-suggested-action.png','ramp/27-ai-bills-fraud-flag-list.png','airwallex/02-payments-dashboard-charts.jpg','airwallex/07-spend-analytics.jpg','notion/04-page-side-peek.jpg']:
    top(R+f)
top(R+'rillet/14-ai-flux-analysis-table-statuses.png',crop=(56,90,1727,943)); top(R+'rillet/01-launchpad-home-metrics-workflow-snapshot.png',crop=(56,90,1727,943))
