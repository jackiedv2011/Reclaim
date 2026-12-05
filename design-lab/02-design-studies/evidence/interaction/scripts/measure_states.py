# Samples state colors (hover, selected, skeleton, toasts) in reference screenshots. Run from design-lab/.
import sys
sys.path.insert(0, 'tools')
import numpy as np
from PIL import Image
from colorprobe import hexof, patch
R = '01-reference-library/'
def P(name, p, x, y, w=6, h=6):
    a = np.asarray(Image.open(R + p).convert('RGB')).astype(float); c, n = patch(a, x, y, w, h); print(f'{name:44s} {hexof(c)} noise {n:.1f}')
def rows(name, p, x, y0, y1):
    a = np.asarray(Image.open(R + p).convert('L')).astype(int); col = a[y0:y1, x]; d = np.where(np.abs(np.diff(col)) > 2)[0] + y0; print(name, list(d[:12]))
P('linear04 canvas', 'linear/04-issue-list-row-hover.jpg', 1300, 330)
P('linear04 hovered row fill', 'linear/04-issue-list-row-hover.jpg', 1300, 420)
rows('linear04 hovered row edges (x=1300)', 'linear/04-issue-list-row-hover.jpg', 1300, 380, 470)
P('linear02 row (selected?) fill', 'linear/02-issue-list-multiselect-action-bar.jpg', 1000, 1090)
P('linear02 canvas', 'linear/02-issue-list-multiselect-action-bar.jpg', 1000, 600)
P('linear02 group header', 'linear/02-issue-list-multiselect-action-bar.jpg', 1000, 475)
P('linear14 toast bg', 'linear/14-undo-toast-chat-deleted.jpg', 1650, 1125)
P('linear14 undo btn bg', 'linear/14-undo-toast-chat-deleted.jpg', 1790, 1130, 3, 3)
P('mercury12 selected row', 'mercury/12-drawer-toast-merchant-blocked.jpg', 850, 400)
P('mercury12 canvas', 'mercury/12-drawer-toast-merchant-blocked.jpg', 850, 750)
P('mercury12 toast bg', 'mercury/12-drawer-toast-merchant-blocked.jpg', 1100, 1095, 3, 3)
P('mercury15 skeleton bar', 'mercury/15-transactions-loading-skeleton.jpg', 600, 605)
P('mercury15 canvas', 'mercury/15-transactions-loading-skeleton.jpg', 600, 640)
P('mercury10 selected row', 'mercury/10-bulk-selection-bar.jpg', 900, 415)
P('notion07 selected row', 'notion/07-database-rows-selected-bulk-bar.jpg', 1000, 325)
P('linear10 inbox selected', 'linear/10-inbox-split-preview.jpg', 600, 645)
P('linear10 inbox list bg', 'linear/10-inbox-split-preview.jpg', 600, 800)
P('ramp30 queue selected', 'ramp/30-ai-bill-review-recommended-queue.png', 200, 345)
P('ramp30 queue bg', 'ramp/30-ai-bill-review-recommended-queue.png', 200, 1150)
