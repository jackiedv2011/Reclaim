# Inline an icons/*.svg sprite into index.html at <!--ICONS--> (or replace a previously inlined sprite). Usage: py -3 inline_icons.py <ID-folder>
import re, sys, os
d = sys.argv[1]; p = os.path.join(d, 'index.html'); s = open(p, encoding='utf-8').read()
sprite = open(os.path.join(d, 'icons', 'linear.svg'), encoding='utf-8').read().strip()
block = '<!--ICONS-->\n' + sprite + '\n<!--/ICONS-->'
s = re.sub(r'<!--ICONS-->(.*?<!--/ICONS-->)?', lambda m: block, s, count=1, flags=re.S)
open(p, 'w', encoding='utf-8').write(s); print('inlined', sprite.count('<symbol'), 'symbols')
